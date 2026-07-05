const db = require('../config/db');

const XP_RULES = {
  TEACHING: 50,
  LEARNING: 30,
  GOOD_REVIEW: 10
};

const LEVEL_STEP = 200; // xp needed per level

function levelFromXp(xp) {
  return Math.max(1, Math.floor(xp / LEVEL_STEP) + 1);
}

async function ensureAchievementRow(userId) {
  const [rows] = await db.query('SELECT * FROM achievements WHERE user_id = ?', [userId]);
  if (rows.length === 0) {
    await db.query('INSERT INTO achievements (user_id, badges, xp, level) VALUES (?, ?, 0, 1)', [userId, JSON.stringify([])]);
    return { user_id: userId, badges: [], xp: 0, level: 1 };
  }
  return { ...rows[0], badges: typeof rows[0].badges === 'string' ? JSON.parse(rows[0].badges) : (rows[0].badges || []) };
}

async function addXp(userId, amount, reasonBadge = null) {
  const current = await ensureAchievementRow(userId);
  const newXp = current.xp + amount;
  const newLevel = levelFromXp(newXp);
  const badges = new Set(current.badges || []);

  // Badge logic
  const [[{ sessionCount }]] = await db.query(
    `SELECT COUNT(*) AS sessionCount FROM sessions s
     JOIN swap_requests sr ON sr.id = s.request_id
     WHERE (sr.sender = ? OR sr.receiver = ?) AND s.status = 'completed'`,
    [userId, userId]
  );

  if (sessionCount >= 1) badges.add('First Teacher');
  if (sessionCount >= 10) badges.add('Knowledge Guru');
  if (sessionCount >= 25) badges.add('Top Mentor');
  if (sessionCount >= 100) badges.add('100 Sessions');
  if (reasonBadge) badges.add(reasonBadge);
  if (newXp >= 500) badges.add('Helpful Human');

  await db.query('UPDATE achievements SET xp = ?, level = ?, badges = ? WHERE user_id = ?', [
    newXp, newLevel, JSON.stringify([...badges]), userId
  ]);

  return { xp: newXp, level: newLevel, badges: [...badges] };
}

module.exports = { XP_RULES, addXp, ensureAchievementRow, levelFromXp };
