const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

exports.detectEmotion = async (text) => {
  const prompt = `Phân tích cảm xúc của đoạn văn sau (bằng tiếng Việt) và trả về một từ duy nhất trong các cảm xúc: "tích cực", "tiêu cực", "lo âu", "chán nản", "trung lập".\n\nVăn bản: "${text}"`;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0,
    });

    return response.choices[0].message.content.trim().toLowerCase();
  } catch (err) {
    console.error('Emotion AI error:', err.message);
    return 'không rõ';
  }
};
