const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const {
  createSchedule,
  getSchedules,
  getSubjectsFromSchedule
} = require('../controllers/scheduleController');

router.post('/', auth, createSchedule);
router.get('/', auth, getSchedules);
router.get('/subjects', auth, getSubjectsFromSchedule); // 👈 API mới

module.exports = router;
