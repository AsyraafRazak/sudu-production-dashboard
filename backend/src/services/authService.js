const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

// Pre-configured demo accounts for seamless technical assessment evaluation
const DEMO_USERS = [
  {
    id: 'usr-ops-01',
    name: 'Aiman Hakim',
    email: 'ops@sudu.ai',
    role: 'Operations Manager',
    plant: 'Penang Smart Factory #1',
    passwordHash: bcrypt.hashSync('SuDuDemo2026!', 8),
  },
  {
    id: 'usr-plan-02',
    name: 'Mei Ling Tan',
    email: 'planner@sudu.ai',
    role: 'Production Planner',
    plant: 'Shah Alam Assembly Hub',
    passwordHash: bcrypt.hashSync('SuDuPlanner2026!', 8),
  },
];

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    plant: user.plant,
  };
}

function authenticate(email, password) {
  if (!email || !password) {
    return null;
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = DEMO_USERS.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user) {
    return null;
  }

  const isMatch = bcrypt.compareSync(String(password), user.passwordHash);
  if (!isMatch) {
    return null;
  }

  const safeUser = sanitizeUser(user);
  const token = jwt.sign(
    {
      sub: safeUser.id,
      email: safeUser.email,
      name: safeUser.name,
      role: safeUser.role,
      plant: safeUser.plant,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return { token, user: safeUser };
}

function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

module.exports = {
  authenticate,
  verifyToken,
};
