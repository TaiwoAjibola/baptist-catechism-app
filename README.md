# Baptist Catechism Learning Platform 🐑

A Duolingo-inspired web application for learning the Baptist Catechism, featuring gamification, user progress tracking, and an admin dashboard for content management.

## Features

### User Features
- 🎯 Interactive quiz system with multiple question types
- 📊 Progress tracking across 10 catechism sections
- 🔥 Daily streak system for motivation
- ⭐ XP points and leveling
- 🏆 Leaderboard to compete with other learners
- 🎲 Random challenge mode
- 📱 Responsive design for all devices

### Admin Features
- 📝 Full CRUD for questions and variants
- 📤 Bulk upload via CSV and PDF
- 🤖 AI-powered question variant generation
- 👥 User management and role assignment
- 📊 Dashboard with platform statistics

## Tech Stack

- **Frontend**: React 18, React Router 6, Vite
- **Backend**: Node.js, Express
- **Database**: SQLite (better-sqlite3)
- **Authentication**: JWT
- **AI Integration**: OpenAI API (optional)

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
cd catechism
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Edit `.env` with your settings:
```env
PORT=3001
JWT_SECRET=your-super-secret-key-change-this
OPENAI_API_KEY=your-openai-key-optional
```

5. Start the development server:
```bash
npm run dev
```

6. Open your browser to `http://localhost:3000`

### Seed Sample Data

To add sample catechism questions:
```bash
node server/seed.js
```

## Default Accounts

After starting the server, these accounts are available:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@catechism.com | admin123 |

New users can register through the app.

## Project Structure

```
catechism/
├── server/                 # Backend Express server
│   ├── routes/            # API routes
│   ├── middleware/        # Auth middleware
│   ├── utils/             # Utilities (AI, streak, etc.)
│   ├── database.js        # SQLite setup
│   └── index.js           # Server entry point
├── src/                   # React frontend
│   ├── components/        # Reusable components
│   ├── contexts/          # React contexts (Auth)
│   ├── pages/             # Page components
│   │   ├── admin/        # Admin pages
│   │   └── user/         # User pages
│   └── utils/             # Frontend utilities
├── public/                # Static assets
└── uploads/               # File upload directory
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify JWT token

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `GET /api/user/dashboard` - Get dashboard stats
- `POST /api/user/answer` - Record quiz answer

### Quiz
- `GET /api/sections` - Get all sections
- `GET /api/quiz/section/:id` - Get section quiz
- `GET /api/quiz/random` - Get random questions

### Leaderboard
- `GET /api/leaderboard` - Get leaderboard (supports ?type=total|weekly|daily)

### Admin (requires admin role)
- `GET /api/admin/dashboard` - Admin stats
- `GET/POST /api/admin/questions` - List/create questions
- `PUT/DELETE /api/admin/questions/:id` - Update/delete question
- `POST /api/admin/questions/:id/variants` - Add variant
- `POST /api/admin/questions/:id/generate-variants` - AI generate variants
- `POST /api/admin/upload/csv` - Bulk upload CSV
- `POST /api/admin/upload/pdf` - Extract PDF text
- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/:id/role` - Change user role

## CSV Upload Format

```csv
sectionId,question,type,correctAnswer,optionA,optionB,optionC,difficulty
1,Who is God?,multiple_choice,The Creator,A person,An idea,Unknown,easy
1,What is God?,fill_blank,Spirit,,,,,medium
```

## AI Question Generation

The app can generate question variants using OpenAI. Set your `OPENAI_API_KEY` in `.env` to enable this feature.

Without API key, basic fill-in-the-blank variants are generated as fallback.

## Customization

### Sections
Edit `server/database.js` to modify the 10 default sections.

### Styling
Global styles are in `src/index.css`. Component-specific styles are co-located with components.

### Mascot
The lamb mascot SVG is at `public/lamb.svg` and `src/components/LambMascot.jsx`.

## License

MIT License - Feel free to use this for your church or educational organization.

## Credits

Built with ❤️ for teaching the Baptist Catechism to children and adults.
