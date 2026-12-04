const { Router } = require('express');
const authService = require('../services/authService');
const authMiddleware = require('../middlewares/authMiddleware');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER', 'UserController');
const router = Router();

/**
 * POST /users/register - Cadastro de usuário
 */
router.post(
  '/users/register',
  asyncHandler(async (req, res) => {
    logger.info('POST /users/register', { requestId: req.requestId });
    const user = await authService.register(req.body || {});
    res.status(201).json(user);
  })
);

/**
 * POST /users/login - Login de usuário (retorna token JWT)
 */
router.post(
  '/users/login',
  asyncHandler(async (req, res) => {
    logger.info('POST /users/login', { requestId: req.requestId });
    const result = await authService.login(req.body || {});
    res.status(200).json(result);
  })
);

/**
 * GET /users/me - Dados do usuário autenticado
 */
router.get('/users/me', authMiddleware, (req, res, next) => {
  logger.info('GET /users/me', { requestId: req.requestId, userId: req.user.id });
  const user = userRepository.findById(req.user.id);
  if (!user) return next(new AppError('Usuário não encontrado', 404));
  return res.status(200).json(user);
});

module.exports = router;
