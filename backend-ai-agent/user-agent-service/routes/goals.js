const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const {
  createGoal,
  getGoals,
  getSubjectsFromSchedule
} = require('../controllers/goalController');

// POST /goals
router.post('/', auth, createGoal);

// GET /goals
router.get('/', auth, getGoals);

// GET /goals/subjects
router.get('/subjects', auth, getSubjectsFromSchedule);

module.exports = router;
