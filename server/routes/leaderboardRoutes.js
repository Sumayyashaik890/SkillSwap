const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/achievementController');

router.get('/mine', auth, ctrl.getMyAchievements);
router.get('/', ctrl.getLeaderboard);

module.exports = router;
