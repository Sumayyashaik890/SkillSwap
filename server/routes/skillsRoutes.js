const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const ctrl = require('../controllers/skillsController');

router.get('/', ctrl.getAllSkills);
router.get('/mine', auth, ctrl.getMySkills);
router.get('/user/:userId', ctrl.getMySkills);
router.post('/', auth, ctrl.addSkill);
router.delete('/:id', auth, ctrl.deleteSkill);

module.exports = router;
