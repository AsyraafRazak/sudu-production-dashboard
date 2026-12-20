const { verifyToken } = require('../services/authService');

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in to access production orders.',
    });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: 'Invalid authorization header.' });
  }

  try {
    const payload = verifyToken(token);
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
      plant: payload.plant,
    };
    return next();
  } catch (err) {
    return res.status(401).json({
      error: 'Session expired or invalid token. Please sign in again.',
    });
  }
}

module.exports = {
  requireAuth,
};
