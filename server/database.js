import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, '../database.db'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize database schema
export function initializeDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      avatar TEXT DEFAULT '/avatars/default.svg',
      role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
      streak INTEGER DEFAULT 0,
      xp INTEGER DEFAULT 0,
      lastActive TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Sections table
  db.exec(`
    CREATE TABLE IF NOT EXISTS sections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      orderNum INTEGER NOT NULL UNIQUE
    )
  `);

  // Questions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sectionId INTEGER NOT NULL,
      question TEXT NOT NULL,
      type TEXT CHECK(type IN ('multiple_choice', 'fill_blank')),
      correctAnswer TEXT NOT NULL,
      optionA TEXT,
      optionB TEXT,
      optionC TEXT,
      difficulty TEXT DEFAULT 'medium',
      randomizeOptions INTEGER DEFAULT 1,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sectionId) REFERENCES sections(id) ON DELETE CASCADE
    )
  `);

  // Question variants table
  db.exec(`
    CREATE TABLE IF NOT EXISTS variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      questionId INTEGER NOT NULL,
      variantText TEXT NOT NULL,
      variantType TEXT CHECK(variantType IN ('multiple_choice', 'fill_blank')),
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (questionId) REFERENCES questions(id) ON DELETE CASCADE
    )
  `);

  // User progress table
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      sectionId INTEGER NOT NULL,
      completed INTEGER DEFAULT 0,
      correctAnswers INTEGER DEFAULT 0,
      totalAttempts INTEGER DEFAULT 0,
      lastAttempt TEXT,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (sectionId) REFERENCES sections(id) ON DELETE CASCADE,
      UNIQUE(userId, sectionId)
    )
  `);

  // Daily activity tracking
  db.exec(`
    CREATE TABLE IF NOT EXISTS daily_activity (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      date TEXT NOT NULL,
      xpEarned INTEGER DEFAULT 0,
      questionsAnswered INTEGER DEFAULT 0,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(userId, date)
    )
  `);

  // Insert default sections (10 Baptist Catechism sections)
  const sections = [
    'Of God and the Holy Trinity',
    'Of God\'s Decrees',
    'Of Creation',
    'Of Providence',
    'Of the Fall of Man and Sin',
    'Of Christ the Mediator',
    'Of Free Will',
    'Of Effectual Calling',
    'Of Justification and Adoption',
    'Of the Ten Commandments'
  ];

  const insertSection = db.prepare('INSERT OR IGNORE INTO sections (name, orderNum) VALUES (?, ?)');
  sections.forEach((section, index) => {
    insertSection.run(section, index + 1);
  });

  // Create default admin user (password: admin123)
  const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@catechism.com');
  if (!adminExists) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.prepare(`
      INSERT INTO users (name, email, passwordHash, role, xp, streak)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('Admin User', 'admin@catechism.com', hashedPassword, 'admin', 0, 0);
    console.log('✅ Default admin created: admin@catechism.com / admin123');
  }

  // Seed sample questions if none exist
  const questionCount = db.prepare('SELECT COUNT(*) as count FROM questions').get();
  if (questionCount.count === 0) {
    seedSampleQuestions();
  }

  console.log('✅ Database initialized successfully');
}

function seedSampleQuestions() {
  console.log('🌱 Seeding sample questions...');

  const sampleQuestions = [
    { sectionId: 1, question: "Who is the first and chiefest being?", type: "fill_blank", correctAnswer: "God", optionA: "Man", optionB: "Angels", optionC: "The Universe", difficulty: "easy" },
    { sectionId: 1, question: "How many persons are there in the Godhead?", type: "multiple_choice", correctAnswer: "Three", optionA: "One", optionB: "Two", optionC: "Four", difficulty: "easy" },
    { sectionId: 1, question: "What are the three persons of the Trinity?", type: "fill_blank", correctAnswer: "Father, Son, and Holy Spirit", optionA: null, optionB: null, optionC: null, difficulty: "medium" },
    { sectionId: 2, question: "What are the decrees of God?", type: "fill_blank", correctAnswer: "His eternal purpose according to the counsel of His will", optionA: null, optionB: null, optionC: null, difficulty: "hard" },
    { sectionId: 2, question: "Does God ordain whatsoever comes to pass?", type: "multiple_choice", correctAnswer: "Yes, He does", optionA: "No, things happen by chance", optionB: "Only some things", optionC: "Only good things", difficulty: "medium" },
    { sectionId: 3, question: "How many days did God take to create all things?", type: "multiple_choice", correctAnswer: "Six days", optionA: "One day", optionB: "Seven days", optionC: "Millions of years", difficulty: "easy" },
    { sectionId: 3, question: "In whose image did God create man?", type: "multiple_choice", correctAnswer: "In His own image", optionA: "In the image of angels", optionB: "In the image of animals", optionC: "In no particular image", difficulty: "easy" },
    { sectionId: 4, question: "Does God care for His creation?", type: "multiple_choice", correctAnswer: "Yes, He preserves and governs it", optionA: "No, He left it alone", optionB: "Only sometimes", optionC: "Only for humans", difficulty: "easy" },
    { sectionId: 5, question: "Did our first parents continue in the estate wherein they were created?", type: "multiple_choice", correctAnswer: "No, they sinned against God", optionA: "Yes, they remained perfect", optionB: "They remained neutral", optionC: "Only Eve sinned", difficulty: "easy" },
    { sectionId: 5, question: "What is sin?", type: "fill_blank", correctAnswer: "Any transgression of the law of God", optionA: null, optionB: null, optionC: null, difficulty: "medium" },
    { sectionId: 6, question: "Who is the Redeemer of God's elect?", type: "fill_blank", correctAnswer: "The Lord Jesus Christ", optionA: null, optionB: null, optionC: null, difficulty: "easy" },
    { sectionId: 6, question: "What offices does Christ execute as our Redeemer?", type: "multiple_choice", correctAnswer: "Prophet, Priest, and King", optionA: "Teacher and Judge", optionB: "Only Priest", optionC: "Only King", difficulty: "medium" },
    { sectionId: 7, question: "Can man, by his own free will, turn to God?", type: "multiple_choice", correctAnswer: "No, not without God's grace", optionA: "Yes, at any time", optionB: "Only with good works", optionC: "Only through rituals", difficulty: "medium" },
    { sectionId: 8, question: "Who effectually calls sinners to salvation?", type: "multiple_choice", correctAnswer: "God's Spirit", optionA: "Pastors alone", optionB: "Our own efforts", optionC: "Church rituals", difficulty: "medium" },
    { sectionId: 9, question: "On what basis are believers justified?", type: "multiple_choice", correctAnswer: "Christ's righteousness imputed to them", optionA: "Their own good works", optionB: "Church membership", optionC: "Following the law perfectly", difficulty: "medium" },
    { sectionId: 10, question: "What did God give to Moses on Mount Sinai?", type: "multiple_choice", correctAnswer: "The Ten Commandments", optionA: "The Psalms", optionB: "The Gospels", optionC: "The Beatitudes", difficulty: "easy" },
    { sectionId: 10, question: "What is the first commandment?", type: "fill_blank", correctAnswer: "You shall have no other gods before Me", optionA: null, optionB: null, optionC: null, difficulty: "easy" },
    { sectionId: 10, question: "Which commandment teaches us to honor our parents?", type: "multiple_choice", correctAnswer: "The fifth commandment", optionA: "The third commandment", optionB: "The seventh commandment", optionC: "The tenth commandment", difficulty: "medium" }
  ];

  const insertQuestion = db.prepare(`
    INSERT INTO questions (sectionId, question, type, correctAnswer, optionA, optionB, optionC, difficulty, randomizeOptions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
  `);

  for (const q of sampleQuestions) {
    insertQuestion.run(q.sectionId, q.question, q.type, q.correctAnswer, q.optionA, q.optionB, q.optionC, q.difficulty);
  }

  console.log(`✅ Seeded ${sampleQuestions.length} sample questions`);
}

export default db;
