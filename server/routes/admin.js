import express from 'express';
import multer from 'multer';
import { parse } from 'csv-parse/sync';
import pdfParse from 'pdf-parse';
import { readFileSync, unlinkSync } from 'fs';
import db from '../database.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';
import { generateQuestionVariants } from '../utils/ai.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(requireAdmin);

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Admin dashboard stats
router.get('/dashboard', (req, res) => {
  try {
    // Basic counts
    const totalUsers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'user'").get();
    const totalQuestions = db.prepare('SELECT COUNT(*) as count FROM questions').get();
    const totalSections = db.prepare('SELECT COUNT(*) as count FROM sections').get();
    const totalVariants = db.prepare('SELECT COUNT(*) as count FROM variants').get();
    
    // Active users (last 24 hours)
    const activeToday = db.prepare(`
      SELECT COUNT(*) as count FROM users 
      WHERE lastActive >= datetime('now', '-1 day')
    `).get();
    
    // Active this week
    const activeThisWeek = db.prepare(`
      SELECT COUNT(*) as count FROM users 
      WHERE lastActive >= datetime('now', '-7 days')
    `).get();
    
    // Check if daily_activity table exists
    const tableExists = db.prepare(`
      SELECT name FROM sqlite_master WHERE type='table' AND name='daily_activity'
    `).get();
    
    let questionsAnsweredToday = { count: 0 };
    let xpEarnedToday = { count: 0 };
    let recentActivity = [];
    
    if (tableExists) {
      const today = new Date().toISOString().split('T')[0];
      questionsAnsweredToday = db.prepare(`
        SELECT COALESCE(SUM(questionsAnswered), 0) as count 
        FROM daily_activity 
        WHERE date = ?
      `).get(today);
      
      xpEarnedToday = db.prepare(`
        SELECT COALESCE(SUM(xpEarned), 0) as count 
        FROM daily_activity 
        WHERE date = ?
      `).get(today);
      
      recentActivity = db.prepare(`
        SELECT 
          date,
          SUM(xpEarned) as xp,
          SUM(questionsAnswered) as questions,
          COUNT(DISTINCT userId) as activeUsers
        FROM daily_activity
        WHERE date >= date('now', '-7 days')
        GROUP BY date
        ORDER BY date ASC
      `).all();
    }
    
    // Total XP all time
    const totalXP = db.prepare('SELECT COALESCE(SUM(xp), 0) as total FROM users').get();
    
    // Average completion rate - check if user_progress table exists
    const progressTableExists = db.prepare(`
      SELECT name FROM sqlite_master WHERE type='table' AND name='user_progress'
    `).get();
    
    let completionStats = { avgAccuracy: 0, totalCorrect: 0, totalAttempts: 0 };
    if (progressTableExists) {
      completionStats = db.prepare(`
        SELECT 
          AVG(CASE WHEN totalAttempts > 0 THEN (correctAnswers * 100.0 / totalAttempts) ELSE 0 END) as avgAccuracy,
          SUM(correctAnswers) as totalCorrect,
          SUM(totalAttempts) as totalAttempts
        FROM user_progress
      `).get() || completionStats;
    }
    
    // Question type distribution
    const questionTypes = db.prepare(`
      SELECT type, COUNT(*) as count 
      FROM questions 
      GROUP BY type
    `).all();
    
    // Difficulty distribution
    const difficultyDist = db.prepare(`
      SELECT difficulty, COUNT(*) as count 
      FROM questions 
      GROUP BY difficulty
    `).all();
    
    // Questions per section
    const questionsPerSection = db.prepare(`
      SELECT s.name, s.orderNum, COUNT(q.id) as count
      FROM sections s
      LEFT JOIN questions q ON s.id = q.sectionId
      GROUP BY s.id
      ORDER BY s.orderNum
    `).all();
    
    // Top users by XP
    const topUsers = db.prepare(`
      SELECT id, name, email, avatar, xp, streak
      FROM users 
      WHERE role = 'user'
      ORDER BY xp DESC 
      LIMIT 5
    `).all();
    
    // Users with streaks
    const usersWithStreaks = db.prepare(`
      SELECT COUNT(*) as count FROM users WHERE streak > 0
    `).get();
    
    // Highest streak
    const highestStreak = db.prepare(`
      SELECT MAX(streak) as max FROM users
    `).get();
    
    // Recent questions
    const recentQuestions = db.prepare(`
      SELECT 
        q.id,
        q.question,
        q.type,
        q.difficulty,
        s.name as sectionName,
        q.createdAt
      FROM questions q
      JOIN sections s ON q.sectionId = s.id
      ORDER BY q.createdAt DESC
      LIMIT 10
    `).all();
    
    // Recent user registrations
    const recentUsers = db.prepare(`
      SELECT id, name, email, avatar, xp, streak, createdAt
      FROM users
      WHERE role = 'user'
      ORDER BY createdAt DESC
      LIMIT 5
    `).all();

    res.json({
      // Core stats
      totalUsers: totalUsers.count,
      totalQuestions: totalQuestions.count,
      totalSections: totalSections.count,
      totalVariants: totalVariants.count,
      
      // Activity stats
      activeToday: activeToday.count,
      activeThisWeek: activeThisWeek.count,
      questionsAnsweredToday: questionsAnsweredToday.count,
      xpEarnedToday: xpEarnedToday.count,
      totalXP: totalXP.total,
      
      // Performance stats
      avgAccuracy: Math.round(completionStats.avgAccuracy || 0),
      totalCorrectAnswers: completionStats.totalCorrect || 0,
      totalAttempts: completionStats.totalAttempts || 0,
      
      // Streaks
      usersWithStreaks: usersWithStreaks.count,
      highestStreak: highestStreak.max || 0,
      
      // Distributions
      questionTypes,
      difficultyDist,
      questionsPerSection,
      
      // Lists
      topUsers,
      recentActivity,
      recentQuestions,
      recentUsers
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
});

// Get all questions
router.get('/questions', (req, res) => {
  try {
    const { sectionId } = req.query;
    
    let query = `
      SELECT 
        q.*,
        s.name as sectionName
      FROM questions q
      JOIN sections s ON q.sectionId = s.id
    `;
    
    const params = [];
    if (sectionId) {
      query += ' WHERE q.sectionId = ?';
      params.push(sectionId);
    }
    
    query += ' ORDER BY q.createdAt DESC';

    const questions = db.prepare(query).all(...params);

    // Get variant counts for each question
    const questionsWithVariants = questions.map(q => {
      const variantCount = db.prepare('SELECT COUNT(*) as count FROM variants WHERE questionId = ?').get(q.id);
      return { ...q, variantCount: variantCount.count };
    });

    res.json(questionsWithVariants);
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// Get single question with variants
router.get('/questions/:id', (req, res) => {
  try {
    const question = db.prepare(`
      SELECT q.*, s.name as sectionName
      FROM questions q
      JOIN sections s ON q.sectionId = s.id
      WHERE q.id = ?
    `).get(req.params.id);

    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const variants = db.prepare('SELECT * FROM variants WHERE questionId = ?').all(req.params.id);

    res.json({ ...question, variants });
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({ error: 'Failed to fetch question' });
  }
});

// Create new question
router.post('/questions', (req, res) => {
  try {
    const {
      sectionId,
      question,
      type,
      correctAnswer,
      optionA,
      optionB,
      optionC,
      difficulty = 'medium',
      randomizeOptions = true
    } = req.body;

    if (!sectionId || !question || !type || !correctAnswer) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = db.prepare(`
      INSERT INTO questions (sectionId, question, type, correctAnswer, optionA, optionB, optionC, difficulty, randomizeOptions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(sectionId, question, type, correctAnswer, optionA || null, optionB || null, optionC || null, difficulty, randomizeOptions ? 1 : 0);

    const newQuestion = db.prepare('SELECT * FROM questions WHERE id = ?').get(result.lastInsertRowid);

    res.json(newQuestion);
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({ error: 'Failed to create question' });
  }
});

// Update question
router.put('/questions/:id', (req, res) => {
  try {
    const {
      sectionId,
      question,
      type,
      correctAnswer,
      optionA,
      optionB,
      optionC,
      difficulty,
      randomizeOptions
    } = req.body;

    const updates = [];
    const values = [];

    if (sectionId !== undefined) { updates.push('sectionId = ?'); values.push(sectionId); }
    if (question !== undefined) { updates.push('question = ?'); values.push(question); }
    if (type !== undefined) { updates.push('type = ?'); values.push(type); }
    if (correctAnswer !== undefined) { updates.push('correctAnswer = ?'); values.push(correctAnswer); }
    if (optionA !== undefined) { updates.push('optionA = ?'); values.push(optionA); }
    if (optionB !== undefined) { updates.push('optionB = ?'); values.push(optionB); }
    if (optionC !== undefined) { updates.push('optionC = ?'); values.push(optionC); }
    if (difficulty !== undefined) { updates.push('difficulty = ?'); values.push(difficulty); }
    if (randomizeOptions !== undefined) { updates.push('randomizeOptions = ?'); values.push(randomizeOptions ? 1 : 0); }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    values.push(req.params.id);

    db.prepare(`UPDATE questions SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    const updatedQuestion = db.prepare('SELECT * FROM questions WHERE id = ?').get(req.params.id);

    res.json(updatedQuestion);
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ error: 'Failed to update question' });
  }
});

// Delete question
router.delete('/questions/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM questions WHERE id = ?').run(req.params.id);
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ error: 'Failed to delete question' });
  }
});

