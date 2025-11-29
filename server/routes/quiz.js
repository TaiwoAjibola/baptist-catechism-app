import express from 'express';
import db from '../database.js';
import { shuffleArray } from '../utils/randomize.js';
import { matchAnswer, getHint } from '../utils/answerMatcher.js';

const router = express.Router();

// Check answer with smart matching
router.post('/check-answer', (req, res) => {
  try {
    const { questionId, userAnswer, correctAnswer } = req.body;

    if (!userAnswer || !correctAnswer) {
      return res.status(400).json({ error: 'Missing answer data' });
    }

    const result = matchAnswer(userAnswer, correctAnswer);

    res.json({
      ...result,
      userAnswer,
      correctAnswer
    });
  } catch (error) {
    console.error('Check answer error:', error);
    res.status(500).json({ error: 'Failed to check answer' });
  }
});

// Get hint for a question
router.get('/hint/:questionId', (req, res) => {
  try {
    const question = db.prepare('SELECT correctAnswer FROM questions WHERE id = ?').get(req.params.questionId);
    
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const hint = getHint(question.correctAnswer);
    res.json({ hint });
  } catch (error) {
    console.error('Get hint error:', error);
    res.status(500).json({ error: 'Failed to get hint' });
  }
});

// Get random questions
router.get('/random', (req, res) => {
  try {
    const { count = 20 } = req.query;
    
    const questions = db.prepare(`
      SELECT 
        q.id,
        q.sectionId,
        q.question,
        q.type,
        q.correctAnswer,
        q.optionA,
        q.optionB,
        q.optionC,
        q.difficulty,
        q.randomizeOptions,
        s.name as sectionName
      FROM questions q
      JOIN sections s ON q.sectionId = s.id
      ORDER BY RANDOM()
      LIMIT ?
    `).all(parseInt(count));

    // Randomize options for each question if enabled
    const randomizedQuestions = questions.map(q => {
      if (q.type === 'multiple_choice' && q.randomizeOptions) {
        const options = [
          { label: 'A', text: q.optionA, isCorrect: q.correctAnswer === q.optionA },
          { label: 'B', text: q.optionB, isCorrect: q.correctAnswer === q.optionB },
          { label: 'C', text: q.optionC, isCorrect: q.correctAnswer === q.optionC },
          { label: 'D', text: q.correctAnswer, isCorrect: true }
        ].filter(opt => opt.text);

        const shuffled = shuffleArray(options);
        return { ...q, options: shuffled };
      }
      return q;
    });

    res.json(randomizedQuestions);
  } catch (error) {
    console.error('Random quiz error:', error);
    res.status(500).json({ error: 'Failed to fetch random questions' });
  }
});

// Get quiz for specific section
router.get('/section/:sectionId', (req, res) => {
  try {
    const { sectionId } = req.params;
    
    const questions = db.prepare(`
      SELECT 
        id,
        sectionId,
        question,
        type,
        correctAnswer,
        optionA,
        optionB,
        optionC,
        difficulty,
        randomizeOptions
      FROM questions
      WHERE sectionId = ?
      ORDER BY RANDOM()
    `).all(sectionId);

    // Check for variants
    const questionsWithVariants = questions.map(q => {
      const variants = db.prepare(`
        SELECT id, variantText, variantType
        FROM variants
        WHERE questionId = ?
      `).all(q.id);

      // Randomly choose a variant or use original
      if (variants.length > 0 && Math.random() > 0.5) {
        const variant = variants[Math.floor(Math.random() * variants.length)];
        return {
          ...q,
          question: variant.variantText,
          type: variant.variantType,
          isVariant: true
        };
      }

      return q;
    });

    // Randomize options for MCQ
    const randomizedQuestions = questionsWithVariants.map(q => {
      if (q.type === 'multiple_choice' && q.randomizeOptions) {
        const options = [
          { label: 'A', text: q.optionA, isCorrect: q.correctAnswer === q.optionA },
          { label: 'B', text: q.optionB, isCorrect: q.correctAnswer === q.optionB },
          { label: 'C', text: q.optionC, isCorrect: q.correctAnswer === q.optionC },
          { label: 'D', text: q.correctAnswer, isCorrect: true }
        ].filter(opt => opt.text);

        const shuffled = shuffleArray(options);
        return { ...q, options: shuffled };
      }
      return q;
    });

    res.json(randomizedQuestions);
  } catch (error) {
    console.error('Section quiz error:', error);
    res.status(500).json({ error: 'Failed to fetch section quiz' });
  }
});

export default router;
