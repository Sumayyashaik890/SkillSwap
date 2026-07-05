const db = require('../config/db');

exports.getAllSkills = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM skills ORDER BY category, skill_name');
    return res.json({ success: true, skills: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load skills.' });
  }
};

exports.getMySkills = async (req, res) => {
  try {
    const userId = req.params.userId || req.user.id;
    const [rows] = await db.query(
      `SELECT us.id, us.skill_type, us.proficiency, s.id AS skill_id, s.skill_name, s.category
       FROM user_skills us JOIN skills s ON s.id = us.skill_id
       WHERE us.user_id = ? ORDER BY us.skill_type, s.skill_name`,
      [userId]
    );
    const teach = rows.filter((r) => r.skill_type === 'teach');
    const learn = rows.filter((r) => r.skill_type === 'learn');
    return res.json({ success: true, teach, learn });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not load your skills.' });
  }
};

exports.addSkill = async (req, res) => {
  try {
    const userId = req.user.id;
    const { skill_name, category, skill_type, proficiency } = req.body;
    if (!skill_name || !skill_type) {
      return res.status(400).json({ success: false, message: 'Skill name and type are required.' });
    }

    let [skillRows] = await db.query('SELECT id FROM skills WHERE skill_name = ?', [skill_name]);
    let skillId;
    if (skillRows.length === 0) {
      const [result] = await db.query('INSERT INTO skills (skill_name, category) VALUES (?, ?)', [
        skill_name, category || 'General'
      ]);
      skillId = result.insertId;
    } else {
      skillId = skillRows[0].id;
    }

    await db.query(
      `INSERT INTO user_skills (user_id, skill_id, skill_type, proficiency) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE proficiency = ?`,
      [userId, skillId, skill_type, proficiency || 'beginner', proficiency || 'beginner']
    );

    return res.status(201).json({ success: true, message: 'Skill added successfully.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not add skill.' });
  }
};

exports.deleteSkill = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    await db.query('DELETE FROM user_skills WHERE id = ? AND user_id = ?', [id, userId]);
    return res.json({ success: true, message: 'Skill removed.' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not remove skill.' });
  }
};
