const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MODEL', 'UserModel');
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Model de Usuário: define a estrutura, validações e a representação pública.
 */
class UserModel {
  constructor({ id, name, email, passwordHash, createdAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.createdAt = createdAt;
  }

  static validateRegister({ name, email, password } = {}) {
    const errors = [];
    if (!name || typeof name !== 'string' || name.trim().length < 3) {
      errors.push('name é obrigatório e deve ter pelo menos 3 caracteres');
    }
    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
      errors.push('email é obrigatório e deve ser válido');
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      errors.push('password é obrigatório e deve ter pelo menos 6 caracteres');
    }
    if (errors.length) {
      logger.warn('Validação de cadastro falhou', { errors });
      throw new AppError('Dados de cadastro inválidos', 400, errors);
    }
  }

  static validateLogin({ email, password } = {}) {
    if (!email || !password) {
      logger.warn('Validação de login falhou: email ou senha ausentes');
      throw new AppError('email e password são obrigatórios', 400);
    }
  }

  /** Representação segura (sem hash de senha). */
  toJSON() {
    return { id: this.id, name: this.name, email: this.email, createdAt: this.createdAt };
  }
}

module.exports = UserModel;
