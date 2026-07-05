const db = require('../config/db');
const { addXp, XP_RULES } = require('../services/xpService');

exports.createReview = async (req, res) => {
  try {
    const reviewer = req.user.id;
    const { receiver, session_id, knowledge, communication, friendliness, punctuality, feedback } = req.body;

    if (!receiver || !session_id || !knowledge || !communication || !friendliness || !punctuality) {
      return res.status(400).json({ success: false, message: 'All rating fields are required.' });
    }

    const rating = (Number(knowledge) + Number(communication) + Number(friendliness) + Number(punctuality)) / 4;

    await db.query(
      `INSERT INTO reviews (reviewer, receiver, session_id, knowledge, communication, friendliness, punctuality, rating, feedback)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [reviewer, receiver, session_id, knowledge, communication, friendliness, punctuality, rating, feedback || '']
    );

    if (rating >= 4) {
      await addXp(receiver, XP_RULES.GOOD_REVIEW, 'Helpful Human');
    }

    return res.status(201).json({ success: true, message: 'Review submitted. Thank you!' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not submit review.' });
  }
};

exports.getReviewsForUser = async (req, res) => {
  try {
    const userId = req.params.userId;
    const [rows] = await db.query(
      `SELECT r.*, u.name AS reviewer_name, u.photo AS reviewer_photo
       FROM reviews r JOIN users u ON u.id = r.reviewer
       WHERE r.receiver = ? ORDER BY r.created_at DESC`,
      [userId]
    );
    return res.json({ success: true, reviews: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load reviews.' });
  }
};
