const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const upload = require('../middleware/fileUpload');
const {
  generateExercise,
  getExercises,
  submitExercise,
} = require('../controllers/exerciseController');

router.post('/generate', auth, generateExercise);
router.get('/:subjectId/:chapterId', auth, getExercises);
router.post('/submit', auth, upload.single('file'), submitExercise);

module.exports = router;