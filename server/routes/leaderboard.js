import express from 'express';
import db from '../database.js';

const router = express.Router();

// Get leaderboard
router.get('/', (req, res) => {
  try {
    const { type = 'total' } = req.query;

    let query;
    if (type === 'daily') {
      const today = new Date().toISOString().split('T')[0];
      query = `
        SELECT 
          u.id,
          u.name,
          u.avatar,
          COALESCE(da.xpEarned, 0) as xp,
          u.streak
        FROM users u
        LEFT JOIN daily_activity da ON u.id = da.userId AND da.date = ?
        WHERE u.role = 'user'
        ORDER BY xp DESC, u.name
        LIMIT 50
      `;
      const leaderboard = db.prepare(query).all(today);
      return res.json(leaderboard);
    } else if (type === 'weekly') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekAgoStr = weekAgo.toISOString().split('T')[0];
      
      query = `
        SELECT 
          u.id,
          u.name,
          u.avatar,
          COALESCE(SUM(da.xpEarned), 0) as xp,
          u.streak
        FROM users u
        LEFT JOIN daily_activity da ON u.id = da.userId AND da.date >= ?
        WHERE u.role = 'user'
        GROUP BY u.id, u.name, u.avatar, u.streak
        ORDER BY xp DESC, u.name
        LIMIT 50
      `;
      const leaderboard = db.prepare(query).all(weekAgoStr);
      return res.json(leaderboard);
    } else {
      query = `
        SELECT 
          id,
          name,
          avatar,
          xp,
          streak
        FROM users
        WHERE role = 'user'
        ORDER BY xp DESC, streak DESC, name
        LIMIT 50
      `;
      const leaderboard = db.prepare(query).all();
      return res.json(leaderboard);
    }
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

export default router;
