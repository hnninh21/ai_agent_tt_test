const mongoose = require('mongoose');
const Subject = require('../models/Subject');
const Chapter = require('../models/Chapter');
const { uploadFile, getFile } = require('../utils/fileStorage');
const { extractPDF, extractWord, extractText } = require('../utils/fileExtractor');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

// Tạo môn học mới
exports.createSubject = async (req, res) => {
  try {
    const { name, startDate, endDate } = req.body;
    const userId = req.user.userId;

    if (!name) {
      return res.status(400).json({ error: 'Tên môn học là bắt buộc.' });
    }

    let resources = [];
    if (req.file) {
      const { fileUrl, fileType } = await uploadFile(req.file);
      resources.push({
        fileName: req.file.originalname,
        fileUrl,
        fileType,
      });
    }

    const subject = await Subject.create({
      userId,
      name,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      resources,
    });

    res.status(201).json({ message: 'Tạo môn học thành công.', subject });
  } catch (err) {
    console.error('❌ Lỗi khi tạo môn học:', err.message);
    res.status(500).json({ error: 'Không thể tạo môn học.' });
  }
};

// Lấy danh sách môn học
exports.getSubjects = async (req, res) => {
  try {
    const userId = req.user.userId;
    const subjects = await Subject.find({ userId }).populate('chapters');
    res.json(subjects);
  } catch (err) {
    console.error('❌ Lỗi khi lấy danh sách môn học:', err.message);
    res.status(500).json({ error: 'Không thể lấy danh sách môn học.' });
  }
};

// Cập nhật môn học
exports.updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, startDate, endDate, resources } = req.body;
    const userId = req.user.userId;

    let updateData = {
      name,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    };

    if (req.file) {
      const { fileUrl, fileType } = await uploadFile(req.file);
      updateData.resources = resources || [];
      updateData.resources.push({
        fileName: req.file.originalname,
        fileUrl,
        fileType,
      });
    } else if (resources) {
      updateData.resources = resources;
    }

    const subject = await Subject.findOneAndUpdate(
      { _id: id, userId },
      updateData,
      { new: true }
    );

    if (!subject) {
      return res.status(404).json({ error: 'Không tìm thấy môn học.' });
    }

    res.json({ message: 'Cập nhật môn học thành công.', subject });
  } catch (err) {
    console.error('❌ Lỗi khi cập nhật môn học:', err.message);
    res.status(500).json({ error: 'Không thể cập nhật môn học.' });
  }
};

// Xóa môn học
exports.deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const subject = await Subject.findOneAndDelete({ _id: id, userId });
    if (!subject) {
      return res.status(404).json({ error: 'Không tìm thấy môn học.' });
    }

    // Xóa các chương liên quan
    await Chapter.deleteMany({ subjectId: id });

    res.json({ message: 'Xóa môn học thành công.' });
  } catch (err) {
    console.error('❌ Lỗi khi xóa môn học:', err.message);
    res.status(500).json({ error: 'Không thể xóa môn học.' });
  }
};

// Thêm chương vào môn học
exports.addChapter = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const userId = req.user.userId;

    if (!name) {
      return res.status(400).json({ error: 'Tên chương là bắt buộc.' });
    }

    const subject = await Subject.findOne({ _id: id, userId });
    if (!subject) {
      return res.status(404).json({ error: 'Không tìm thấy môn học.' });
    }

    let resources = [];
    if (req.file) {
      const { fileUrl, fileType } = await uploadFile(req.file);
      resources.push({
        fileName: req.file.originalname,
        fileUrl,
        fileType,
      });
    }

    const chapter = await Chapter.create({
      subjectId: id,
      name,
      resources,
    });

    subject.chapters.push(chapter._id);
    await subject.save();

    res.status(201).json({ message: 'Thêm chương thành công.', chapter });
  } catch (err) {
    console.error('❌ Lỗi khi thêm chương:', err.message);
    res.status(500).json({ error: 'Không thể thêm chương.' });
  }
};

