const mongoose = require('mongoose');
const Exercise = require('../models/Exercise');
const Submission = require('../models/Submission');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const { uploadFile, getFile } = require('../utils/fileStorage');
const { extractPDF, extractWord, extractText } = require('../utils/fileExtractor');

// Tạo bài tập bằng DeepSeek API
exports.generateExercise = async (req, res) => {
  try {
    const { subjectId, chapterId, type } = req.body;
    const userId = req.user?.userId;

    // Kiểm tra đầu vào
    if (!subjectId || !type) {
      return res.status(400).json({ error: 'Thiếu subjectId hoặc type.' });
    }

    if (!['multiple-choice', 'essay'].includes(type)) {
      return res.status(400).json({ error: 'Type phải là "multiple-choice" hoặc "essay".' });
    }

    // Gọi API subject-agent-service để lấy danh sách môn học và chương
    const subjectResponse = await axios.get(
      'http://api-agent-gateway:8000/subjects/list',
      { headers: { Authorization: req.headers.authorization } }
    );

    const subject = subjectResponse.data.find(s => s._id === subjectId && s.userId === userId);
    if (!subject) {
      return res.status(404).json({ error: 'Không tìm thấy môn học hoặc bạn không có quyền truy cập.' });
    }

    let chapterName = 'Không xác định';
    let chapterResources = [];
    if (chapterId) {
      const chapter = subject.chapters.find(c => c._id.toString() === chapterId && c.subjectId.toString() === subjectId);
      if (!chapter) {
        return res.status(404).json({ error: 'Không tìm thấy chương.' });
      }
      chapterName = chapter.name;
      chapterResources = chapter.resources || [];
    }

    // Tạo thư mục logs nếu chưa tồn tại
    const logDir = './logs';
    try {
      await fs.mkdir(logDir, { recursive: true });
    } catch (err) {
      console.error('[EXERCISE-SERVICE] Lỗi khi tạo thư mục logs:', err.message);
    }

    // Trích xuất nội dung từ Subject.resources
    let subjectResourcesContent = '';
    let totalContentLength = 0;
    if (subject.resources && subject.resources.length > 0) {
      for (const resource of subject.resources) {
        try {
          const fileResponse = await axios.get(
            `http://api-agent-gateway:8000/subjects/files/${resource.fileUrl}`,
            { headers: { Authorization: req.headers.authorization } }
          );
          const content = fileResponse.data.content;
          try {
            await fs.appendFile(
              path.join(logDir, 'file_content.log'),
              `[${new Date().toISOString()}] Subject File: ${resource.fileName}\n${content}\n\n`
            );
          } catch (logErr) {
            console.error(`[EXERCISE-SERVICE] Lỗi khi ghi log file ${resource.fileName}:`, logErr.message);
          }
          subjectResourcesContent += `Tài liệu môn học "${resource.fileName}": ${content}\n`;
          totalContentLength += content.length;
        } catch (err) {
          console.error(`[EXERCISE-SERVICE] Lỗi khi lấy nội dung file ${resource.fileName}:`, err.message);
        }
      }
    }

    // Trích xuất nội dung từ Chapter.resources
    let chapterResourcesContent = '';
    if (chapterResources.length > 0) {
      for (const resource of chapterResources) {
        try {
          const fileResponse = await axios.get(
            `http://api-agent-gateway:8000/subjects/files/${resource.fileUrl}`,
            { headers: { Authorization: req.headers.authorization } }
          );
          const content = fileResponse.data.content;
          try {
            await fs.appendFile(
              path.join(logDir, 'file_content.log'),
              `[${new Date().toISOString()}] Chapter File: ${resource.fileName}\n${content}\n\n`
            );
          } catch (logErr) {
            console.error(`[EXERCISE-SERVICE] Lỗi khi ghi log file ${resource.fileName}:`, logErr.message);
          }
          chapterResourcesContent += `Chương "${chapterName}", tài liệu "${resource.fileName}": ${content}\n`;
          totalContentLength += content.length;
        } catch (err) {
          console.error(`[EXERCISE-SERVICE] Lỗi khi lấy nội dung file ${resource.fileName}:`, err.message);
        }
      }
    }

    // Kiểm tra giới hạn tổng nội dung (260.000 ký tự)
    const MAX_CONTENT_LENGTH = 260000;
    if (totalContentLength > MAX_CONTENT_LENGTH) {
      const excessLength = totalContentLength - MAX_CONTENT_LENGTH;
      const suggestion = subject.chapters.length >= 2 
        ? 'Vui lòng tải lại file có nội dung ngắn hơn hoặc chọn ít chương hơn.'
        : 'Vui lòng tải lại file có nội dung ngắn hơn.';
      return res.status(400).json({
        error: `Vượt quá độ dài file cho phép. Tổng nội dung vượt ${excessLength} ký tự so với giới hạn ${MAX_CONTENT_LENGTH} ký tự. ${suggestion}`,
      });
    }

    // Tạo prompt cho DeepSeek
    const prompt = `
      Bạn là trợ lý học tập. Tạo 5 câu hỏi ${type === 'multiple-choice' ? 'trắc nghiệm (4 đáp án, chỉ 1 đúng)' : 'tự luận'} 
      cho môn "${subject.name}", chương "${chapterName}". 
      Nội dung tài liệu môn học: ${subjectResourcesContent || 'Không có tài liệu.'}
      Nội dung tài liệu chương: ${chapterResourcesContent || 'Không có tài liệu.'}
      Trả về kết quả dưới dạng JSON array thuần, mỗi phần tử gồm:
      - "question": câu hỏi (string)
      - "options": mảng 4 phương án (array of strings, chỉ áp dụng cho trắc nghiệm)
      - "correctAnswer": đáp án đúng (string, chỉ áp dụng cho trắc nghiệm, để trống nếu tự luận)
      - "type": loại câu hỏi ("multiple-choice" hoặc "essay")
      Chỉ trả về JSON array duy nhất.
    `;

    console.log('[EXERCISE-SERVICE] 📤 Sending prompt to DeepSeek:', prompt);

    // Ghi log prompt đầy đủ vào file
    try {
      await fs.appendFile(
        path.join(logDir, 'prompt.log'),
        `[${new Date().toISOString()}] Prompt:\n${prompt}\n\n`
      );
    } catch (logErr) {
      console.error('[EXERCISE-SERVICE] Lỗi khi ghi log prompt:', logErr.message);
    }

    // Gọi API DeepSeek
    const aiResponse = await axios.post(
      'http://api-agent-gateway:8000/ai/ask',
      { prompt },
      { headers: { Authorization: req.headers.authorization } }
    );

    // Xử lý phản hồi từ AI
    let exercises;
    try {
      const reply = aiResponse.data?.reply || '';
      const match = reply.match(/```json\s*([\s\S]*?)\s*```/i);
      if (!match || !match[1]) {
        return res.status(500).json({ error: 'Phản hồi từ AI không chứa JSON hợp lệ.' });
      }
      exercises = JSON.parse(match[1]);

      // Kiểm tra định dạng exercises
      if (!Array.isArray(exercises) || exercises.length === 0) {
        return res.status(500).json({ error: 'Dữ liệu bài tập từ AI không hợp lệ.' });
      }
      if (type === 'multiple-choice' && exercises.some(ex => !ex.options || ex.options.length !== 4)) {
        return res.status(500).json({ error: 'Một số câu hỏi trắc nghiệm không có đủ 4 phương án.' });
      }
    } catch (parseError) {
      console.error('[EXERCISE-SERVICE] ❌ JSON parse error:', parseError.message);
      return res.status(500).json({ error: 'Lỗi khi parse JSON từ AI.', detail: parseError.message });
    }

    // Tạo và lưu bài tập
    const exerciseDocs = exercises.map(ex => ({
      subjectId,
      chapterId: chapterId || null,
      question: ex.question || '',
      options: ex.options || [],
      correctAnswer: ex.correctAnswer || '',
      type,
      createdAt: new Date(),
    }));

    // Kiểm tra dữ liệu trước khi lưu
    if (exerciseDocs.some(doc => !doc.question || (type === 'multiple-choice' && doc.options.length !== 4))) {
      return res.status(500).json({ error: 'Một số bài tập không có câu hỏi hoặc phương án hợp lệ.' });
    }

    const savedExercises = await Exercise.insertMany(exerciseDocs);
    res.status(201).json({ message: 'Tạo bài tập thành công.', exercises: savedExercises });
  } catch (err) {
    console.error('[EXERCISE-SERVICE] ❌ Lỗi khi tạo bài tập:', err.message);
    res.status(500).json({ error: 'Không thể tạo bài tập.', detail: err.message });
  }
};

