const { validationResult } = require('express-validator');

/**
 * Run after express-validator chains. Returns 400 with the first
 * validation message in the { message } envelope the frontend expects.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  return next();
}

module.exports = validate;
