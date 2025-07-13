const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { analyzeEmotion } = require('../controllers/emotionController');

router.post('/analyze', auth, analyzeEmotion);

module.exports = router;
