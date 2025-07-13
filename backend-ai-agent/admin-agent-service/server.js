const express = require('express');
const mongoose = require('mongoose');
const adminRoutes = require('./routes/admin');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(express.json());

// Ghi log tất cả request
app.use((req, res, next) => {
  console.log(`[ADMIN-SERVICE] ${req.method} ${req.originalUrl} at ${new Date().toISOString()}`);
  next();
});

// Thiết lập kết nối cơ sở dữ liệu
const adminDbUri = process.env.MONGO_URI || 'mongodb://mongo:27017/admin-agent-db';
const authDbUri = process.env.AUTH_DB_URI || 'mongodb://mongo:27017/auth-agent-db';
const userDbUri = process.env.USER_DB_URI || 'mongodb://mongo:27017/user-agent-db';
const subjectDbUri = process.env.SUBJECT_DB_URI || 'mongodb://mongo:27017/subject-agent-db';

const adminDb = mongoose.createConnection(adminDbUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
adminDb.on('connected', () => console.log('Admin DB connected'));
adminDb.on('error', (err) => console.error('Admin DB connection error:', err.message));

const authDb = mongoose.createConnection(authDbUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
authDb.on('connected', () => console.log('Auth DB connected'));
authDb.on('error', (err) => console.error('Auth DB connection error:', err.message));

const userDb = mongoose.createConnection(userDbUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
userDb.on('connected', () => console.log('User DB connected'));
userDb.on('error', (err) => console.error('User DB connection error:', err.message));

const subjectDb = mongoose.createConnection(subjectDbUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
subjectDb.on('connected', () => console.log('Subject DB connected'));
subjectDb.on('error', (err) => console.error('Subject DB connection error:', err.message));

// Cung cấp các bộ sưu tập
app.locals.userCollection = authDb.collection('users'); // Sửa để dùng auth-agent-db
app.locals.progressCollection = userDb.collection('progresses');
app.locals.subjectCollection = subjectDb.collection('subjects');

// Gắn kết các tuyến đường
app.use('/', adminRoutes);

// Xử lý lỗi 404
app.use((req, res, next) => {
  console.log(`[ADMIN-SERVICE] 404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

// Xử lý lỗi server
app.use((err, req, res, next) => {
  console.error(`[ADMIN-SERVICE] Server error:`, err.message);
  res.status(500).json({ error: 'Internal server error', detail: err.message });
});

const PORT = process.env.PORT || 6008;
app.listen(PORT, () => console.log(`Admin service running on port ${PORT}`));