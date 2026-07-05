const db = require('../config/db');

exports.getMyNotifications = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY time DESC LIMIT 50',
      [req.user.id]
    );
    return res.json({ success: true, notifications: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load notifications.' });
  }
};

exports.markRead = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE notifications SET status = ? WHERE id = ? AND user_id = ?', ['read', id, req.user.id]);
    return res.json({ success: true, message: 'Notification marked as read.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not update notification.' });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    await db.query('UPDATE notifications SET status = ? WHERE user_id = ?', ['read', req.user.id]);
    return res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not update notifications.' });
  }
};
