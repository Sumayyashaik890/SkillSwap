const db = require('../config/db');

/**
 * Scoring weights (must total 100)
 */
const WEIGHTS = {
  SKILL_MATCH: 40,
  EXPERIENCE: 20,
  AVAILABILITY: 15,
  LOCATION: 10,
  RATING: 15
};

const EXP_ORDER = ['beginner', 'intermediate', 'advanced', 'expert'];

function experienceScore(a, b) {
  const diff = Math.abs(EXP_ORDER.indexOf(a) - EXP_ORDER.indexOf(b));
  if (diff === 0) return WEIGHTS.EXPERIENCE;
  if (diff === 1) return WEIGHTS.EXPERIENCE * 0.6;
  return WEIGHTS.EXPERIENCE * 0.25;
}

function availabilityScore(a, b) {
  if (!a || !b) return WEIGHTS.AVAILABILITY * 0.4;
  const setA = new Set(a.toLowerCase().split(',').map((s) => s.trim()));
  const setB = b.toLowerCase().split(',').map((s) => s.trim());
  const overlap = setB.filter((s) => setA.has(s)).length;
  if (overlap === 0) return WEIGHTS.AVAILABILITY * 0.3;
  return WEIGHTS.AVAILABILITY;
}

function locationScore(a, b) {
  if (!a || !b) return WEIGHTS.LOCATION * 0.5;
  return a.toLowerCase().trim() === b.toLowerCase().trim() ? WEIGHTS.LOCATION : WEIGHTS.LOCATION * 0.4;
}

function ratingScore(avgRating) {
  if (!avgRating) return WEIGHTS.RATING * 0.6;
  return (avgRating / 5) * WEIGHTS.RATING;
}

/**
 * Find candidates who TEACH what I want to LEARN,
 * and who WANT TO LEARN something I TEACH, then score each.
 */
async function findMatchesForUser(userId) {
  const [me] = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
  if (me.length === 0) return [];
  const myUser = me[0];

  const [myProfileRows] = await db.query('SELECT * FROM user_profiles WHERE user_id = ?', [userId]);
  const myProfile = myProfileRows[0] || {};

  const [myTeach] = await db.query(
    `SELECT skill_id FROM user_skills WHERE user_id = ? AND skill_type = 'teach'`, [userId]
  );
  const [myLearn] = await db.query(
    `SELECT skill_id FROM user_skills WHERE user_id = ? AND skill_type = 'learn'`, [userId]
  );
  const myTeachIds = myTeach.map((r) => r.skill_id);
  const myLearnIds = myLearn.map((r) => r.skill_id);

  if (myTeachIds.length === 0 || myLearnIds.length === 0) return [];

  // Candidates: people who teach something I want to learn
  const [candidates] = await db.query(
    `SELECT DISTINCT us.user_id FROM user_skills us
     WHERE us.skill_type = 'teach' AND us.skill_id IN (?) AND us.user_id != ?`,
    [myLearnIds, userId]
  );

  const results = [];

  for (const cand of candidates) {
    const candidateId = cand.user_id;

    const [candTeach] = await db.query(
      `SELECT skill_id FROM user_skills WHERE user_id = ? AND skill_type = 'teach'`, [candidateId]
    );
    const [candLearn] = await db.query(
      `SELECT skill_id FROM user_skills WHERE user_id = ? AND skill_type = 'learn'`, [candidateId]
    );
    const candTeachIds = candTeach.map((r) => r.skill_id);
    const candLearnIds = candLearn.map((r) => r.skill_id);

    // Skills candidate teaches that I want to learn
    const teachOverlap = candTeachIds.filter((id) => myLearnIds.includes(id));
    // Skills I teach that candidate wants to learn
    const learnOverlap = myTeachIds.filter((id) => candLearnIds.includes(id));

    if (teachOverlap.length === 0) continue;

    const mutual = learnOverlap.length > 0;
    const skillScore = mutual
      ? WEIGHTS.SKILL_MATCH
      : WEIGHTS.SKILL_MATCH * (teachOverlap.length / Math.max(myLearnIds.length, 1)) * 0.7;

    const [candUserRows] = await db.query('SELECT * FROM users WHERE id = ?', [candidateId]);
    const candUser = candUserRows[0];
    const [candProfileRows] = await db.query('SELECT * FROM user_profiles WHERE user_id = ?', [candidateId]);
    const candProfile = candProfileRows[0] || {};

    const [[ratingRow]] = await db.query(
      'SELECT AVG(rating) AS avg_rating FROM reviews WHERE receiver = ?', [candidateId]
    );

    const score =
      skillScore +
      experienceScore(myUser.experience_level, candUser.experience_level) +
      availabilityScore(myProfile.availability, candProfile.availability) +
      locationScore(myUser.location, candUser.location) +
      ratingScore(ratingRow ? ratingRow.avg_rating : null);

    const [teachSkillNames] = await db.query(
      'SELECT skill_name FROM skills WHERE id IN (?)', [teachOverlap.length ? teachOverlap : [0]]
    );
    const [learnSkillNames] = await db.query(
      'SELECT skill_name FROM skills WHERE id IN (?)', [learnOverlap.length ? learnOverlap : [0]]
    );

    results.push({
      user: {
        id: candUser.id,
        name: candUser.name,
        photo: candUser.photo,
        bio: candUser.bio,
        location: candUser.location,
        experience_level: candUser.experience_level
      },
      score: Math.round(score * 100) / 100,
      mutual,
      theyTeach: teachSkillNames.map((s) => s.skill_name),
      theyLearnFromYou: learnSkillNames.map((s) => s.skill_name),
      avgRating: ratingRow && ratingRow.avg_rating ? Number(ratingRow.avg_rating).toFixed(2) : null
    });
  }

  results.sort((a, b) => b.score - a.score);
  return results;
}

module.exports = { findMatchesForUser, WEIGHTS };