// Lấy nội dung file từ GridFS
exports.getFileContent = async (req, res) => {
  try {
    const { fileId } = req.params;
    const fileBuffer = await getFile(fileId);
    let content;
    const fileDoc = await mongoose.connection.db.collection('uploads.files').findOne({ _id: mongoose.Types.ObjectId(fileId) });
    if (!fileDoc) {
      return res.status(404).json({ error: 'Không tìm thấy file.' });
    }

    const fileType = fileDoc.contentType.includes('pdf') ? 'pdf' :
                     fileDoc.contentType.includes('msword') ? 'doc' :
                     fileDoc.contentType.includes('wordprocessingml') ? 'docx' :
                     fileDoc.contentType.includes('text/plain') ? 'txt' : null;

    if (!fileType) {
      return res.status(400).json({ error: 'Loại file không được hỗ trợ.' });
    }

    switch (fileType) {
      case 'pdf':
        content = await extractPDF(fileBuffer);
        break;
      case 'doc':
      case 'docx':
        content = await extractWord(fileBuffer);
        break;
      case 'txt':
        content = await extractText(fileBuffer);
        break;
      default:
        return res.status(400).json({ error: 'Loại file không được hỗ trợ.' });
    }

    res.json({ content });
  } catch (err) {
    console.error('[SUBJECT-SERVICE] ❌ Lỗi khi lấy nội dung file:', err.message);
    res.status(500).json({ error: 'Không thể lấy nội dung file.', detail: err.message });
  }
};

