const db = require('../config/db');
const { ensureAchievementRow } = require('../services/xpService');

exports.getMyAchievements = async (req, res) => {
  try {
    const data = await ensureAchievementRow(req.user.id);
    return res.json({ success: true, achievements: data });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load achievements.' });
  }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.name, u.photo, u.location, a.xp, a.level, a.badges
       FROM users u JOIN achievements a ON a.user_id = u.id
       ORDER BY a.xp DESC LIMIT 50`
    );
    const leaderboard = rows.map((r) => ({ ...r, badges: JSON.parse(r.badges || '[]') }));
    return res.json({ success: true, leaderboard });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load leaderboard.' });
  }
};
