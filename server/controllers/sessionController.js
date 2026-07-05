const db = require('../config/db');
const { addXp, XP_RULES } = require('../services/xpService');

exports.createSession = async (req, res) => {
  try {
    const { request_id, date, time, duration, mode, meeting_link } = req.body;
    if (!request_id || !date || !time) {
      return res.status(400).json({ success: false, message: 'Request id, date and time are required.' });
    }

    const [reqRows] = await db.query('SELECT * FROM swap_requests WHERE id = ?', [request_id]);
    if (reqRows.length === 0) return res.status(404).json({ success: false, message: 'Swap request not found.' });
    const swapRequest = reqRows[0];
    if (swapRequest.status !== 'accepted') {
      return res.status(400).json({ success: false, message: 'Request must be accepted before scheduling.' });
    }

    const [result] = await db.query(
      `INSERT INTO sessions (request_id, date, time, duration, mode, meeting_link, status)
       VALUES (?, ?, ?, ?, ?, ?, 'scheduled')`,
      [request_id, date, time, duration || 60, mode || 'online', meeting_link || null]
    );

    for (const uid of [swapRequest.sender, swapRequest.receiver]) {
      await db.query(
        `INSERT INTO notifications (user_id, title, message) VALUES (?, 'Session Scheduled', ?)`,
        [uid, `Your session is scheduled for ${date} at ${time}.`]
      );
    }

    return res.status(201).json({ success: true, message: 'Session scheduled.', sessionId: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not schedule session.' });
  }
};

exports.getMySessions = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(
      `SELECT s.*, sr.sender, sr.receiver, sr.teach_skill, sr.learn_skill,
        su.name AS sender_name, ru.name AS receiver_name,
        ts.skill_name AS teach_skill_name, ls.skill_name AS learn_skill_name
       FROM sessions s
       JOIN swap_requests sr ON sr.id = s.request_id
       JOIN users su ON su.id = sr.sender
       JOIN users ru ON ru.id = sr.receiver
       JOIN skills ts ON ts.id = sr.teach_skill
       JOIN skills ls ON ls.id = sr.learn_skill
       WHERE sr.sender = ? OR sr.receiver = ?
       ORDER BY s.date DESC, s.time DESC`,
      [userId, userId]
    );
    return res.json({ success: true, sessions: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load sessions.' });
  }
};

exports.completeSession = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      `SELECT s.*, sr.sender, sr.receiver FROM sessions s
       JOIN swap_requests sr ON sr.id = s.request_id WHERE s.id = ?`, [id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Session not found.' });
    const session = rows[0];

    if (session.status === 'completed') {
      return res.json({ success: true, message: 'Session already marked as completed.' });
    }

    await db.query('UPDATE sessions SET status = ? WHERE id = ?', ['completed', id]);
    await db.query('UPDATE swap_requests SET status = ? WHERE id = ?', ['completed', session.request_id]);

    // XP: sender considered teaching (they offered teach_skill), receiver considered learning in this leg
    await addXp(session.sender, XP_RULES.TEACHING);
    await addXp(session.receiver, XP_RULES.LEARNING);

    for (const uid of [session.sender, session.receiver]) {
      await db.query(
        `INSERT INTO notifications (user_id, title, message) VALUES (?, 'Review Pending', 'Please rate your swap partner.')`,
        [uid]
      );
    }

    return res.json({ success: true, message: 'Session marked as completed. XP awarded.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not complete session.' });
  }
};

exports.cancelSession = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE sessions SET status = ? WHERE id = ?', ['cancelled', id]);
    return res.json({ success: true, message: 'Session cancelled.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not cancel session.' });
  }
};
