const db = require('../config/db');

exports.createRequest = async (req, res) => {
  try {
    const sender = req.user.id;
    const { receiver, teach_skill, learn_skill, message } = req.body;
    if (!receiver || !teach_skill || !learn_skill) {
      return res.status(400).json({ success: false, message: 'Receiver, teach skill and learn skill are required.' });
    }

    const [result] = await db.query(
      `INSERT INTO swap_requests (sender, receiver, teach_skill, learn_skill, message, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [sender, receiver, teach_skill, learn_skill, message || '']
    );

    await db.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, 'New Swap Request', ?)`,
      [receiver, `You have a new skill swap request. Check your dashboard to respond.`]
    );

    return res.status(201).json({ success: true, message: 'Swap request sent.', requestId: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not send swap request.' });
  }
};

exports.getMyRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(
      `SELECT sr.*, 
        su.name AS sender_name, su.photo AS sender_photo,
        ru.name AS receiver_name, ru.photo AS receiver_photo,
        ts.skill_name AS teach_skill_name, ls.skill_name AS learn_skill_name
       FROM swap_requests sr
       JOIN users su ON su.id = sr.sender
       JOIN users ru ON ru.id = sr.receiver
       JOIN skills ts ON ts.id = sr.teach_skill
       JOIN skills ls ON ls.id = sr.learn_skill
       WHERE sr.sender = ? OR sr.receiver = ?
       ORDER BY sr.created_at DESC`,
      [userId, userId]
    );
    return res.json({ success: true, requests: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load swap requests.' });
  }
};

exports.updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // accepted | rejected
    const userId = req.user.id;

    const [rows] = await db.query('SELECT * FROM swap_requests WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Request not found.' });
    const request = rows[0];
    if (request.receiver !== userId) {
      return res.status(403).json({ success: false, message: 'Only the receiver can respond to this request.' });
    }

    await db.query('UPDATE swap_requests SET status = ? WHERE id = ?', [status, id]);
    await db.query(
      `INSERT INTO notifications (user_id, title, message) VALUES (?, ?, ?)`,
      [request.sender, `Swap Request ${status === 'accepted' ? 'Accepted' : 'Rejected'}`,
        `Your swap request was ${status}.`]
    );

    return res.json({ success: true, message: `Request ${status}.` });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not update request.' });
  }
};
