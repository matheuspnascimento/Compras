const { db, nextId } = require('../database/memoryDatabase');
const ProductModel = require('../models/ProductModel');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY', 'ProductRepository');

/**
 * Acesso aos dados de produtos no banco em memória.
 */
const productRepository = {
  findAll() {
    logger.debug('Listando todos os produtos');
    return db.products.map((p) => new ProductModel(p));
  },

  findById(id) {
    logger.debug('Buscando produto por id', { id });
    const row = db.products.find((p) => p.id === id);
    return row ? new ProductModel(row) : null;
  },

  create({ name, description, price, stock }) {
    const row = { id: nextId('products'), name, description: description || '', price, stock, createdAt: new Date().toISOString() };
    db.products.push(row);
    logger.info('Produto inserido', { id: row.id, name: row.name });
    return new ProductModel(row);
  },

  updateStock(id, newStock) {
    const row = db.products.find((p) => p.id === id);
    if (!row) return null;
    logger.debug('Atualizando estoque', { id, de: row.stock, para: newStock });
    row.stock = newStock;
    return new ProductModel(row);
  },
};

module.exports = productRepository;
