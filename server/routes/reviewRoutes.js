const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/reviewController');

router.post('/', auth, ctrl.createReview);
router.get('/:userId', ctrl.getReviewsForUser);

module.exports = router;
