import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import * as ollamaService from '../utils/ollama.js';
import { matchAnswerWithAI, getHintWithAI } from '../utils/answerMatcher.js';

const router = express.Router();

/**
 * GET /api/ai/status
 * Check Ollama availability and list models
 */
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const status = await ollamaService.getStatus();
    res.json(status);
  } catch (error) {
    res.status(500).json({ error: 'Failed to check AI status' });
  }
});

/**
 * POST /api/ai/generate-variants
 * Generate question variants using AI
 */
router.post('/generate-variants', authenticateToken, async (req, res) => {
  try {
    const { question, correctAnswer, count = 3 } = req.body;
    
    if (!question || !correctAnswer) {
      return res.status(400).json({ error: 'Question and correct answer are required' });
    }

    const variants = await ollamaService.generateQuestionVariants(question, correctAnswer, count);
    
    if (variants) {
      res.json({ variants, source: 'ai' });
    } else {
      res.json({ 
        variants: [], 
        source: 'unavailable',
        message: 'AI is not available. Please ensure Ollama is running.'
      });
    }
  } catch (error) {
    console.error('Generate variants error:', error);
    res.status(500).json({ error: 'Failed to generate variants' });
  }
});

/**
 * POST /api/ai/generate-distractors
 * Generate wrong answer options for multiple choice
 */
router.post('/generate-distractors', authenticateToken, async (req, res) => {
  try {
    const { question, correctAnswer, count = 3 } = req.body;
    
    if (!question || !correctAnswer) {
      return res.status(400).json({ error: 'Question and correct answer are required' });
    }

    const distractors = await ollamaService.generateDistractors(question, correctAnswer, count);
    
    if (distractors) {
      res.json({ distractors, source: 'ai' });
    } else {
      res.json({ 
        distractors: [], 
        source: 'unavailable',
        message: 'AI is not available. Please ensure Ollama is running.'
      });
    }
  } catch (error) {
    console.error('Generate distractors error:', error);
    res.status(500).json({ error: 'Failed to generate distractors' });
  }
});

/**
 * POST /api/ai/evaluate-answer
 * Evaluate a user's answer using AI
 */
router.post('/evaluate-answer', authenticateToken, async (req, res) => {
  try {
    const { question, correctAnswer, userAnswer } = req.body;
    
    if (!correctAnswer || !userAnswer) {
      return res.status(400).json({ error: 'Correct answer and user answer are required' });
    }

    const result = await matchAnswerWithAI(userAnswer, correctAnswer, question);
    res.json(result);
  } catch (error) {
    console.error('Evaluate answer error:', error);
    res.status(500).json({ error: 'Failed to evaluate answer' });
  }
});

/**
 * POST /api/ai/generate-hint
 * Generate a hint for a question
 */
router.post('/generate-hint', authenticateToken, async (req, res) => {
  try {
    const { question, correctAnswer } = req.body;
    
    if (!correctAnswer) {
      return res.status(400).json({ error: 'Correct answer is required' });
    }

    const hint = await getHintWithAI(question || '', correctAnswer);
    res.json({ hint });
  } catch (error) {
    console.error('Generate hint error:', error);
    res.status(500).json({ error: 'Failed to generate hint' });
  }
});

/**
 * POST /api/ai/generate-fill-blank
 * Generate fill-in-the-blank version of a question
 */
router.post('/generate-fill-blank', authenticateToken, async (req, res) => {
  try {
    const { question, correctAnswer } = req.body;
    
    if (!question || !correctAnswer) {
      return res.status(400).json({ error: 'Question and correct answer are required' });
    }

    const fillBlank = await ollamaService.generateFillInBlank(question, correctAnswer);
    
    if (fillBlank) {
      res.json({ fillBlank, source: 'ai' });
    } else {
      // Fallback: simple fill-in-blank generation
      const words = correctAnswer.split(' ');
      const keyWord = words[0];
      const fallbackBlank = `${question.replace('?', '')} The answer is ___.`;
      res.json({ 
        fillBlank: fallbackBlank, 
        source: 'fallback',
        message: 'AI is not available, using simple format.'
      });
    }
  } catch (error) {
    console.error('Generate fill-blank error:', error);
    res.status(500).json({ error: 'Failed to generate fill-in-blank' });
  }
});

/**
 * POST /api/ai/generate-explanation
 * Generate an explanation for an answer
 */
router.post('/generate-explanation', authenticateToken, async (req, res) => {
  try {
    const { question, correctAnswer } = req.body;
    
    if (!question || !correctAnswer) {
      return res.status(400).json({ error: 'Question and correct answer are required' });
    }

    const explanation = await ollamaService.generateExplanation(question, correctAnswer);
    
    if (explanation) {
      res.json({ explanation, source: 'ai' });
    } else {
      res.json({ 
        explanation: `The answer "${correctAnswer}" is the traditional Baptist Catechism response to this question.`,
        source: 'fallback'
      });
    }
  } catch (error) {
    console.error('Generate explanation error:', error);
    res.status(500).json({ error: 'Failed to generate explanation' });
  }
});

/**
 * POST /api/ai/chat
 * Chat with AI about catechism topics
 */
router.post('/chat', authenticateToken, async (req, res) => {
  try {
    const { message, history = [] } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const result = await ollamaService.chatAboutCatechism(message, history);
    res.json(result);
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process chat message' });
  }
});

/**
 * POST /api/ai/bulk-generate
 * Generate variants and distractors for multiple questions
 * (Admin only)
 */
router.post('/bulk-generate', authenticateToken, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { questions } = req.body;
    
    if (!questions || !Array.isArray(questions)) {
      return res.status(400).json({ error: 'Questions array is required' });
    }

    const status = await ollamaService.getStatus();
    if (!status.available) {
      return res.status(503).json({ 
        error: 'AI is not available',
        message: 'Please ensure Ollama is running: ollama serve'
      });
    }

    const results = [];
    
    for (const q of questions) {
      const result = {
        originalQuestion: q.question,
        correctAnswer: q.correctAnswer,
        variants: [],
        distractors: [],
        fillBlank: null
      };

      // Generate variants
      const variants = await ollamaService.generateQuestionVariants(q.question, q.correctAnswer, 2);
      if (variants) result.variants = variants;

      // Generate distractors for multiple choice
      const distractors = await ollamaService.generateDistractors(q.question, q.correctAnswer, 3);
      if (distractors) result.distractors = distractors;

      // Generate fill-in-blank
      const fillBlank = await ollamaService.generateFillInBlank(q.question, q.correctAnswer);
      if (fillBlank) result.fillBlank = fillBlank;

      results.push(result);
    }

    res.json({ results, source: 'ai' });
  } catch (error) {
    console.error('Bulk generate error:', error);
    res.status(500).json({ error: 'Failed to bulk generate content' });
  }
});

export default router;
