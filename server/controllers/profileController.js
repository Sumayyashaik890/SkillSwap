const db = require('../config/db');

exports.getProfile = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    const [userRows] = await db.query(
      'SELECT id, name, email, photo, bio, location, experience_level, created_at FROM users WHERE id = ?',
      [userId]
    );
    if (userRows.length === 0) return res.status(404).json({ success: false, message: 'User not found.' });

    const [profileRows] = await db.query('SELECT * FROM user_profiles WHERE user_id = ?', [userId]);
    const [achievementRows] = await db.query('SELECT * FROM achievements WHERE user_id = ?', [userId]);
    const [[ratingRow]] = await db.query(
      'SELECT AVG(rating) AS avg_rating, COUNT(*) AS total_reviews FROM reviews WHERE receiver = ?',
      [userId]
    );

    return res.json({
      success: true,
      user: userRows[0],
      profile: profileRows[0] || null,
      achievements: achievementRows[0]
        ? { ...achievementRows[0], badges: JSON.parse(achievementRows[0].badges || '[]') }
        : { xp: 0, level: 1, badges: [] },
      rating: {
        average: ratingRow.avg_rating ? Number(ratingRow.avg_rating).toFixed(2) : null,
        total: ratingRow.total_reviews
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load profile.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, bio, location, experience_level, photo, college, profession, timezone, languages, availability } = req.body;

    await db.query(
      `UPDATE users SET name = COALESCE(?, name), bio = COALESCE(?, bio), location = COALESCE(?, location),
       experience_level = COALESCE(?, experience_level), photo = COALESCE(?, photo) WHERE id = ?`,
      [name, bio, location, experience_level, photo, userId]
    );

    const [existing] = await db.query('SELECT id FROM user_profiles WHERE user_id = ?', [userId]);
    if (existing.length === 0) {
      await db.query(
        `INSERT INTO user_profiles (user_id, college, profession, timezone, languages, availability)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, college, profession, timezone, languages, availability]
      );
    } else {
      await db.query(
        `UPDATE user_profiles SET college = COALESCE(?, college), profession = COALESCE(?, profession),
         timezone = COALESCE(?, timezone), languages = COALESCE(?, languages),
         availability = COALESCE(?, availability) WHERE user_id = ?`,
        [college, profession, timezone, languages, availability, userId]
      );
    }

    return res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not update profile.' });
  }
};