// Lấy danh sách bài tập theo subjectId và chapterId
exports.getExercises = async (req, res) => {
  try {
    const { subjectId, chapterId } = req.params;
    const userId = req.user?.userId;

    // Gọi API subject-agent-service để kiểm tra môn học
    const subjectResponse = await axios.get(
      'http://api-agent-gateway:8000/subjects/list',
      { headers: { Authorization: req.headers.authorization } }
    );

    const subject = subjectResponse.data.find(s => s._id === subjectId && s.userId === userId);
    if (!subject) {
      return res.status(404).json({ error: 'Không tìm thấy môn học hoặc bạn không có quyền truy cập.' });
    }

    // Kiểm tra chương nếu có
    if (chapterId) {
      const chapter = subject.chapters.find(c => c._id.toString() === chapterId && c.subjectId.toString() === subjectId);
      if (!chapter) {
        return res.status(404).json({ error: 'Không tìm thấy chương.' });
      }
    }

    // Xây dựng query
    const query = { subjectId };
    if (chapterId) {
      query.chapterId = chapterId;
    }

    const exercises = await Exercise.find(query).lean();
    res.json(exercises);
  } catch (err) {
    console.error('[EXERCISE-SERVICE] ❌ Lỗi khi lấy danh sách bài tập:', err.message);
    res.status(500).json({ error: 'Không thể lấy danh sách bài tập.', detail: err.message });
  }
};

