const { db, nextId } = require('../database/memoryDatabase');
const UserModel = require('../models/UserModel');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY', 'UserRepository');

/**
 * Acesso aos dados de usuários no banco em memória.
 */
const userRepository = {
  findByEmail(email) {
    logger.debug('Buscando usuário por email', { email });
    const row = db.users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    return row ? new UserModel(row) : null;
  },

  findById(id) {
    logger.debug('Buscando usuário por id', { id });
    const row = db.users.find((u) => u.id === id);
    return row ? new UserModel(row) : null;
  },

  create({ name, email, passwordHash }) {
    const row = { id: nextId('users'), name, email, passwordHash, createdAt: new Date().toISOString() };
    db.users.push(row);
    logger.info('Usuário inserido', { id: row.id, email: row.email });
    return new UserModel(row);
  },
};

module.exports = userRepository;
