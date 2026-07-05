const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/matchController');

router.get('/', auth, ctrl.getRecommendations);

module.exports = router;