// Add variant to question
router.post('/questions/:id/variants', (req, res) => {
  try {
    const { variantText, variantType } = req.body;

    if (!variantText || !variantType) {
      return res.status(400).json({ error: 'Variant text and type required' });
    }

    const result = db.prepare(`
      INSERT INTO variants (questionId, variantText, variantType)
      VALUES (?, ?, ?)
    `).run(req.params.id, variantText, variantType);

    const variant = db.prepare('SELECT * FROM variants WHERE id = ?').get(result.lastInsertRowid);

    res.json(variant);
  } catch (error) {
    console.error('Add variant error:', error);
    res.status(500).json({ error: 'Failed to add variant' });
  }
});

// Delete variant
router.delete('/variants/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM variants WHERE id = ?').run(req.params.id);
    res.json({ message: 'Variant deleted successfully' });
  } catch (error) {
    console.error('Delete variant error:', error);
    res.status(500).json({ error: 'Failed to delete variant' });
  }
});

// Generate AI variants
router.post('/questions/:id/generate-variants', async (req, res) => {
  try {
    const { type } = req.body; // 'mcq', 'fill_blank', or 'all'
    
    const question = db.prepare('SELECT * FROM questions WHERE id = ?').get(req.params.id);
    
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const variants = await generateQuestionVariants(question, type);

    // Insert generated variants
    const insertStmt = db.prepare(`
      INSERT INTO variants (questionId, variantText, variantType)
      VALUES (?, ?, ?)
    `);

    const inserted = variants.map(v => {
      const result = insertStmt.run(req.params.id, v.text, v.type);
      return { id: result.lastInsertRowid, ...v };
    });

    res.json(inserted);
  } catch (error) {
    console.error('Generate variants error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate variants' });
  }
});

