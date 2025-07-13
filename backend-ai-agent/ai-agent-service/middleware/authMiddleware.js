const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Kiểm tra có header không
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header missing or invalid' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Gắn thông tin user vào request
    next(); // Cho phép đi tiếp
  } catch (err) {
    console.error('❌ Token verification error:', err.message);
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};
