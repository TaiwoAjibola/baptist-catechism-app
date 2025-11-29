/**
 * Local AI-like question variant generator
 * No external API required - uses template-based generation
 */

// Synonym dictionary for rephrasing
const synonyms = {
  'who': ['whom', 'which person', 'what person'],
  'what': ['which', 'what thing'],
  'how many': ['what number of', 'the count of'],
  'is': ['are', 'was', 'were'],
  'did': ['has', 'had'],
  'does': ['do'],
  'the': ['a', 'this'],
  'first': ['primary', 'initial', 'foremost'],
  'chiefest': ['greatest', 'supreme', 'highest'],
  'being': ['entity', 'existence'],
  'persons': ['members', 'individuals'],
  'godhead': ['Trinity', 'Divine Nature'],
  'god': ['the Lord', 'the Almighty', 'the Creator'],
  'trinity': ['Godhead', 'three persons of God'],
  'sin': ['transgression', 'wrongdoing', 'disobedience'],
  'redeemer': ['savior', 'deliverer'],
  'christ': ['Jesus', 'the Messiah', 'our Lord'],
  'salvation': ['redemption', 'deliverance'],
  'commandments': ['laws', 'precepts', 'instructions'],
  'created': ['made', 'formed', 'brought into being'],
  'image': ['likeness', 'form'],
  'decrees': ['purposes', 'plans', 'ordinances'],
  'effectual': ['effective', 'powerful'],
  'calling': ['summoning', 'invitation'],
  'justified': ['declared righteous', 'made right with God'],
  'righteousness': ['goodness', 'holiness', 'virtue']
};

// Question starters for rephrasing
const questionStarters = {
  'who': ['Identify who', 'Name the one who', 'Tell me who'],
  'what': ['Describe what', 'Explain what', 'Tell me what', 'Define what'],
  'how': ['In what way', 'By what means', 'Describe how'],
  'why': ['For what reason', 'Explain why', 'What is the reason'],
  'did': ['Has', 'Had'],
  'does': ['Is it true that', 'Do we know that'],
  'can': ['Is it possible that', 'Are we able to'],
  'which': ['What', 'Identify which']
};

/**
 * Generate fill-in-the-blank variants
 */
function generateFillBlankVariants(question, answer) {
  const variants = [];
  const words = answer.split(' ');

  // Variant 1: Blank out the entire answer
  variants.push({
    text: `${question} Answer: ___`,
    type: 'fill_blank'
  });

  // Variant 2: Blank out key words (if answer has multiple words)
  if (words.length >= 2) {
    const firstBlanked = ['___', ...words.slice(1)].join(' ');
    variants.push({
      text: `Complete: ${firstBlanked}`,
      type: 'fill_blank'
    });
  }

  if (words.length >= 3) {
    const middleStart = Math.floor(words.length / 3);
    const middleEnd = Math.floor(2 * words.length / 3);
    const middleBlanked = [
      ...words.slice(0, middleStart),
      '___',
      ...words.slice(middleEnd)
    ].join(' ');
    variants.push({
      text: `Fill in the missing part: ${middleBlanked}`,
      type: 'fill_blank'
    });

    const lastBlanked = [...words.slice(0, Math.ceil(words.length / 2)), '___'].join(' ');
    variants.push({
      text: `Complete the phrase: ${lastBlanked}`,
      type: 'fill_blank'
    });
  }

  // Focus on key theological terms
  const keyTerms = findKeyTerms(answer);
  if (keyTerms.length > 0) {
    const randomTerm = keyTerms[Math.floor(Math.random() * keyTerms.length)];
    const blankedAnswer = answer.replace(new RegExp(randomTerm, 'i'), '___');
    if (blankedAnswer !== answer) {
      variants.push({
        text: `${question} Complete: ${blankedAnswer}`,
        type: 'fill_blank'
      });
    }
  }

  return variants.slice(0, 3);
}

/**
 * Generate rephrased multiple choice variants
 */
function generateMCQVariants(question, answer) {
  const variants = [];
  let rephrased = question;
  const lowerQuestion = question.toLowerCase();
  
  // Rephrase using synonyms
  for (const [word, replacements] of Object.entries(synonyms)) {
    if (lowerQuestion.includes(word.toLowerCase())) {
      const replacement = replacements[Math.floor(Math.random() * replacements.length)];
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      const newRephrased = rephrased.replace(regex, replacement);
      if (newRephrased !== rephrased) {
        variants.push({
          text: capitalizeFirst(newRephrased),
          type: 'multiple_choice'
        });
        rephrased = newRephrased;
        break;
      }
    }
  }

  // Rephrase question starters
  for (const [starter, alternatives] of Object.entries(questionStarters)) {
    if (lowerQuestion.startsWith(starter)) {
      const alt = alternatives[Math.floor(Math.random() * alternatives.length)];
      const restOfQuestion = question.slice(starter.length).trim();
      variants.push({
        text: `${alt} ${restOfQuestion}`,
        type: 'multiple_choice'
      });
      break;
    }
  }

  // Add "According to the catechism" prefix
  variants.push({
    text: `According to the catechism, ${question.charAt(0).toLowerCase()}${question.slice(1)}`,
    type: 'multiple_choice'
  });

  return variants.slice(0, 2);
}

/**
 * Find key theological terms in answer
 */
function findKeyTerms(text) {
  const keyTerms = [
    'God', 'Christ', 'Jesus', 'Spirit', 'Holy', 'Trinity', 'Father', 'Son',
    'sin', 'grace', 'faith', 'salvation', 'redemption', 'righteousness',
    'commandment', 'law', 'gospel', 'covenant', 'baptism', 'church',
    'heaven', 'eternal', 'kingdom', 'mercy', 'love', 'truth', 'prophet',
    'priest', 'king', 'mediator', 'redeemer', 'savior', 'lord'
  ];
  
  const found = [];
  const lowerText = text.toLowerCase();
  
  for (const term of keyTerms) {
    if (lowerText.includes(term.toLowerCase())) {
      const regex = new RegExp(`\\b${term}\\b`, 'i');
      const match = text.match(regex);
      if (match) {
        found.push(match[0]);
      }
    }
  }
  
  return found;
}

/**
 * Capitalize first letter
 */
function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Generate question variants without external AI
 */
export async function generateQuestionVariants(question, type = 'all') {
  const variants = [];
  const originalQuestion = question.question;
  const answer = question.correctAnswer;

  // Generate fill-in-the-blank variants
  if (type === 'fill_blank' || type === 'all') {
    const fillBlankVariants = generateFillBlankVariants(originalQuestion, answer);
    variants.push(...fillBlankVariants);
  }

  // Generate multiple choice (rephrased) variants
  if (type === 'mcq' || type === 'multiple_choice' || type === 'all') {
    const mcqVariants = generateMCQVariants(originalQuestion, answer);
    variants.push(...mcqVariants);
  }

  if (variants.length === 0) {
    variants.push({
      text: `Complete the answer: ${originalQuestion} → ___`,
      type: 'fill_blank'
    });
  }

  return variants;
}
