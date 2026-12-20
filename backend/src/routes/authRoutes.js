const express = require('express');
const { login, getCurrentUser } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

function createAuthRouter() {
  const router = express.Router();
  router.post('/login', login);
  router.get('/me', requireAuth, getCurrentUser);
  return router;
}

module.exports = {
  createAuthRouter,
};
