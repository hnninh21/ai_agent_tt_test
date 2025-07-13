const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authorization header missing or invalid' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret123');
    req.user = { userId: decoded.userId };
    next();
  } catch (err) {
    console.error('[EXERCISE-SERVICE] ❌ Token verification error:', err.message);
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};