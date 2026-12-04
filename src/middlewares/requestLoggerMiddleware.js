const crypto = require('crypto');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE', 'RequestLogger');

/**
 * Registra cada requisição recebida e sua resposta (status e duração).
 * Gera um requestId para correlacionar logs (também devolvido no header X-Request-Id).
 */
function requestLoggerMiddleware(req, res, next) {
  const start = process.hrtime.bigint();
  req.requestId = req.headers['x-request-id'] || crypto.randomUUID();
  res.setHeader('X-Request-Id', req.requestId);

  logger.info('Requisição recebida', { requestId: req.requestId, method: req.method, url: req.originalUrl, ip: req.ip });

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const meta = {
      requestId: req.requestId,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
    };
    if (res.statusCode >= 500) logger.error('Resposta enviada', meta);
    else if (res.statusCode >= 400) logger.warn('Resposta enviada', meta);
    else logger.info('Resposta enviada', meta);
  });

  next();
}

module.exports = requestLoggerMiddleware;
