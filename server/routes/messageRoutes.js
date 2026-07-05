const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/messageController');

router.post('/', auth, ctrl.sendMessage);
router.get('/:sessionId', auth, ctrl.getMessages);

module.exports = router;
