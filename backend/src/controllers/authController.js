const { authenticate } = require('../services/authService');

function login(req, res) {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({
      error: 'Email and password are required.',
    });
  }

  const result = authenticate(email, password);
  if (!result) {
    return res.status(401).json({
      error: 'Invalid email or password.',
    });
  }

  return res.status(200).json(result);
}

function getCurrentUser(req, res) {
  return res.status(200).json({ user: req.user });
}

module.exports = {
  login,
  getCurrentUser,
};
