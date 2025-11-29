import db from '../database.js';

export function updateStreak(userId) {
  const user = db.prepare('SELECT lastActive, streak FROM users WHERE id = ?').get(userId);
  
  if (!user.lastActive) {
    // First activity
    db.prepare('UPDATE users SET streak = 1, lastActive = CURRENT_TIMESTAMP WHERE id = ?').run(userId);
    return;
  }

  const lastActive = new Date(user.lastActive);
  const today = new Date();
  
  // Reset time to start of day for comparison
  lastActive.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const daysDiff = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));

  if (daysDiff === 0) {
    // Same day, no change
    db.prepare('UPDATE users SET lastActive = CURRENT_TIMESTAMP WHERE id = ?').run(userId);
  } else if (daysDiff === 1) {
    // Consecutive day, increment streak
    db.prepare('UPDATE users SET streak = streak + 1, lastActive = CURRENT_TIMESTAMP WHERE id = ?').run(userId);
  } else {
    // Streak broken, reset to 1
    db.prepare('UPDATE users SET streak = 1, lastActive = CURRENT_TIMESTAMP WHERE id = ?').run(userId);
  }
}
