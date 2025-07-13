const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const upload = require('../middleware/fileUpload');
const {
  createSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
  addChapter,
  generateRoadmap,
  getFileContent,
} = require('../controllers/subjectController');

// Tạo môn học mới
router.post('/create', auth, upload.single('file'), createSubject);

// Lấy danh sách môn học
router.get('/list', auth, getSubjects);

// Cập nhật môn học
router.put('/update/:id', auth, upload.single('file'), updateSubject);

// Xóa môn học
router.delete('/delete/:id', auth, deleteSubject);

// Thêm chương vào môn học
router.post('/:id/chapters', auth, upload.single('file'), addChapter);

// Tạo lộ trình học
router.post('/:id/roadmap', auth, generateRoadmap);

// Lấy nội dung file
router.get('/files/:fileId', auth, getFileContent);

module.exports = router;