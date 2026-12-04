const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE', 'ErrorHandler');

/** Rota não encontrada (404). */
function notFoundMiddleware(req, res, next) {
  next(new AppError(`Rota ${req.method} ${req.originalUrl} não encontrada`, 404));
}

/** Tratamento centralizado de erros. */
// eslint-disable-next-line no-unused-vars
function errorMiddleware(err, req, res, next) {
  // JSON mal formatado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    logger.warn('JSON inválido no corpo da requisição', { requestId: req.requestId });
    return res.status(400).json({ error: 'JSON inválido no corpo da requisição', requestId: req.requestId });
  }

  if (err instanceof AppError) {
    logger.warn('Erro de aplicação', { requestId: req.requestId, status: err.statusCode, message: err.message });
    return res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
      requestId: req.requestId,
    });
  }

  logger.error('Erro inesperado', { requestId: req.requestId, message: err.message, stack: err.stack });
  return res.status(500).json({ error: 'Erro interno do servidor', requestId: req.requestId });
}

module.exports = { notFoundMiddleware, errorMiddleware };
