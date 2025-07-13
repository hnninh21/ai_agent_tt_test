const Progress = require('../models/Progress');
const ChatHistory = require('../models/ChatHistory');
const mongoose = require('mongoose');
const axios = require('axios');

// Lấy tiến độ học của một môn học
exports.getProgress = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const userId = req.user?.userId;

    console.log('[USER-SERVICE] 📥 getProgress:', { userId, subjectId });

    if (!userId) {
      return res.status(401).json({ error: 'Không tìm thấy userId. Vui lòng đăng nhập.' });
    }

    const progress = await Progress.findOne({ userId, subjectId });
    if (!progress) {
      return res.status(404).json({ error: 'Không tìm thấy tiến độ cho môn học này.' });
    }

    res.json(progress);
  } catch (err) {
    console.error('[USER-SERVICE] ❌ Lỗi khi lấy tiến độ:', err.message);
    res.status(500).json({ error: 'Không thể lấy tiến độ học.', detail: err.message });
  }
};

// Cập nhật tiến độ thủ công
exports.updateProgress = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { completionPercentage, knowledgeGaps } = req.body;
    const userId = req.user?.userId;

    console.log('[USER-SERVICE] 📥 updateProgress:', { userId, subjectId, completionPercentage, knowledgeGaps });

    if (!userId) {
      return res.status(401).json({ error: 'Không tìm thấy userId. Vui lòng đăng nhập.' });
    }

    if (completionPercentage === undefined || completionPercentage < 0 || completionPercentage > 100) {
      return res.status(400).json({ error: 'Phần trăm hoàn thành không hợp lệ.' });
    }

    const progress = await Progress.findOneAndUpdate(
      { userId, subjectId },
      { completionPercentage, knowledgeGaps: knowledgeGaps || [], updatedAt: new Date() },
      { new: true, upsert: true }
    );

    res.json({ message: 'Cập nhật tiến độ thành công.', progress });
  } catch (err) {
    console.error('[USER-SERVICE] ❌ Lỗi khi cập nhật tiến độ:', err.message);
    res.status(500).json({ error: 'Không thể cập nhật tiến độ.', detail: err.message });
  }
};

// Phân tích tiến độ từ lịch sử chat
exports.analyzeProgress = async (req, res) => {
  try {
    const { subjectId } = req.body;
    const userId = req.user?.userId;

    console.log('[USER-SERVICE] 📥 analyzeProgress:', { userId, subjectId });

    if (!userId) {
      return res.status(401).json({ error: 'Không tìm thấy userId. Vui lòng đăng nhập.' });
    }

    if (!subjectId) {
      return res.status(400).json({ error: 'Thiếu subjectId.' });
    }

    // Chuyển subjectId thành ObjectId
    let subjectObjectId;
    try {
      subjectObjectId = new mongoose.Types.ObjectId(subjectId);
    } catch (err) {
      console.error('[USER-SERVICE] ❌ Invalid subjectId format:', subjectId);
      return res.status(400).json({ error: 'subjectId không hợp lệ.', detail: err.message });
    }

    // Lấy lịch sử chat
    const chatHistory = await ChatHistory.findOne({ userId, subjectId: subjectObjectId });
    console.log('[USER-SERVICE] 📜 ChatHistory result:', chatHistory);

    if (!chatHistory || !chatHistory.messages || chatHistory.messages.length === 0) {
      console.log('[USER-SERVICE] ❌ Không tìm thấy lịch sử chat hoặc messages rỗng:', { userId, subjectId: subjectObjectId });
      return res.status(404).json({ error: 'Không tìm thấy lịch sử chat cho môn học này.' });
    }

    // Tạo prompt cho DeepSeek
    const messagesText = chatHistory.messages
      .map(msg => `${msg.sender === 'user' ? 'Học sinh' : 'AI'}: ${msg.text}`)
      .join('\n');
    const prompt = `
      Bạn là trợ lý học tập. Đánh giá tiến độ học của học sinh dựa trên lịch sử trò chuyện sau:
      - Môn học: [Môn học không xác định, chỉ dựa vào nội dung chat]
      - Lịch sử trò chuyện:\n${messagesText}\n
      Trả về kết quả dưới dạng JSON:
      - "completionPercentage": phần trăm hoàn thành (số từ 0-100)
      - "knowledgeGaps": mảng các lỗ hổng kiến thức (mảng string)
      Chỉ trả về JSON object duy nhất.
    `;

    // Ghi log prompt
    console.log('[USER-SERVICE] 📤 Sending prompt to DeepSeek:', prompt);

    // Gọi DeepSeek API
    const aiResponse = await axios.post(
      'http://api-agent-gateway:8000/ai/ask',
      { prompt },
      { headers: { Authorization: req.headers.authorization } }
    );

    let result;
    try {
      const reply = aiResponse.data?.reply || '';
      console.log('[USER-SERVICE] 📥 DeepSeek response:', reply);
      const match = reply.match(/```json\s*([\s\S]*?)\s*```/i);
      if (!match || !match[1]) {
        console.error('[USER-SERVICE] ❌ DeepSeek response does not contain valid JSON:', reply);
        return res.status(500).json({ error: 'Phản hồi từ AI không chứa JSON hợp lệ.', detail: reply });
      }
      result = JSON.parse(match[1]);

      // Kiểm tra completionPercentage
      if (result.completionPercentage === undefined || result.completionPercentage < 0 || result.completionPercentage > 100) {
        console.error('[USER-SERVICE] ❌ Invalid completionPercentage:', result);
        return res.status(400).json({ error: 'Phần trăm hoàn thành từ AI không hợp lệ.', detail: JSON.stringify(result) });
      }
    } catch (parseError) {
      console.error('[USER-SERVICE] ❌ JSON parse error:', parseError.message);
      return res.status(500).json({ error: 'Lỗi khi parse JSON từ AI.', detail: parseError.message });
    }

    // Cập nhật tiến độ
    const progress = await Progress.findOneAndUpdate(
      { userId, subjectId: subjectObjectId },
      {
        completionPercentage: result.completionPercentage,
        knowledgeGaps: result.knowledgeGaps || [],
        updatedAt: new Date(),
      },
      { new: true, upsert: true }
    );

    res.json({ message: 'Phân tích tiến độ thành công.', progress });
  } catch (err) {
    console.error('[USER-SERVICE] ❌ Lỗi khi phân tích tiến độ:', err.message);
    res.status(500).json({ error: 'Không thể phân tích tiến độ.', detail: err.message });
  }
};