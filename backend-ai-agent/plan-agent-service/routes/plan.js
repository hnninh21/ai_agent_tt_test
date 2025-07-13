const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { generatePlan, getPlan } = require('../controllers/planController');

router.post('/generate', auth, generatePlan);
router.get('/', auth, getPlan);

module.exports = router;
