const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/sessionController');

router.post('/', auth, ctrl.createSession);
router.get('/', auth, ctrl.getMySessions);
router.put('/:id/complete', auth, ctrl.completeSession);
router.put('/:id/cancel', auth, ctrl.cancelSession);

module.exports = router;
