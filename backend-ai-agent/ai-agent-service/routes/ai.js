const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const upload = require('../middleware/fileUpload');
const { summarize, suggest, agentQA, analyzeFile, scoreExercise, ask } = require('../controllers/aiController');

router.post('/summarize', auth, summarize);
router.post('/suggest', auth, suggest);
router.post('/qa', auth, agentQA);
router.post('/analyze-file', auth, upload.single('file'), analyzeFile);
router.post('/score', auth, scoreExercise);
router.post('/ask', auth, ask);

module.exports = router;