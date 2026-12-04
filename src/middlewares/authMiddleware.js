const authService = require('../services/authService');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE', 'AuthMiddleware');

/**
 * Exige um token JWT válido no header Authorization: Bearer <token>.
 * Em caso de sucesso, disponibiliza req.user = { id, email, name }.
 */
function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    logger.warn('Acesso negado: token ausente ou mal formatado', { requestId: req.requestId, url: req.originalUrl });
    return next(new AppError('Token de autenticação não informado. Use o header Authorization: Bearer <token>', 401));
  }

  try {
    const payload = authService.verifyToken(token);
    req.user = { id: payload.sub, email: payload.email, name: payload.name };
    logger.debug('Token validado', { requestId: req.requestId, userId: req.user.id });
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = authMiddleware;
