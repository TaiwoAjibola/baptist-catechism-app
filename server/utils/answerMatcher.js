/**
 * Smart Answer Matcher
 * Uses fuzzy matching, synonyms, and semantic similarity to determine if answers are correct
 * Now enhanced with Ollama AI for intelligent answer evaluation
 */

import * as ollamaService from './ollama.js';

// Common theological synonyms and equivalents
const synonymGroups = [
  ['God', 'the Lord', 'the Almighty', 'Yahweh', 'Jehovah', 'the Creator', 'our God', 'the Father'],
  ['Jesus', 'Jesus Christ', 'Christ', 'the Messiah', 'our Lord', 'the Son', 'Son of God', 'the Savior', 'our Saviour', 'the Redeemer'],
  ['Holy Spirit', 'Holy Ghost', 'the Spirit', 'Spirit of God', 'the Comforter', 'the Helper'],
  ['Father, Son, and Holy Spirit', 'Father Son and Holy Spirit', 'the Father the Son and the Holy Spirit', 'Father Son Holy Spirit'],
  ['sin', 'transgression', 'disobedience', 'wrongdoing', 'iniquity'],
  ['salvation', 'redemption', 'deliverance', 'being saved'],
  ['faith', 'belief', 'trust', 'believing'],
  ['grace', 'God\'s grace', 'divine grace', 'unmerited favor'],
  ['righteousness', 'being righteous', 'right standing with God'],
  ['commandments', 'commands', 'laws', 'the law', 'God\'s laws'],
  ['Scripture', 'the Bible', 'God\'s Word', 'the Word of God', 'Holy Scripture', 'the Scriptures'],
  ['church', 'the Church', 'body of Christ', 'the body of believers'],
  ['heaven', 'Paradise', 'eternal life', 'life everlasting'],
  ['eternal', 'everlasting', 'forever', 'for ever'],
  ['Three', '3', 'three'],
  ['Six days', '6 days', 'six', '6'],
  ['Ten Commandments', '10 Commandments', 'the ten commandments', 'the 10 commandments'],
  ['first', '1st', 'the first'],
  ['second', '2nd', 'the second'],
  ['third', '3rd', 'the third'],
  ['fourth', '4th', 'the fourth'],
  ['fifth', '5th', 'the fifth'],
  ['Prophet, Priest, and King', 'Prophet Priest and King', 'prophet priest king', 'a prophet a priest and a king'],
  ['Yes', 'Yes, He does', 'Yes He does', 'Yes, God does', 'true', 'correct'],
  ['No', 'No, not without God\'s grace', 'No not without grace', 'false'],
];

// Common filler words to ignore
const fillerWords = ['the', 'a', 'an', 'of', 'and', 'or', 'to', 'in', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'that', 'this', 'it', 'its', 'our', 'my', 'his', 'her', 'their'];

// Key theological terms that MUST be present for correctness
const requiredTerms = {
  'god': ['god', 'lord', 'almighty', 'creator', 'yahweh', 'jehovah'],
  'jesus': ['jesus', 'christ', 'messiah', 'savior', 'saviour', 'redeemer', 'son'],
  'spirit': ['spirit', 'ghost', 'comforter', 'helper'],
  'trinity': ['trinity', 'three', '3', 'father', 'son', 'spirit'],
  'sin': ['sin', 'transgression', 'disobedience', 'wrongdoing'],
  'commandment': ['commandment', 'command', 'law'],
};

/**
 * Normalize a string for comparison
 */
