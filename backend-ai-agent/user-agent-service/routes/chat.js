const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { chat, getChatHistory, summarizeChat } = require('../controllers/chatController');

router.post('/', auth, chat);
router.get('/history/:subjectId', auth, getChatHistory);
router.post('/summarize', auth, summarizeChat);

module.exports = router;