const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/swapController');

router.post('/', auth, ctrl.createRequest);
router.get('/', auth, ctrl.getMyRequests);
router.put('/:id', auth, ctrl.updateRequestStatus);

module.exports = router;
