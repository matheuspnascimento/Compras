const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const UserModel = require('../models/UserModel');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE', 'AuthService');

/**
 * Regras de negócio de cadastro, login e validação de tokens JWT.
 */
const authService = {
  async register({ name, email, password }) {
    logger.info('Iniciando cadastro de usuário', { email });
    UserModel.validateRegister({ name, email, password });

    if (userRepository.findByEmail(email)) {
      logger.warn('Cadastro recusado: email já existe', { email });
      throw new AppError('Já existe um usuário com este email', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = userRepository.create({ name: name.trim(), email: email.toLowerCase(), passwordHash });
    logger.info('Usuário cadastrado com sucesso', { userId: user.id });
    return user;
  },

  async login({ email, password }) {
    logger.info('Tentativa de login', { email });
    UserModel.validateLogin({ email, password });

    const user = userRepository.findByEmail(email);
    const valid = user && (await bcrypt.compare(String(password), user.passwordHash));
    if (!valid) {
      logger.warn('Login recusado: credenciais inválidas', { email });
      throw new AppError('Email ou senha inválidos', 401);
    }

    const token = jwt.sign({ sub: user.id, email: user.email, name: user.name }, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
    logger.info('Login realizado com sucesso', { userId: user.id });
    return { token, tokenType: 'Bearer', expiresIn: config.jwt.expiresIn, user };
  },

  verifyToken(token) {
    try {
      return jwt.verify(token, config.jwt.secret);
    } catch (err) {
      logger.warn('Token JWT inválido ou expirado', { reason: err.message });
      throw new AppError('Token inválido ou expirado', 401);
    }
  },
};

module.exports = authService;
