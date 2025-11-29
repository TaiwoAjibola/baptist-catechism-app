// Sample catechism questions based on the Baptist Catechism
// Run this file to seed the database with sample questions

import db from '../database.js';

const sampleQuestions = [
  // Section 1: Of God and the Holy Trinity
  {
    sectionId: 1,
    question: "Who is the first and chiefest being?",
    type: "fill_blank",
    correctAnswer: "God",
    optionA: "Man",
    optionB: "Angels",
    optionC: "The Universe",
    difficulty: "easy"
  },
  {
    sectionId: 1,
    question: "How many persons are there in the Godhead?",
    type: "multiple_choice",
    correctAnswer: "Three",
    optionA: "One",
    optionB: "Two",
    optionC: "Four",
    difficulty: "easy"
  },
  {
    sectionId: 1,
    question: "What are the three persons of the Trinity?",
    type: "fill_blank",
    correctAnswer: "Father, Son, and Holy Spirit",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "medium"
  },
  {
    sectionId: 1,
    question: "Are these three persons, three Gods?",
    type: "multiple_choice",
    correctAnswer: "No, they are one God",
    optionA: "Yes, they are three Gods",
    optionB: "They are separate beings",
    optionC: "Only the Father is God",
    difficulty: "medium"
  },
  
  // Section 2: Of God's Decrees
  {
    sectionId: 2,
    question: "What are the decrees of God?",
    type: "fill_blank",
    correctAnswer: "His eternal purpose according to the counsel of His will",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "hard"
  },
  {
    sectionId: 2,
    question: "Does God ordain whatsoever comes to pass?",
    type: "multiple_choice",
    correctAnswer: "Yes, He does",
    optionA: "No, things happen by chance",
    optionB: "Only some things",
    optionC: "Only good things",
    difficulty: "medium"
  },

  // Section 3: Of Creation
  {
    sectionId: 3,
    question: "What is the work of creation?",
    type: "fill_blank",
    correctAnswer: "God's making all things of nothing by the word of His power",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "medium"
  },
  {
    sectionId: 3,
    question: "How many days did God take to create all things?",
    type: "multiple_choice",
    correctAnswer: "Six days",
    optionA: "One day",
    optionB: "Seven days",
    optionC: "Millions of years",
    difficulty: "easy"
  },
  {
    sectionId: 3,
    question: "In whose image did God create man?",
    type: "multiple_choice",
    correctAnswer: "In His own image",
    optionA: "In the image of angels",
    optionB: "In the image of animals",
    optionC: "In no particular image",
    difficulty: "easy"
  },

  // Section 4: Of Providence
  {
    sectionId: 4,
    question: "What is God's providence?",
    type: "fill_blank",
    correctAnswer: "His most holy, wise, and powerful preserving and governing all His creatures",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "hard"
  },
  {
    sectionId: 4,
    question: "Does God care for His creation?",
    type: "multiple_choice",
    correctAnswer: "Yes, He preserves and governs it",
    optionA: "No, He left it alone",
    optionB: "Only sometimes",
    optionC: "Only for humans",
    difficulty: "easy"
  },

  // Section 5: Of the Fall of Man and Sin
  {
    sectionId: 5,
    question: "Did our first parents continue in the estate wherein they were created?",
    type: "multiple_choice",
    correctAnswer: "No, they sinned against God",
    optionA: "Yes, they remained perfect",
    optionB: "They remained neutral",
    optionC: "Only Eve sinned",
    difficulty: "easy"
  },
  {
    sectionId: 5,
    question: "What is sin?",
    type: "fill_blank",
    correctAnswer: "Any transgression of the law of God",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "medium"
  },
  {
    sectionId: 5,
    question: "What was the sin of our first parents?",
    type: "multiple_choice",
    correctAnswer: "Eating the forbidden fruit",
    optionA: "Being proud",
    optionB: "Not praying enough",
    optionC: "Ignoring God",
    difficulty: "easy"
  },

  // Section 6: Of Christ the Mediator
  {
    sectionId: 6,
    question: "Who is the Redeemer of God's elect?",
    type: "fill_blank",
    correctAnswer: "The Lord Jesus Christ",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "easy"
  },
  {
    sectionId: 6,
    question: "How did Christ, being the Son of God, become man?",
    type: "fill_blank",
    correctAnswer: "By taking to Himself a true body and a reasonable soul",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "hard"
  },
  {
    sectionId: 6,
    question: "What offices does Christ execute as our Redeemer?",
    type: "multiple_choice",
    correctAnswer: "Prophet, Priest, and King",
    optionA: "Teacher and Judge",
    optionB: "Only Priest",
    optionC: "Only King",
    difficulty: "medium"
  },

  // Section 7: Of Free Will
  {
    sectionId: 7,
    question: "Can man, by his own free will, turn to God?",
    type: "multiple_choice",
    correctAnswer: "No, not without God's grace",
    optionA: "Yes, at any time",
    optionB: "Only with good works",
    optionC: "Only through rituals",
    difficulty: "medium"
  },
  {
    sectionId: 7,
    question: "Who works in us to will and to do of His good pleasure?",
    type: "fill_blank",
    correctAnswer: "God",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "easy"
  },

  // Section 8: Of Effectual Calling
  {
    sectionId: 8,
    question: "What is effectual calling?",
    type: "fill_blank",
    correctAnswer: "The work of God's Spirit whereby He convinces us of our sin and misery",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "hard"
  },
  {
    sectionId: 8,
    question: "Who effectually calls sinners to salvation?",
    type: "multiple_choice",
    correctAnswer: "God's Spirit",
    optionA: "Pastors alone",
    optionB: "Our own efforts",
    optionC: "Church rituals",
    difficulty: "medium"
  },

  // Section 9: Of Justification and Adoption
  {
    sectionId: 9,
    question: "What is justification?",
    type: "fill_blank",
    correctAnswer: "God's act of pardoning sinners and accepting them as righteous",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "hard"
  },
  {
    sectionId: 9,
    question: "On what basis are believers justified?",
    type: "multiple_choice",
    correctAnswer: "Christ's righteousness imputed to them",
    optionA: "Their own good works",
    optionB: "Church membership",
    optionC: "Following the law perfectly",
    difficulty: "medium"
  },
  {
    sectionId: 9,
    question: "What is adoption?",
    type: "fill_blank",
    correctAnswer: "An act of God's grace whereby we are received into the number of the children of God",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "hard"
  },

  // Section 10: Of the Ten Commandments
  {
    sectionId: 10,
    question: "What did God give to Moses on Mount Sinai?",
    type: "multiple_choice",
    correctAnswer: "The Ten Commandments",
    optionA: "The Psalms",
    optionB: "The Gospels",
    optionC: "The Beatitudes",
    difficulty: "easy"
  },
  {
    sectionId: 10,
    question: "What is the first commandment?",
    type: "fill_blank",
    correctAnswer: "You shall have no other gods before Me",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "easy"
  },
  {
    sectionId: 10,
    question: "Which commandment teaches us to honor our parents?",
    type: "multiple_choice",
    correctAnswer: "The fifth commandment",
    optionA: "The third commandment",
    optionB: "The seventh commandment",
    optionC: "The tenth commandment",
    difficulty: "medium"
  },
  {
    sectionId: 10,
    question: "What does the fourth commandment require?",
    type: "fill_blank",
    correctAnswer: "Keeping the Sabbath day holy",
    optionA: null,
    optionB: null,
    optionC: null,
    difficulty: "easy"
  }
];

export function seedQuestions() {
  console.log('🌱 Seeding sample questions...');

  const insertQuestion = db.prepare(`
    INSERT OR IGNORE INTO questions (sectionId, question, type, correctAnswer, optionA, optionB, optionC, difficulty, randomizeOptions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  let count = 0;
  for (const q of sampleQuestions) {
    try {
      insertQuestion.run(
        q.sectionId,
        q.question,
        q.type,
        q.correctAnswer,
        q.optionA,
        q.optionB,
        q.optionC,
        q.difficulty
      );
      count++;
    } catch (error) {
      console.error(`Failed to insert question: ${q.question}`, error.message);
    }
  }

  console.log(`✅ Successfully seeded ${count} questions`);
}

// Run seeding if this file is executed directly
if (process.argv[1].includes('seed.js')) {
  seedQuestions();
}
