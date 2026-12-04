const express = require('express');
const config = require('./config');
const { seed } = require('./database/memoryDatabase');
const { createLogger } = require('./utils/logger');

const requestLoggerMiddleware = require('./middlewares/requestLoggerMiddleware');
const { notFoundMiddleware, errorMiddleware } = require('./middlewares/errorMiddleware');

const healthController = require('./controllers/healthController');
const docsController = require('./controllers/docsController');
const userController = require('./controllers/userController');
const productController = require('./controllers/productController');
const purchaseController = require('./controllers/purchaseController');

const logger = createLogger('SERVER', 'Server');

/**
 * Camada Server: monta a aplicação Express, registra middlewares globais
 * e os controllers (que já trazem suas próprias rotas e verbos).
 */
function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(requestLoggerMiddleware);
  app.use(express.json());

  const controllers = [healthController, docsController, userController, productController, purchaseController];
  controllers.forEach((controller) => app.use(controller));
  logger.info('Controllers registrados', { total: controllers.length });

  app.use(notFoundMiddleware);
  app.use(errorMiddleware);
  return app;
}

function start() {
  seed();
  const app = createApp();
  const server = app.listen(config.port, () => {
    logger.info(`API de Compras rodando em http://localhost:${config.port}`);
    logger.info(`Swagger disponível em http://localhost:${config.port}/api-docs`);
    logger.info(`Health check em http://localhost:${config.port}/health`);
  });

  const shutdown = (signal) => {
    logger.info('Encerrando servidor', { signal });
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  return server;
}

process.on('unhandledRejection', (reason) => {
  logger.error('Promise rejeitada sem tratamento', { reason: reason instanceof Error ? reason.stack : reason });
});
process.on('uncaughtException', (err) => {
  logger.error('Exceção não capturada', { message: err.message, stack: err.stack });
  process.exit(1);
});

if (require.main === module) {
  start();
}

module.exports = { createApp, start };
