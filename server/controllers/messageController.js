const db = require('../config/db');

exports.sendMessage = async (req, res) => {
  try {
    const sender = req.user.id;
    const { session_id, receiver, message } = req.body;
    if (!session_id || !receiver || !message) {
      return res.status(400).json({ success: false, message: 'Session id, receiver and message are required.' });
    }

    // Only accepted/scheduled/completed sessions can chat
    const [rows] = await db.query(
      `SELECT sr.status FROM sessions s JOIN swap_requests sr ON sr.id = s.request_id WHERE s.id = ?`,
      [session_id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Session not found.' });
    if (!['accepted', 'completed'].includes(rows[0].status)) {
      return res.status(403).json({ success: false, message: 'Chat is only available for accepted swaps.' });
    }

    const [result] = await db.query(
      'INSERT INTO messages (session_id, sender, receiver, message) VALUES (?, ?, ?, ?)',
      [session_id, sender, receiver, message]
    );

    return res.status(201).json({ success: true, messageId: result.insertId, timestamp: new Date() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not send message.' });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const [rows] = await db.query(
      `SELECT m.*, u.name AS sender_name, u.photo AS sender_photo
       FROM messages m JOIN users u ON u.id = m.sender
       WHERE m.session_id = ? ORDER BY m.timestamp ASC`,
      [sessionId]
    );
    return res.json({ success: true, messages: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load messages.' });
  }
};
