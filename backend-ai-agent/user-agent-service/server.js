const express = require('express');
const mongoose = require('mongoose');

const userRoutes = require('./routes/user');
const goalRoutes = require('./routes/goals');
const scheduleRoutes = require('./routes/schedules');
const progressRoutes = require('./routes/progress');
const chatRoutes = require('./routes/chat');

const app = express();
app.use(express.json());

// Ghi log tất cả request
app.use((req, res, next) => {
  console.log(`[USER-SERVICE] ${req.method} ${req.originalUrl} at ${new Date().toISOString()}`);
  next();
});

const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/user-agent-db';
const PORT = process.env.PORT || 6002;

mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('✅ Đã kết nối MongoDB cho user-agent-db'))
  .catch(err => console.error('❌ Lỗi kết nối MongoDB:', err));

// Mount routes với tiền tố chính xác
app.use('/users', userRoutes);
app.use('/goals', goalRoutes);
app.use('/schedules', scheduleRoutes);
app.use('/progress', progressRoutes);
app.use('/chat', chatRoutes);

// Xử lý lỗi 404
app.use((req, res, next) => {
  console.log(`[USER-SERVICE] 404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

// Xử lý lỗi server
app.use((err, req, res, next) => {
  console.error(`[USER-SERVICE] Server error:`, err.message);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

app.listen(PORT, () => {
  console.log(`🚀 User service đang chạy tại cổng ${PORT}`);
  console.log(`🌐 Đang dùng URI Mongo: ${MONGO_URI}`);
});