// Bulk upload - CSV
router.post('/upload/csv', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileContent = readFileSync(req.file.path, 'utf-8');
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    const inserted = [];
    const errors = [];

    for (const record of records) {
      try {
        const sectionId = record.sectionId || record.section_id || record.section;
        const question = record.question;
        const type = record.type || 'multiple_choice';
        const correctAnswer = record.correctAnswer || record.correct_answer || record.answer;
        const optionA = record.optionA || record.option_a || null;
        const optionB = record.optionB || record.option_b || null;
        const optionC = record.optionC || record.option_c || null;
        const difficulty = record.difficulty || 'medium';

        if (!sectionId || !question || !correctAnswer) {
          errors.push({ record, error: 'Missing required fields' });
          continue;
        }

        const result = db.prepare(`
          INSERT INTO questions (sectionId, question, type, correctAnswer, optionA, optionB, optionC, difficulty, randomizeOptions)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
        `).run(sectionId, question, type, correctAnswer, optionA, optionB, optionC, difficulty);

        inserted.push({ id: result.lastInsertRowid, question });
      } catch (err) {
        errors.push({ record, error: err.message });
      }
    }

    // Clean up uploaded file
    unlinkSync(req.file.path);

    res.json({
      success: inserted.length,
      errors: errors.length,
      inserted,
      errorDetails: errors
    });
  } catch (error) {
    console.error('CSV upload error:', error);
    if (req.file) unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to process CSV file' });
  }
});

// Bulk upload - PDF
router.post('/upload/pdf', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const dataBuffer = readFileSync(req.file.path);
    const pdfData = await pdfParse(dataBuffer);
    const text = pdfData.text;

    // Clean up uploaded file
    unlinkSync(req.file.path);

    // Return extracted text for admin review
    // In a real implementation, you would parse the PDF structure
    // For now, return text for manual processing
    res.json({
      text,
      message: 'PDF text extracted. Please review and format the questions manually or use CSV upload.'
    });
  } catch (error) {
    console.error('PDF upload error:', error);
    if (req.file) unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to process PDF file' });
  }
});

// User management
router.get('/users', (req, res) => {
  try {
    const users = db.prepare(`
      SELECT id, name, email, avatar, role, xp, streak, lastActive, createdAt
      FROM users
      ORDER BY createdAt DESC
    `).all();

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Update user role
router.put('/users/:id/role', (req, res) => {
  try {
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, req.params.id);

    const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(req.params.id);

    res.json(user);
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ error: 'Failed to update role' });
  }
});

// Reset user stats
router.put('/users/:id/reset', (req, res) => {
  try {
    const { resetType } = req.body; // 'xp', 'streak', or 'all'

    if (resetType === 'xp' || resetType === 'all') {
      db.prepare('UPDATE users SET xp = 0 WHERE id = ?').run(req.params.id);
    }

    if (resetType === 'streak' || resetType === 'all') {
      db.prepare('UPDATE users SET streak = 0 WHERE id = ?').run(req.params.id);
    }

    const user = db.prepare('SELECT id, name, xp, streak FROM users WHERE id = ?').get(req.params.id);

    res.json(user);
  } catch (error) {
    console.error('Reset user error:', error);
    res.status(500).json({ error: 'Failed to reset user stats' });
  }
});

// Create user manually
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, role = 'user' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password required' });
    }

    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const bcrypt = await import('bcryptjs');
    const passwordHash = await bcrypt.default.hash(password, 10);

    const result = db.prepare(`
      INSERT INTO users (name, email, passwordHash, role)
      VALUES (?, ?, ?, ?)
    `).run(name, email, passwordHash, role);

    const user = db.prepare('SELECT id, name, email, role FROM users WHERE id = ?').get(result.lastInsertRowid);

    res.json(user);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

export default router;
