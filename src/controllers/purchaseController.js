const { Router } = require('express');
const purchaseService = require('../services/purchaseService');
const authMiddleware = require('../middlewares/authMiddleware');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER', 'PurchaseController');
const router = Router();

/**
 * POST /purchases - Realiza uma compra para o usuário autenticado
 */
router.post('/purchases', authMiddleware, (req, res) => {
  logger.info('POST /purchases', { requestId: req.requestId, userId: req.user.id });
  const purchase = purchaseService.checkout(req.user.id, req.body || {});
  res.status(201).json(purchase);
});

/**
 * GET /purchases - Lista as compras do usuário autenticado
 */
router.get('/purchases', authMiddleware, (req, res) => {
  logger.info('GET /purchases', { requestId: req.requestId, userId: req.user.id });
  res.status(200).json(purchaseService.listByUser(req.user.id));
});

/**
 * GET /purchases/:id - Detalha uma compra do usuário autenticado
 */
router.get('/purchases/:id', authMiddleware, (req, res) => {
  logger.info('GET /purchases/:id', { requestId: req.requestId, userId: req.user.id, id: req.params.id });
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('id deve ser um inteiro positivo', 400);
  res.status(200).json(purchaseService.getById(req.user.id, id));
});

module.exports = router;
