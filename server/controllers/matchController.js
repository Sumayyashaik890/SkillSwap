const { findMatchesForUser } = require('../services/matchingService');

exports.getRecommendations = async (req, res) => {
  try {
    const matches = await findMatchesForUser(req.user.id);
    return res.json({ success: true, count: matches.length, matches });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Could not compute recommendations.' });
  }
};
