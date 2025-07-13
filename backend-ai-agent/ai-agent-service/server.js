const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const aiRoutes = require('./routes/ai');

dotenv.config();

const app = express();
app.use(express.json());

// Ghi log tất cả request
app.use((req, res, next) => {
  console.log(`[AI-SERVICE] ${req.method} ${req.originalUrl} at ${new Date().toISOString()}`);
  next();
});

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://mongo:27017/ai-agent-db', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('AI service DB connected'))
  .catch(err => console.error('MongoDB connection error:', err.message));

// Routes
app.use('/', aiRoutes);

// Xử lý lỗi 404
app.use((req, res, next) => {
  console.log(`[AI-SERVICE] 404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

// Xử lý lỗi server
app.use((err, req, res, next) => {
  console.error(`[AI-SERVICE] Server error:`, err.message);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

const PORT = process.env.PORT || 6004;
app.listen(PORT, () => console.log(`AI service running on port ${PORT}`));