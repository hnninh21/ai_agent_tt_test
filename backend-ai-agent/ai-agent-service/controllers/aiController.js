const { askOpenAI } = require('../utils/openai');
const ChatHistory = require('../models/ChatHistory');
const { uploadFile, getFile } = require('../utils/fileStorage');
const { extractPDF, extractWord, extractText } = require('../utils/fileExtractor');

// Tóm tắt nội dung
exports.summarize = async (req, res) => {
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ error: 'Thiếu nội dung cần tóm tắt.' });
  }

  const prompt = `Tóm tắt ngắn gọn bài học sau bằng tiếng Việt:\n\n${content}`;
  try {
    const result = await askOpenAI(prompt);
    res.json({ summary: result });
  } catch (err) {
    console.error('[AI-SERVICE] ❌ summarize error:', err.message);
    res.status(500).json({ error: 'AI summarize failed', detail: err.message });
  }
};

// Gợi ý tài liệu học tập
exports.suggest = async (req, res) => {
  const { subject, goal } = req.body;
  if (!subject || !goal) {
    return res.status(400).json({ error: 'Thiếu môn học hoặc mục tiêu.' });
  }

  const prompt = `Gợi ý 3 tài liệu hoặc bài học về môn ${subject}, mục tiêu: ${goal}. Trình bày ngắn gọn bằng tiếng Việt.`;
  try {
    const result = await askOpenAI(prompt);
    res.json({ suggestions: result });
  } catch (err) {
    console.error('[AI-SERVICE] ❌ suggest error:', err.message);
    res.status(500).json({ error: 'AI suggest failed', detail: err.message });
  }
};

// Xử lý câu hỏi QA dựa trên ngữ cảnh
exports.agentQA = async (req, res) => {
  const { message, planContext } = req.body;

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
    : `Giả sử bạn là trợ lý học tập, trả lời câu hỏi sau bằng tiếng Việt:\n${message}`;

  try {
    const result = await askOpenAI(contextPrompt);
    res.json({ answer: result });
  } catch (err) {
    console.error('[AI-SERVICE] ❌ agentQA error:', err.message);
    res.status(500).json({ error: 'AI QA failed', detail: err.message });
  }
};

// Phân tích nội dung file
exports.analyzeFile = async (req, res) => {
  try {
    const { question } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Thiếu file.' });
    }
    if (!question) {
      return res.status(400).json({ error: 'Thiếu câu hỏi.' });
    }

    const { fileUrl, fileType } = await uploadFile(file);
    let fileContent;

    switch (fileType) {
      case 'pdf':
        fileContent = await extractPDF(file.buffer);
        break;
      case 'doc':
      case 'docx':
        fileContent = await extractWord(file.buffer);
        break;
      case 'txt':
        fileContent = await extractText(file.buffer);
        break;
      default:
        return res.status(400).json({ error: 'Loại file không được hỗ trợ.' });
    }

    const prompt = `
      Phân tích nội dung file sau và trả lời câu hỏi bằng tiếng Việt:
      Nội dung file: ${fileContent}
      Câu hỏi: ${question}
    `;

    const result = await askOpenAI(prompt);

    res.json({ answer: result, fileUrl, fileType });
  } catch (err) {
    console.error('[AI-SERVICE] ❌ analyzeFile error:', err.message);
    res.status(500).json({ error: 'Không thể phân tích file.', detail: err.message });
  }
};

// Chấm điểm bài tập tự luận
exports.scoreExercise = async (req, res) => {
  try {
    const { question, userAnswer } = req.body;

    if (!question || !userAnswer) {
      return res.status(400).json({ error: 'Thiếu đề bài hoặc câu trả lời.' });
    }

    const prompt = `
      Chấm điểm câu trả lời tự luận sau dựa trên đề bài:
      - Đề bài: ${question}
      - Câu trả lời: ${userAnswer}
      Trả về kết quả dưới dạng JSON:
      - "score": điểm số (0-10)
      - "feedback": phản hồi chi tiết (string)
      Chỉ trả về JSON object duy nhất.
    `;

    const result = await askOpenAI(prompt);

    let parsedResult;
    try {
      const match = result.match(/```json\s*([\s\S]*?)\s*```/i);
      if (!match || !match[1]) {
        return res.status(500).json({ error: 'Phản hồi từ AI không chứa JSON hợp lệ.' });
      }
      parsedResult = JSON.parse(match[1]);
    } catch (parseError) {
      console.error('[AI-SERVICE] ❌ JSON parse error:', parseError.message);
      res.status(500).json({ error: 'Lỗi khi parse JSON từ AI.', detail: parseError.message });
    }

    res.json({ score: parsedResult.score, feedback: parsedResult.feedback });
  } catch (err) {
    console.error('[AI-SERVICE] ❌ scoreExercise error:', err.message);
    res.status(500).json({ error: 'Không thể chấm điểm bài tập.', detail: err.message });
  }
};

// Xử lý câu hỏi AI trực tiếp
exports.ask = async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Thiếu prompt.' });
    }

    const result = await askOpenAI(prompt);
    res.json({ reply: result });
  } catch (err) {
    console.error('[AI-SERVICE] ❌ ask error:', err.message);
    res.status(500).json({ error: 'AI ask failed', detail: err.message });
  }
};