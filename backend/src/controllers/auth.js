const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');
const UserRepository = require('../repositories/users');

async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

async function checkPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

/**
 * POST /api/auth/register
 * Body: { name, email, password }
 * Returns: { token, user: { id, name, email } }
 */
async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || typeof name !== 'string' || !email.includes('@')) {
    return res.status(400).json({ message: 'Invalid input' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }
  const existing = UserRepository.findByEmail(email);
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }
  const hashed = await hashPassword(password);
  const user = UserRepository.create({ name, email, password: hashed });
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  res.status(201).json({ token, user: { id: user.id, name: user.name, email: user.email } });
}

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Returns: { token, user: { id, name, email } }
 */
async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = UserRepository.findByEmail(email);
  if (!user || !(await checkPassword(password, user.password))) {
    return res.status(401).json({ message: 'Incorrect email or password' });
  }
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
}

module.exports = { register, login };