// Nộp bài và chấm điểm bằng AI
exports.submitExercise = async (req, res) => {
  try {
    const { subjectId, chapterId, answers } = req.body || {};
    const userId = req.user?.userId;

    // Tạo thư mục logs nếu chưa tồn tại
    const logDir = './logs';
    try {
      await fs.mkdir(logDir, { recursive: true });
    } catch (err) {
      console.error('[EXERCISE-SERVICE] Lỗi khi tạo thư mục logs:', err.message);
    }

    // Kiểm tra đầu vào
    if (!subjectId) {
      return res.status(400).json({ error: 'Thiếu subjectId.' });
    }

    // Gọi API subject-agent-service để kiểm tra môn học
    const subjectResponse = await axios.get(
      'http://api-agent-gateway:8000/subjects/list',
      { headers: { Authorization: req.headers.authorization } }
    );

    const subject = subjectResponse.data.find(s => s._id === subjectId && s.userId === userId);
    if (!subject) {
      return res.status(404).json({ error: 'Không tìm thấy môn học hoặc bạn không có quyền truy cập.' });
    }

    // Kiểm tra chương nếu có
    if (chapterId) {
      const chapter = subject.chapters.find(c => c._id.toString() === chapterId && c.subjectId.toString() === subjectId);
      if (!chapter) {
        return res.status(404).json({ error: 'Không tìm thấy chương.' });
      }
    }

    // Tìm bài tập theo subjectId và chapterId (nếu có)
    const query = { subjectId };
    if (chapterId) {
      query.chapterId = chapterId;
    }
    const exercises = await Exercise.find(query).lean();
    if (exercises.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy bài tập nào cho môn học hoặc chương này.' });
    }

    // Xử lý file upload nếu có
    let fileUrl = null;
    let fileType = null;
    let extractedAnswers = [];
    if (req.file) {
      try {
        const { fileUrl: uploadedFileUrl, fileType: uploadedFileType } = await uploadFile(req.file);
        fileUrl = uploadedFileUrl;
        fileType = uploadedFileType;

        let extractedContent;
        switch (fileType) {
          case 'pdf':
            extractedContent = await extractPDF(req.file.buffer);
            break;
          case 'doc':
          case 'docx':
            extractedContent = await extractWord(req.file.buffer);
            break;
          case 'txt':
            extractedContent = await extractText(req.file.buffer);
            break;
          default:
            return res.status(400).json({ error: 'Loại file không được hỗ trợ.' });
        }

        if (!extractedContent) {
          return res.status(400).json({ error: 'Không thể trích xuất nội dung từ file.' });
        }

        // Phân tách nội dung file thành các đáp án
        const answerLines = extractedContent.split('\n').filter(line => line.trim().startsWith('Câu '));
        extractedAnswers = answerLines.map((line, index) => {
          const match = line.match(/Câu (\d+): (.+)/);
          if (match) {
            const questionNumber = parseInt(match[1]) - 1; // Giảm 1 vì mảng bắt đầu từ 0
            if (questionNumber >= 0 && questionNumber < exercises.length) {
              return { exerciseId: exercises[questionNumber]._id.toString(), answer: match[2].trim() };
            }
          }
          return null;
        }).filter(item => item !== null);

        if (extractedAnswers.length === 0) {
          return res.status(400).json({ error: 'File không chứa đáp án hợp lệ theo định dạng "Câu <số>: <đáp án>".' });
        }
      } catch (fileError) {
        console.error('[EXERCISE-SERVICE] ❌ Lỗi khi xử lý file:', fileError.message);
        return res.status(500).json({ error: 'Lỗi khi xử lý file.', detail: fileError.message });
      }
    } else if (!answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: 'Thiếu answers hoặc file không chứa đáp án hợp lệ.' });
    }

    // Kết hợp đáp án từ answers (nếu có) và extractedAnswers (từ file)
    const finalAnswers = req.file ? extractedAnswers : answers;

    // Kiểm tra tính hợp lệ của đáp án
    if (finalAnswers.length > exercises.length) {
      return res.status(400).json({ error: 'Số lượng đáp án vượt quá số câu hỏi.' });
    }

    // Tạo prompt cho tất cả câu hỏi và đáp án
    const questionsAndAnswers = exercises.map((ex, index) => ({
      question: ex.question,
      options: ex.type === 'multiple-choice' ? ex.options : [],
      correctAnswer: ex.type === 'multiple-choice' ? ex.correctAnswer : '',
      userAnswer: finalAnswers[index]?.answer || '',
    }));

    const prompt = `
      Bạn là trợ lý học tập. Chấm điểm một bộ câu hỏi dựa trên các thông tin sau:
      ${questionsAndAnswers.map((qa, idx) => `
        Câu ${idx + 1}:
        - Câu hỏi: ${qa.question}
        ${qa.options.length > 0 ? `- Các phương án: ${qa.options.join(', ')}` : ''}
        ${qa.options.length > 0 ? `- Đáp án đúng: ${qa.correctAnswer}` : ''}
        - Đáp án của người dùng: ${qa.userAnswer}
      `).join('\n')}
      Trả về kết quả dưới dạng JSON:
      - "totalScore": tổng số câu trả lời đúng (số nguyên)
      - "feedbacks": mảng các feedback chi tiết cho từng câu hỏi (mảng string)
      Chỉ trả về JSON object duy nhất.
    `;

    console.log('[EXERCISE-SERVICE] 📤 Sending prompt to DeepSeek:', prompt);

    // Ghi log prompt đầy đủ vào file
    try {
      await fs.appendFile(
        path.join(logDir, 'prompt.log'),
        `[${new Date().toISOString()}] Prompt:\n${prompt}\n\n`
      );
    } catch (logErr) {
      console.error('[EXERCISE-SERVICE] Lỗi khi ghi log prompt:', logErr.message);
    }

    // Gọi API DeepSeek
    const aiResponse = await axios.post(
      'http://api-agent-gateway:8000/ai/ask',
      { prompt },
      { headers: { Authorization: req.headers.authorization } }
    );

    // Xử lý phản hồi từ AI
    let result;
    try {
      const reply = aiResponse.data?.reply || '';
      const match = reply.match(/```json\s*([\s\S]*?)\s*```/i);
      if (!match || !match[1]) {
        return res.status(500).json({ error: 'Phản hồi từ AI không chứa JSON hợp lệ.' });
      }
      result = JSON.parse(match[1]);

      // Kiểm tra định dạng result
      if (!result.totalScore || !Array.isArray(result.feedbacks) || result.feedbacks.length !== exercises.length) {
        return res.status(500).json({ error: 'Dữ liệu chấm điểm từ AI không hợp lệ.' });
      }
    } catch (parseError) {
      console.error('[EXERCISE-SERVICE] ❌ JSON parse error:', parseError.message);
      return res.status(500).json({ error: 'Lỗi khi parse JSON từ AI.', detail: parseError.message });
    }

    const submissions = [];
    for (let i = 0; i < exercises.length; i++) {
      const exercise = exercises[i];
      const ans = finalAnswers[i] || { exerciseId: exercise._id.toString(), answer: '' };

      const submission = await Submission.create({
        userId,
        exerciseId: ans.exerciseId,
        answer: ans.answer,
        fileUrl: req.file ? fileUrl : null,
        fileType: req.file ? fileType : null,
        feedback: result.feedbacks[i] || 'Không có phản hồi.',
        submittedAt: new Date(),
      });

      submissions.push(submission);
    }

    res.status(201).json({
      message: 'Nộp bài thành công.',
      score: `${result.totalScore}/${exercises.length}`,
      submissions
    });
  } catch (err) {
    console.error('[EXERCISE-SERVICE] ❌ Lỗi khi nộp bài:', err.message);
    res.status(500).json({ error: 'Không thể nộp bài.', detail: err.message });
  }
};