// Tạo lộ trình học
exports.generateRoadmap = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const subject = await Subject.findOne({ _id: id, userId }).populate('chapters');
    if (!subject) {
      return res.status(404).json({ error: 'Không tìm thấy môn học.' });
    }

    // Tạo thư mục logs nếu chưa tồn tại
    const logDir = './logs';
    try {
      await fs.mkdir(logDir, { recursive: true });
    } catch (err) {
      console.error('[SUBJECT-SERVICE] Lỗi khi tạo thư mục logs:', err.message);
    }

    // Trích xuất nội dung từ Subject.resources
    let subjectResourcesContent = '';
    let totalContentLength = 0;
    if (subject.resources && subject.resources.length > 0) {
      for (const resource of subject.resources) {
        try {
          const fileBuffer = await getFile(resource.fileUrl);
          let content;
          switch (resource.fileType) {
            case 'pdf':
              content = await extractPDF(fileBuffer);
              break;
            case 'doc':
            case 'docx':
              content = await extractWord(fileBuffer);
              break;
            case 'txt':
              content = await extractText(fileBuffer);
              break;
            default:
              continue;
          }
          // Ghi log nội dung đầy đủ vào file
          try {
            await fs.appendFile(
              path.join(logDir, 'file_content.log'),
              `[${new Date().toISOString()}] Subject File: ${resource.fileName}\n${content}\n\n`
            );
          } catch (logErr) {
            console.error(`[SUBJECT-SERVICE] Lỗi khi ghi log file ${resource.fileName}:`, logErr.message);
          }
          // Thêm nội dung vào prompt và tính tổng độ dài
          subjectResourcesContent += `Tài liệu môn học "${resource.fileName}": ${content}\n`;
          totalContentLength += content.length;
        } catch (err) {
          console.error(`[SUBJECT-SERVICE] Lỗi khi trích xuất file ${resource.fileName}:`, err.message);
        }
      }
    }

    // Trích xuất nội dung từ Chapter.resources
    let chapterResourcesContent = '';
    if (subject.chapters && subject.chapters.length > 0) {
      for (const chapter of subject.chapters) {
        if (chapter.resources && chapter.resources.length > 0) {
          for (const resource of chapter.resources) {
            try {
              const fileBuffer = await getFile(resource.fileUrl);
              let content;
              switch (resource.fileType) {
                case 'pdf':
                  content = await extractPDF(fileBuffer);
                  break;
                case 'doc':
                case 'docx':
                  content = await extractWord(fileBuffer);
                  break;
                case 'txt':
                  content = await extractText(fileBuffer);
                  break;
                default:
                  continue;
              }
              // Ghi log nội dung đầy đủ vào file
              try {
                await fs.appendFile(
                  path.join(logDir, 'file_content.log'),
                  `[${new Date().toISOString()}] Chapter File: ${resource.fileName}\n${content}\n\n`
                );
              } catch (logErr) {
                console.error(`[SUBJECT-SERVICE] Lỗi khi ghi log file ${resource.fileName}:`, logErr.message);
              }
              // Thêm nội dung vào prompt và tính tổng độ dài
              chapterResourcesContent += `Chương "${chapter.name}", tài liệu "${resource.fileName}": ${content}\n`;
              totalContentLength += content.length;
            } catch (err) {
              console.error(`[SUBJECT-SERVICE] Lỗi khi trích xuất file ${resource.fileName}:`, err.message);
            }
          }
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

    let prompt;
    if (subject.chapters.length === 0) {
      prompt = `
        Bạn là trợ lý học tập. Tạo lộ trình học cho môn "${subject.name}" trong thời gian từ ${subject.startDate?.toISOString().split('T')[0] || 'bắt đầu'} đến ${subject.endDate?.toISOString().split('T')[0] || 'kết thúc'}. Vì môn học chưa có chương, hãy tự đề xuất 3-5 chủ đề chính (hoặc nhiệm vụ học tập) phù hợp với môn học. Nội dung tài liệu môn học: ${subjectResourcesContent || 'Không có tài liệu.'}
        Trả về kết quả dưới dạng JSON array thuần, mỗi phần tử gồm:
        - "chapter": tên chủ đề hoặc nhiệm vụ
        - "startDate": ngày bắt đầu (YYYY-MM-DD)
        - "endDate": ngày kết thúc (YYYY-MM-DD)
        - "tasks": danh sách nhiệm vụ (mảng string)
        Chỉ trả về JSON array duy nhất.
      `;
    } else {
      prompt = `
        Bạn là trợ lý học tập. Tạo lộ trình học cho môn "${subject.name}" với ${subject.chapters.length} chương, trong thời gian từ ${subject.startDate?.toISOString().split('T')[0] || 'bắt đầu'} đến ${subject.endDate?.toISOString().split('T')[0] || 'kết thúc'}. Nội dung tài liệu môn học: ${subjectResourcesContent || 'Không có tài liệu.'} Nội dung tài liệu chương: ${chapterResourcesContent || 'Không có tài liệu.'}
        Trả về kết quả dưới dạng JSON array thuần, mỗi phần tử gồm:
        - "chapter": tên chương
        - "startDate": ngày bắt đầu (YYYY-MM-DD)
        - "endDate": ngày kết thúc (YYYY-MM-DD)
        - "tasks": danh sách nhiệm vụ (mảng string)
        Chỉ trả về JSON array duy nhất.
        Danh sách chương: ${subject.chapters.map(ch => ch.name).join(', ')}
      `;
    }

    console.log('[SUBJECT-SERVICE] 📤 Sending prompt to DeepSeek:', prompt);

    // Ghi log prompt đầy đủ vào file
    try {
      await fs.appendFile(
        path.join(logDir, 'prompt.log'),
        `[${new Date().toISOString()}] Prompt:\n${prompt}\n\n`
      );
    } catch (logErr) {
      console.error('[SUBJECT-SERVICE] Lỗi khi ghi log prompt:', logErr.message);
    }

    const aiResponse = await axios.post(
      'http://api-agent-gateway:8000/ai/ask',
      { prompt },
      { headers: { Authorization: req.headers.authorization } }
    );

    console.log('[SUBJECT-SERVICE] 📥 DeepSeek API Response:', JSON.stringify(aiResponse.data, null, 2));

    let roadmap = [];
    try {
      const match = aiResponse.data.reply.match(/```json\s*([\s\S]*?)\s*```/i);
      if (match && match[1]) {
        roadmap = JSON.parse(match[1]);
        console.log('[SUBJECT-SERVICE] ✅ Parsed roadmap:', JSON.stringify(roadmap, null, 2));
      } else {
        console.error('[SUBJECT-SERVICE] ❌ DeepSeek response does not contain valid JSON');
        return res.status(500).json({ error: 'Phản hồi từ AI không chứa JSON hợp lệ.' });
      }
    } catch (parseError) {
      console.error('[SUBJECT-SERVICE] ❌ JSON parse error:', parseError.message);
      return res.status(500).json({ error: 'Lỗi khi parse JSON từ AI.', detail: parseError.message });
    }

    subject.roadmap = roadmap;
    await subject.save();

    res.json({ message: 'Tạo lộ trình học thành công.', roadmap });
  } catch (err) {
    console.error('[SUBJECT-SERVICE] ❌ Lỗi khi tạo lộ trình học:', err.message);
    res.status(500).json({ error: 'Không thể tạo lộ trình học.', detail: err.message });
  }
};