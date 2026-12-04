const { Router } = require('express');
const { db } = require('../database/memoryDatabase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER', 'HealthController');
const router = Router();

/**
 * GET /health - Verifica se a API está de pé e saudável
 */
router.get('/health', (req, res) => {
  const memory = process.memoryUsage();
  const databaseOk = Array.isArray(db.users) && Array.isArray(db.products) && Array.isArray(db.purchases);
  const status = databaseOk ? 'UP' : 'DOWN';

  logger.debug('Health check executado', { requestId: req.requestId, status });

  res.status(databaseOk ? 200 : 503).json({
    status,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    checks: {
      database: {
        status: databaseOk ? 'UP' : 'DOWN',
        type: 'in-memory',
        records: { users: db.users.length, products: db.products.length, purchases: db.purchases.length },
      },
      memory: {
        rssMB: Number((memory.rss / 1024 / 1024).toFixed(2)),
        heapUsedMB: Number((memory.heapUsed / 1024 / 1024).toFixed(2)),
      },
    },
    version: process.env.npm_package_version || '1.0.0',
  });
});

module.exports = router;
