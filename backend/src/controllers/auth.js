const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');
const UserRepository = require('../repositories/users');
const asyncHandler = require('../utils/asyncHandler');

const hashPassword = (password) => bcrypt.hash(password, 10);
const checkPassword = (password, hash) => bcrypt.compare(password, hash);

// Same response shape for register and login: { token, user: { _id, name, email } }
function authResponse(user) {
  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
  return { token, user: { _id: user.id, name: user.name, email: user.email } };
}

/**
 * POST /api/auth/register
 * Body: { name, email, password }  (validated in routes/auth.js)
 */
async function register(req, res) {
  const { name, email, password } = req.body;
  if (await UserRepository.findByEmail(email)) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }
  const user = await UserRepository.create({ name, email, password: await hashPassword(password) });
  res.status(201).json(authResponse(user));
}

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
async function login(req, res) {
  const { email, password } = req.body;
  const user = await UserRepository.findByEmailWithPassword(email);
  // Same message for unknown email and wrong password, so accounts can't be probed.
  if (!user || !(await checkPassword(password, user.password))) {
    return res.status(401).json({ message: 'Incorrect email or password.' });
  }
  res.json(authResponse(user));
}

module.exports = { register: asyncHandler(register), login: asyncHandler(login) };