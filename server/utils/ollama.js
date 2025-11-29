/**
 * Ollama AI Service
 * Local AI integration for the Baptist Catechism app
 * 
 * Requires Ollama to be installed and running locally:
 * 1. Install: https://ollama.ai/download
 * 2. Run: ollama serve
 * 3. Pull a model: ollama pull llama3.2 (or mistral, phi3, etc.)
 */

import { Ollama } from 'ollama';

// Initialize Ollama client (connects to local server at localhost:11434)
const ollama = new Ollama({ host: 'http://localhost:11434' });

// Default model - can be changed to any model you have installed
const DEFAULT_MODEL = 'llama3.2';

// Check if Ollama is available
let ollamaAvailable = null;

async function checkOllamaAvailable() {
  if (ollamaAvailable !== null) return ollamaAvailable;
  
  try {
    await ollama.list();
    ollamaAvailable = true;
    console.log('✅ Ollama is available');
    return true;
  } catch (error) {
    ollamaAvailable = false;
    console.log('⚠️ Ollama not available - falling back to rule-based system');
    return false;
  }
}

/**
 * Generate question variants using AI
 */
async function generateQuestionVariants(question, correctAnswer, count = 3) {
  const isAvailable = await checkOllamaAvailable();
  
  if (!isAvailable) {
    return null; // Fall back to rule-based system
  }

  try {
    const prompt = `You are helping create a Baptist Catechism quiz app. Generate ${count} different ways to ask this same question. Keep the theological meaning identical.

Original Question: "${question}"
Correct Answer: "${correctAnswer}"

Rules:
- Each variant must have the same correct answer
- Use different wording, sentence structure, or perspective
- Keep it appropriate for Christian education
- Don't make it harder or easier, just different phrasing

Respond with ONLY a JSON array of strings, no explanation:
["variant 1", "variant 2", "variant 3"]`;

    const response = await ollama.generate({
      model: DEFAULT_MODEL,
      prompt,
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 500,
      }
    });

    // Parse the JSON response
    const text = response.response.trim();
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Ollama variant generation error:', error.message);
    return null;
  }
}

/**
 * Generate wrong answer options (distractors) for multiple choice
 */
async function generateDistractors(question, correctAnswer, count = 3) {
  const isAvailable = await checkOllamaAvailable();
  
  if (!isAvailable) {
    return null;
  }

  try {
    const prompt = `You are creating a Baptist Catechism multiple choice quiz. Generate ${count} plausible but INCORRECT answer options.

Question: "${question}"
Correct Answer: "${correctAnswer}"

Rules:
- Options must be WRONG but believable
- They should be related to Christian theology
- Don't make them obviously wrong or silly
- Make them similar length to the correct answer

Respond with ONLY a JSON array of strings, no explanation:
["wrong option 1", "wrong option 2", "wrong option 3"]`;

    const response = await ollama.generate({
      model: DEFAULT_MODEL,
      prompt,
      stream: false,
      options: {
        temperature: 0.8,
        num_predict: 300,
      }
    });

    const text = response.response.trim();
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Ollama distractor generation error:', error.message);
    return null;
  }
}

/**
 * Evaluate a user's answer using AI (semantic matching)
 */
async function evaluateAnswer(question, correctAnswer, userAnswer) {
  const isAvailable = await checkOllamaAvailable();
  
  if (!isAvailable) {
    return null;
  }

  try {
    const prompt = `You are grading a Baptist Catechism quiz answer. Evaluate if the student's answer is correct.

Question: "${question}"
Expected Answer: "${correctAnswer}"
Student's Answer: "${userAnswer}"

Evaluate based on theological meaning, not exact wording. Consider:
- Synonyms (God = Lord = Almighty)
- Paraphrasing that preserves meaning
- Partial answers that show understanding

Respond with ONLY this JSON format:
{
  "isCorrect": true/false,
  "confidence": 0.0-1.0,
  "feedback": "brief explanation",
  "isClose": true/false
}`;

    const response = await ollama.generate({
      model: DEFAULT_MODEL,
      prompt,
      stream: false,
      options: {
        temperature: 0.3,
        num_predict: 200,
      }
    });

    const text = response.response.trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch (error) {
    console.error('Ollama answer evaluation error:', error.message);
    return null;
  }
}

/**
 * Generate a hint for a question
 */
async function generateHint(question, correctAnswer) {
  const isAvailable = await checkOllamaAvailable();
  
  if (!isAvailable) {
    return null;
  }

  try {
    const prompt = `Generate a helpful hint for this Baptist Catechism question without giving away the answer.

Question: "${question}"
Answer (don't reveal): "${correctAnswer}"

Create a hint that:
- Points toward the answer without stating it
- References relevant Bible concepts
- Is encouraging and educational

Respond with ONLY the hint text, nothing else. Keep it under 50 words.`;

    const response = await ollama.generate({
      model: DEFAULT_MODEL,
      prompt,
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 100,
      }
    });

    return response.response.trim();
  } catch (error) {
    console.error('Ollama hint generation error:', error.message);
    return null;
  }
}

