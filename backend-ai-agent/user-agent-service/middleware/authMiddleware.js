const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Kiểm tra xem có header Authorization không
  if (!authHeader) {
    return res.status(401).json({ error: 'Không có token. Vui lòng đăng nhập.' });
  }

  // 2. Kiểm tra định dạng: Bearer <token>
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Định dạng token không hợp lệ.' });
  }

  const token = parts[1];

  try {
    // 3. Xác thực token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret123');

    // 4. Gán userId vào req.user để các controller dùng
    req.user = {
      userId: decoded.userId
    };

    next();
  } catch (err) {
    console.error('❌ Token không hợp lệ:', err.message);
    return res.status(401).json({ error: 'Token không hợp lệ hoặc đã hết hạn.' });
  }
};
