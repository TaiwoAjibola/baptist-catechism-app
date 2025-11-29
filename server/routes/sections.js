import express from 'express';
import db from '../database.js';

const router = express.Router();

// Get all sections
router.get('/', (req, res) => {
  try {
    const sections = db.prepare('SELECT * FROM sections ORDER BY orderNum').all();
    res.json(sections);
  } catch (error) {
    console.error('Sections error:', error);
    res.status(500).json({ error: 'Failed to fetch sections' });
  }
});

// Get section with questions
router.get('/:id', (req, res) => {
  try {
    const section = db.prepare('SELECT * FROM sections WHERE id = ?').get(req.params.id);
    
    if (!section) {
      return res.status(404).json({ error: 'Section not found' });
    }

    const questions = db.prepare(`
      SELECT id, question, type, correctAnswer, optionA, optionB, optionC, difficulty, randomizeOptions
      FROM questions
      WHERE sectionId = ?
    `).all(req.params.id);

    res.json({ section, questions });
  } catch (error) {
    console.error('Section detail error:', error);
    res.status(500).json({ error: 'Failed to fetch section' });
  }
});

export default router;