function normalize(str) {
  return str
    .toLowerCase()
    .replace(/['']/g, "'")
    .replace(/[""]/g, '"')
    .replace(/[^\w\s']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Remove filler words from a string
 */
function removeFillers(str) {
  const words = str.split(' ');
  return words.filter(word => !fillerWords.includes(word.toLowerCase())).join(' ');
}

/**
 * Extract key words from a string
 */
function extractKeyWords(str) {
  const normalized = normalize(str);
  const withoutFillers = removeFillers(normalized);
  return withoutFillers.split(' ').filter(w => w.length > 0);
}

/**
 * Calculate Levenshtein distance between two strings
 */
function levenshteinDistance(str1, str2) {
  const m = str1.length;
  const n = str2.length;
  const dp = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (str1[i - 1] === str2[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }

  return dp[m][n];
}

/**
 * Calculate similarity ratio between two strings (0-1)
 */
function similarityRatio(str1, str2) {
  const maxLen = Math.max(str1.length, str2.length);
  if (maxLen === 0) return 1;
  const distance = levenshteinDistance(str1, str2);
  return 1 - (distance / maxLen);
}

/**
 * Check if two strings are synonyms
 */
function areSynonyms(str1, str2) {
  const norm1 = normalize(str1);
  const norm2 = normalize(str2);
  
  for (const group of synonymGroups) {
    const normalizedGroup = group.map(s => normalize(s));
    const has1 = normalizedGroup.some(s => s === norm1 || s.includes(norm1) || norm1.includes(s));
    const has2 = normalizedGroup.some(s => s === norm2 || s.includes(norm2) || norm2.includes(s));
    if (has1 && has2) return true;
  }
  
  return false;
}

/**
 * Check if user answer contains the key concepts from correct answer
 */
function containsKeyConcepts(userAnswer, correctAnswer) {
  const userNorm = normalize(userAnswer);
  const correctNorm = normalize(correctAnswer);
  
  // Extract key concepts from correct answer
  const correctWords = extractKeyWords(correctAnswer);
  const userWords = extractKeyWords(userAnswer);
  
  // Check for required theological terms
  for (const [concept, terms] of Object.entries(requiredTerms)) {
    const correctHasConcept = terms.some(t => correctNorm.includes(t));
    if (correctHasConcept) {
      const userHasConcept = terms.some(t => userNorm.includes(t));
      if (!userHasConcept) {
        // Check synonyms
        let foundSynonym = false;
        for (const term of terms) {
          for (const userWord of userWords) {
            if (areSynonyms(term, userWord)) {
              foundSynonym = true;
              break;
            }
          }
          if (foundSynonym) break;
        }
        if (!foundSynonym) return { matches: false, missing: concept };
      }
    }
  }
  
  // Count how many key words from correct answer appear in user answer
  let matchedWords = 0;
  for (const correctWord of correctWords) {
    const found = userWords.some(userWord => {
      // Exact match
      if (userWord === correctWord) return true;
      // Similar enough (typo tolerance)
      if (similarityRatio(userWord, correctWord) > 0.8) return true;
      // Synonym match
      if (areSynonyms(userWord, correctWord)) return true;
      return false;
    });
    if (found) matchedWords++;
  }
  
  const matchRatio = correctWords.length > 0 ? matchedWords / correctWords.length : 0;
  return { matches: matchRatio >= 0.5, ratio: matchRatio };
}

/**
 * Main function: Check if user's answer matches the correct answer
 * Returns: { isCorrect, isClose, feedback, confidence }
 */
export function matchAnswer(userAnswer, correctAnswer) {
  if (!userAnswer || !correctAnswer) {
    return {
      isCorrect: false,
      isClose: false,
      feedback: 'Please provide an answer.',
      confidence: 0
    };
  }

  const userNorm = normalize(userAnswer);
  const correctNorm = normalize(correctAnswer);

  // 1. Exact match (after normalization)
  if (userNorm === correctNorm) {
    return {
      isCorrect: true,
      isClose: false,
      feedback: 'Perfect! Exactly right!',
      confidence: 1.0
    };
  }

  // 2. Check if they're direct synonyms
  if (areSynonyms(userAnswer, correctAnswer)) {
    return {
      isCorrect: true,
      isClose: false,
      feedback: 'Correct! That\'s another way of saying it.',
      confidence: 0.95
    };
  }

  // 3. Check if user answer contains the correct answer or vice versa
  if (userNorm.includes(correctNorm) || correctNorm.includes(userNorm)) {
    // User's answer contains the correct answer
    if (userNorm.includes(correctNorm)) {
      return {
        isCorrect: true,
        isClose: false,
        feedback: 'Correct! You gave a more detailed answer.',
        confidence: 0.9
      };
    }
    // Correct answer contains user's answer (partial but key part)
    const keyConceptCheck = containsKeyConcepts(userAnswer, correctAnswer);
    if (keyConceptCheck.matches) {
      return {
        isCorrect: true,
        isClose: false,
        feedback: 'Correct! You got the key point.',
        confidence: 0.85
      };
    }
  }

  // 4. Check similarity ratio
  const similarity = similarityRatio(userNorm, correctNorm);
  
  // 5. Check key concepts
  const conceptCheck = containsKeyConcepts(userAnswer, correctAnswer);

  // 6. High similarity (likely typos)
  if (similarity > 0.85) {
    return {
      isCorrect: true,
      isClose: false,
      feedback: 'Correct! (Minor spelling difference)',
      confidence: similarity
    };
  }

  // 7. Good similarity + key concepts present
  if (similarity > 0.6 && conceptCheck.matches) {
    return {
      isCorrect: true,
      isClose: false,
      feedback: 'Correct! You captured the essence of the answer.',
      confidence: Math.max(similarity, conceptCheck.ratio)
    };
  }

  // 8. Moderate similarity - close but not quite
  if (similarity > 0.5 || (conceptCheck.ratio && conceptCheck.ratio > 0.4)) {
    return {
      isCorrect: false,
      isClose: true,
      feedback: `Close! The answer is: "${correctAnswer}"`,
      confidence: Math.max(similarity, conceptCheck.ratio || 0),
      hint: conceptCheck.missing ? `Make sure to mention: ${conceptCheck.missing}` : undefined
    };
  }

  // 9. Check for partial synonym matches in multi-word answers
  const userWords = extractKeyWords(userAnswer);
  const correctWords = extractKeyWords(correctAnswer);
  
  let synonymMatches = 0;
  for (const uw of userWords) {
    for (const cw of correctWords) {
      if (areSynonyms(uw, cw) || similarityRatio(uw, cw) > 0.8) {
        synonymMatches++;
        break;
      }
    }
  }
  
  const synonymRatio = correctWords.length > 0 ? synonymMatches / correctWords.length : 0;
  
  if (synonymRatio > 0.5) {
    return {
      isCorrect: false,
      isClose: true,
      feedback: `You're on the right track! The complete answer is: "${correctAnswer}"`,
      confidence: synonymRatio
    };
  }

  // 10. Not correct
  return {
    isCorrect: false,
    isClose: false,
    feedback: `Not quite. The correct answer is: "${correctAnswer}"`,
    confidence: Math.max(similarity, synonymRatio, conceptCheck.ratio || 0)
  };
}

/**
 * Enhanced answer matching with AI fallback
 * Uses rule-based matching first, then falls back to Ollama AI for uncertain cases
 */
export async function matchAnswerWithAI(userAnswer, correctAnswer, question = '') {
  // First, try rule-based matching
  const ruleResult = matchAnswer(userAnswer, correctAnswer);
  
  // If rule-based is confident (very correct or very wrong), use it
  if (ruleResult.isCorrect || ruleResult.confidence < 0.3) {
    return ruleResult;
  }
  
  // For uncertain cases (close answers), try AI evaluation
  if (ruleResult.isClose || (ruleResult.confidence >= 0.3 && ruleResult.confidence < 0.7)) {
    try {
      const aiResult = await ollamaService.evaluateAnswer(question, correctAnswer, userAnswer);
      
      if (aiResult) {
        return {
          isCorrect: aiResult.isCorrect,
          isClose: aiResult.isClose || false,
          feedback: aiResult.feedback || ruleResult.feedback,
          confidence: aiResult.confidence || ruleResult.confidence,
          aiEvaluated: true
        };
      }
    } catch (error) {
      console.error('AI evaluation failed, using rule-based result:', error.message);
    }
  }
  
  // Return rule-based result as fallback
  return ruleResult;
}

/**
 * Get a hint for the answer without revealing it completely
 */
export function getHint(correctAnswer) {
  const words = correctAnswer.split(' ');
  
  if (words.length === 1) {
    // Single word: show first letter and length
    return `Hint: Starts with "${correctAnswer[0]}" (${correctAnswer.length} letters)`;
  }
  
  if (words.length <= 3) {
    // Short phrase: show first word
    return `Hint: Starts with "${words[0]}..."`;
  }
  
  // Longer phrase: show first and last words
  return `Hint: "${words[0]} ... ${words[words.length - 1]}"`;
}

/**
 * Get AI-generated hint (falls back to rule-based if AI unavailable)
 */
export async function getHintWithAI(question, correctAnswer) {
  try {
    const aiHint = await ollamaService.generateHint(question, correctAnswer);
    if (aiHint) {
      return aiHint;
    }
  } catch (error) {
    console.error('AI hint generation failed:', error.message);
  }
  
  // Fall back to rule-based hint
  return getHint(correctAnswer);
}

export default { matchAnswer, matchAnswerWithAI, getHint, getHintWithAI };