/**
 * Generate fill-in-the-blank version of a question
 */
async function generateFillInBlank(question, correctAnswer) {
  const isAvailable = await checkOllamaAvailable();
  
  if (!isAvailable) {
    return null;
  }

  try {
    const prompt = `Convert this Q&A into a fill-in-the-blank statement.

Question: "${question}"
Answer: "${correctAnswer}"

Create a statement where the answer fills the blank. Use "___" for the blank.

Example:
Q: "Who made you?" A: "God"
Result: "___  made me."

Respond with ONLY the fill-in-the-blank statement, nothing else.`;

    const response = await ollama.generate({
      model: DEFAULT_MODEL,
      prompt,
      stream: false,
      options: {
        temperature: 0.5,
        num_predict: 100,
      }
    });

    return response.response.trim();
  } catch (error) {
    console.error('Ollama fill-in-blank error:', error.message);
    return null;
  }
}

/**
 * Generate an explanation for why an answer is correct
 */
async function generateExplanation(question, correctAnswer) {
  const isAvailable = await checkOllamaAvailable();
  
  if (!isAvailable) {
    return null;
  }

  try {
    const prompt = `Provide a brief, educational explanation for this Baptist Catechism answer.

Question: "${question}"
Answer: "${correctAnswer}"

Write 2-3 sentences explaining:
- Why this is the correct answer
- Biblical basis if applicable
- How it relates to Christian faith

Keep it simple and encouraging. Respond with ONLY the explanation.`;

    const response = await ollama.generate({
      model: DEFAULT_MODEL,
      prompt,
      stream: false,
      options: {
        temperature: 0.6,
        num_predict: 200,
      }
    });

    return response.response.trim();
  } catch (error) {
    console.error('Ollama explanation error:', error.message);
    return null;
  }
}

/**
 * Chat with AI about catechism topics
 */
async function chatAboutCatechism(userMessage, conversationHistory = []) {
  const isAvailable = await checkOllamaAvailable();
  
  if (!isAvailable) {
    return {
      response: "I'm sorry, the AI assistant is not available right now. Please try again later.",
      available: false
    };
  }

  try {
    const systemPrompt = `You are a helpful, friendly assistant for a Baptist Catechism learning app. 
You help users understand Christian theology, Baptist beliefs, and catechism questions.
Keep responses concise, educational, and encouraging.
If asked about non-religious topics, gently redirect to catechism-related subjects.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: userMessage }
    ];

    const response = await ollama.chat({
      model: DEFAULT_MODEL,
      messages,
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 500,
      }
    });

    return {
      response: response.message.content,
      available: true
    };
  } catch (error) {
    console.error('Ollama chat error:', error.message);
    return {
      response: "I'm having trouble connecting. Please try again.",
      available: false
    };
  }
}

/**
 * Get list of available models
 */
async function getAvailableModels() {
  try {
    const response = await ollama.list();
    return response.models.map(m => ({
      name: m.name,
      size: m.size,
      modified: m.modified_at
    }));
  } catch (error) {
    return [];
  }
}

/**
 * Check Ollama status and return info
 */
async function getStatus() {
  const isAvailable = await checkOllamaAvailable();
  const models = isAvailable ? await getAvailableModels() : [];
  
  return {
    available: isAvailable,
    defaultModel: DEFAULT_MODEL,
    models,
    endpoint: 'http://localhost:11434'
  };
}

export {
  checkOllamaAvailable,
  generateQuestionVariants,
  generateDistractors,
  evaluateAnswer,
  generateHint,
  generateFillInBlank,
  generateExplanation,
  chatAboutCatechism,
  getAvailableModels,
  getStatus
};
