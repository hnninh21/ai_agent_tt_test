const { detectEmotion } = require('../utils/emotionAI');

exports.analyzeEmotion = async (req, res) => {
  const { text } = req.body;
  try {
    const result = await detectEmotion(text);
    res.json({ emotion: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
