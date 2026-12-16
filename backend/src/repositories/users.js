const crypto = require('crypto');

/**
 * In-memory user store (Phase 1).
 * Interface the controllers rely on: findAll, findById, create, update, delete,
 * plus findByEmail. Phase 2 swaps this file behind the same interface.
 */
class UserRepository {
  constructor() {
    this.users = [];
  }

  findAll() {
    return [...this.users];
  }

  findById(id) {
    return this.users.find((u) => u.id === id) || null;
  }

  findByEmail(email) {
    return this.users.find((u) => u.email === email) || null;
  }

  create({ name, email, password }) {
    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      password, // bcrypt hash — callers must never serialize this out
      createdAt: new Date().toISOString(),
    };
    this.users.push(user);
    return user;
  }

  update(id, data) {
    const user = this.findById(id);
    if (!user) return null;
    Object.assign(user, data);
    return user;
  }

  delete(id) {
    const before = this.users.length;
    this.users = this.users.filter((u) => u.id !== id);
    return this.users.length < before;
  }
}

module.exports = new UserRepository();
module.exports.UserRepository = UserRepository;
