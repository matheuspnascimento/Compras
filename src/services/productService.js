const productRepository = require('../repositories/productRepository');
const ProductModel = require('../models/ProductModel');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE', 'ProductService');

/**
 * Regras de negócio de produtos.
 */
const productService = {
  list() {
    const products = productRepository.findAll();
    logger.info('Produtos listados', { total: products.length });
    return products;
  },

  getById(id) {
    const product = productRepository.findById(id);
    if (!product) {
      logger.warn('Produto não encontrado', { id });
      throw new AppError('Produto não encontrado', 404);
    }
    return product;
  },

  create(data) {
    logger.info('Criando produto', { name: data && data.name });
    ProductModel.validateCreate(data);
    const product = productRepository.create(data);
    logger.info('Produto criado', { id: product.id });
    return product;
  },
};

module.exports = productService;
