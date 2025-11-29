import express from 'express';
import db from '../database.js';
import { authenticateToken } from '../middleware/auth.js';
import { updateStreak } from '../utils/streak.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Get user profile
router.get('/profile', (req, res) => {
  try {
    const user = db.prepare(`
      SELECT id, name, email, avatar, role, xp, streak, lastActive, createdAt
      FROM users WHERE id = ?
    `).get(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Get completed sections
    const completedSections = db.prepare(`
      SELECT COUNT(*) as count FROM user_progress
      WHERE userId = ? AND completed = 1
    `).get(req.user.id);

    // Get strongest and weakest categories
    const stats = db.prepare(`
      SELECT 
        s.name as sectionName,
        up.correctAnswers,
        up.totalAttempts,
        CAST(up.correctAnswers AS FLOAT) / NULLIF(up.totalAttempts, 0) as accuracy
      FROM user_progress up
      JOIN sections s ON up.sectionId = s.id
      WHERE up.userId = ?
      ORDER BY accuracy DESC
    `).all(req.user.id);

    res.json({
      user,
      completedSections: completedSections.count,
      strongest: stats[0] || null,
      weakest: stats[stats.length - 1] || null
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', (req, res) => {
  try {
    const { name, avatar } = req.body;
    const updates = [];
    const values = [];

    if (name) {
      updates.push('name = ?');
      values.push(name);
    }
    if (avatar) {
      updates.push('avatar = ?');
      values.push(avatar);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    values.push(req.user.id);

    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    const user = db.prepare('SELECT id, name, email, avatar, role, xp, streak FROM users WHERE id = ?')
      .get(req.user.id);

    res.json({ user });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get user dashboard stats
router.get('/dashboard', (req, res) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    
    // Update streak
    updateStreak(req.user.id);

    // Get updated user data
    const updatedUser = db.prepare('SELECT xp, streak, lastActive FROM users WHERE id = ?').get(req.user.id);

    // Get today's activity
    const today = new Date().toISOString().split('T')[0];
    const todayActivity = db.prepare(`
      SELECT xpEarned, questionsAnswered FROM daily_activity
      WHERE userId = ? AND date = ?
    `).get(req.user.id, today) || { xpEarned: 0, questionsAnswered: 0 };

    // Get progress by section
    const progress = db.prepare(`
      SELECT 
        s.id,
        s.name,
        s.orderNum,
        COALESCE(up.completed, 0) as completed,
        COALESCE(up.correctAnswers, 0) as correctAnswers,
        COALESCE(up.totalAttempts, 0) as totalAttempts
      FROM sections s
      LEFT JOIN user_progress up ON s.id = up.sectionId AND up.userId = ?
      ORDER BY s.orderNum
    `).all(req.user.id);

    res.json({
      user: updatedUser,
      todayActivity,
      progress
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
});

// Record answer
router.post('/answer', (req, res) => {
  try {
    const { questionId, sectionId, correct } = req.body;

    // Update user XP
    const xpGain = correct ? 10 : 0;
    db.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').run(xpGain, req.user.id);

    // Update daily activity
    const today = new Date().toISOString().split('T')[0];
    db.prepare(`
      INSERT INTO daily_activity (userId, date, xpEarned, questionsAnswered)
      VALUES (?, ?, ?, 1)
      ON CONFLICT(userId, date) DO UPDATE SET
        xpEarned = xpEarned + ?,
        questionsAnswered = questionsAnswered + 1
    `).run(req.user.id, today, xpGain, xpGain);

    // Update section progress
    db.prepare(`
      INSERT INTO user_progress (userId, sectionId, correctAnswers, totalAttempts, lastAttempt)
      VALUES (?, ?, ?, 1, CURRENT_TIMESTAMP)
      ON CONFLICT(userId, sectionId) DO UPDATE SET
        correctAnswers = correctAnswers + ?,
        totalAttempts = totalAttempts + 1,
        lastAttempt = CURRENT_TIMESTAMP
    `).run(req.user.id, sectionId, correct ? 1 : 0, correct ? 1 : 0);

    // Update streak
    updateStreak(req.user.id);

    const user = db.prepare('SELECT xp, streak FROM users WHERE id = ?').get(req.user.id);

    res.json({ xpGain, user });
  } catch (error) {
    console.error('Answer recording error:', error);
    res.status(500).json({ error: 'Failed to record answer' });
  }
});

export default router;
