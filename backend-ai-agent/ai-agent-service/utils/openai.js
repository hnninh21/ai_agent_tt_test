console.log("✅ Server đang dùng AI từ DeepSeek");

const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,        // API Key từ DeepSeek
  baseURL: 'https://api.deepseek.com'          // Endpoint riêng của DeepSeek
});

exports.askOpenAI = async (prompt) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'deepseek-chat', // hoặc 'deepseek-coder', 'deepseek-reasoner' nếu bạn cần
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    return response.choices[0].message.content.trim();
  } catch (err) {
    console.error('🔥 Lỗi DeepSeek chi tiết:');
    if (err.response) {
      console.error('Status:', err.response.status);
      console.error('Data:', err.response.data);
    } else {
      console.error(err);
    }
    throw new Error('AI service failed');
  }
};
