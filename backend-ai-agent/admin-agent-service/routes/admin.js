const express = require('express');
const router = express.Router();
const { getUserStats, getSubjectStats, getProgressStats } = require('../controllers/adminController');

router.get('/stats/users', getUserStats);
router.get('/stats/subjects', getSubjectStats);
router.get('/stats/progress', getProgressStats);

module.exports = router;