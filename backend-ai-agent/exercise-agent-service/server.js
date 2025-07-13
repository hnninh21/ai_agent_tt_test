const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const exerciseRoutes = require('./routes/exercise');
const { uploadFile, getFile } = require('./utils/fileStorage');
const { extractPDF, extractWord, extractText } = require('./utils/fileExtractor');

dotenv.config();

const app = express();
app.use(express.json());

// Ghi log tất cả request
app.use((req, res, next) => {
  console.log(`[EXERCISE-SERVICE] ${req.method} ${req.originalUrl} at ${new Date().toISOString()}`);
  next();
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://mongo:27017/exercise-agent-db', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('Exercise service DB connected'))
  .catch((err) => console.error('MongoDB connection error:', err.message));

// Routes
app.use('/', exerciseRoutes);

// Xử lý lỗi 404
app.use((req, res, next) => {
  console.log(`[EXERCISE-SERVICE] 404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

// Xử lý lỗi server
app.use((err, req, res, next) => {
  console.error(`[EXERCISE-SERVICE] Server error:`, err.message);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

const PORT = process.env.PORT || 6007;
app.listen(PORT, () => console.log(`Exercise service running on port ${PORT}`));