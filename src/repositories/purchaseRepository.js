const { db, nextId } = require('../database/memoryDatabase');
const PurchaseModel = require('../models/PurchaseModel');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY', 'PurchaseRepository');

/**
 * Acesso aos dados de compras no banco em memória.
 */
const purchaseRepository = {
  findByUserId(userId) {
    logger.debug('Listando compras do usuário', { userId });
    return db.purchases.filter((p) => p.userId === userId).map((p) => new PurchaseModel(p));
  },

  findById(id) {
    logger.debug('Buscando compra por id', { id });
    const row = db.purchases.find((p) => p.id === id);
    return row ? new PurchaseModel(row) : null;
  },

  create({ userId, items, total, status }) {
    const row = { id: nextId('purchases'), userId, items, total, status, createdAt: new Date().toISOString() };
    db.purchases.push(row);
    logger.info('Compra inserida', { id: row.id, userId, total });
    return new PurchaseModel(row);
  },
};

module.exports = purchaseRepository;
