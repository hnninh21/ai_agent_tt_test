const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const upload = require('./middleware/fileUpload');
const { uploadFile, getFile } = require('./utils/fileStorage');
const { extractPDF, extractWord, extractText } = require('./utils/fileExtractor');
const subjectRoutes = require('./routes/subject');

dotenv.config();

const app = express();
app.use(express.json());

// Ghi log tất cả request
app.use((req, res, next) => {
  console.log(`[SUBJECT-SERVICE] ${req.method} ${req.originalUrl} at ${new Date().toISOString()}`);
  next();
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://mongo:27017/subject-agent-db', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('Subject service DB connected'))
  .catch(err => console.error('MongoDB connection error:', err.message));

// Routes
app.use('/', subjectRoutes); // Sửa từ '/subjects' thành '/' để xử lý trực tiếp /create, /list, v.v.

// Temporary test upload route
app.post('/test/upload', upload.single('file'), async (req, res) => {
  console.log('Request received:', req.file);
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    const { fileUrl, fileType } = await uploadFile(req.file);
    let content;
    switch (fileType) {
      case 'pdf':
        content = await extractPDF(req.file.buffer);
        break;
      case 'doc':
      case 'docx':
        content = await extractWord(req.file.buffer);
        break;
      case 'txt':
        content = await extractText(req.file.buffer);
        break;
      default:
        return res.status(400).json({ error: 'Unsupported file type' });
    }
    res.json({ fileUrl, fileType, content });
  } catch (err) {
    console.error('Upload error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Xử lý lỗi 404 cho các route không tồn tại
app.use((req, res, next) => {
  console.log(`[SUBJECT-SERVICE] 404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

// Xử lý lỗi server
app.use((err, req, res, next) => {
  console.error(`[SUBJECT-SERVICE] Server error:`, err.message);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

const PORT = process.env.PORT || 6006;
app.listen(PORT, () => console.log(`Subject service running on port ${PORT}`));