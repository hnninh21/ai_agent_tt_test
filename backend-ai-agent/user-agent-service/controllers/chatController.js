const ChatHistory = require('../models/ChatHistory');
const axios = require('axios');

exports.chat = async (req, res) => {
  try {
    const { message, planContext } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Không tìm thấy userId. Vui lòng đăng nhập.' });
    }

    if (!message) {
      return res.status(400).json({ error: 'Thiếu câu hỏi đầu vào.' });
    }

    const contextPrompt = planContext
      ? `
        Ngữ cảnh học tập:
        - Môn: ${planContext.subject}
        - Mục tiêu: ${planContext.goalDescription}
        - Gợi ý học liệu: ${planContext.suggestedResources || 'Không có'}
        Học sinh hỏi: ${message}
        Trả lời rõ ràng, dễ hiểu bằng tiếng Việt.
      `
      : `
        Giả sử bạn là trợ lý học tập, trả lời câu hỏi sau bằng tiếng Việt:
        ${message}
      `;

    // Ghi log prompt
    console.log('[USER-SERVICE] 📤 Sending prompt to DeepSeek:', contextPrompt);

    // Gọi DeepSeek API
    const aiResponse = await axios.post(
      'http://api-agent-gateway:8000/ai/ask',
      { prompt: contextPrompt },
      { headers: { Authorization: req.headers.authorization } }
    );

    const result = aiResponse.data?.reply || '';

    // Ghi log response
    console.log('[USER-SERVICE] 📥 DeepSeek response:', result);

    // Lưu lịch sử chat
    const chatHistory = await ChatHistory.findOneAndUpdate(
      { userId, subjectId: planContext?.subjectId || null },
      {
        $push: {
          messages: [
            { sender: 'user', text: message, timestamp: new Date() },
            { sender: 'ai', text: result, timestamp: new Date() },
          ],
        },
      },
      { new: true, upsert: true }
    );

    res.json({ answer: result, chatId: chatHistory._id });
  } catch (err) {
    console.error('[USER-SERVICE] ❌ chat error:', err.message);
    res.status(500).json({ error: 'Chat failed', detail: err.message });
  }
};

exports.getChatHistory = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Không tìm thấy userId. Vui lòng đăng nhập.' });
    }

    const chatHistory = await ChatHistory.findOne({ userId, subjectId });
    if (!chatHistory) {
      return res.status(404).json({ error: 'Không tìm thấy lịch sử chat.' });
    }

    res.json(chatHistory.messages);
  } catch (err) {
    console.error('[USER-SERVICE] ❌ getChatHistory error:', err.message);
    res.status(500).json({ error: 'Không thể lấy lịch sử chat.', detail: err.message });
  }
};

exports.summarizeChat = async (req, res) => {
  try {
    const { subjectId } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Không tìm thấy userId. Vui lòng đăng nhập.' });
    }

    const chatHistory = await ChatHistory.findOne({ userId, subjectId });
    if (!chatHistory || !chatHistory.messages.length) {
      return res.status(404).json({ error: 'Không tìm thấy lịch sử chat.' });
    }

    const recentMessages = chatHistory.messages.slice(-5);
    const messagesText = recentMessages
      .map(msg => `${msg.sender === 'user' ? 'Học sinh' : 'AI'}: ${msg.text}`)
      .join('\n');

    const prompt = `
      Tóm tắt 5 tin nhắn gần nhất sau thành 1 câu bằng tiếng Việt:
      ${messagesText}
    `;

    // Ghi log prompt
    console.log('[USER-SERVICE] 📤 Sending prompt to DeepSeek:', prompt);

    const aiResponse = await axios.post(
      'http://api-agent-gateway:8000/ai/ask',
      { prompt },
      { headers: { Authorization: req.headers.authorization } }
    );

    const result = aiResponse.data?.reply || '';

    // Ghi log response
    console.log('[USER-SERVICE] 📥 DeepSeek response:', result);

    // Lưu tóm tắt
    await ChatHistory.findOneAndUpdate(
      { userId, subjectId },
      { summary: result },
      { new: true }
    );

    res.json({ summary: result });
  } catch (err) {
    console.error('[USER-SERVICE] ❌ summarizeChat error:', err.message);
    res.status(500).json({ error: 'Không thể tóm tắt chat.', detail: err.message });
  }
};