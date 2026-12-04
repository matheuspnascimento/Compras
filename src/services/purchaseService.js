const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const PurchaseModel = require('../models/PurchaseModel');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE', 'PurchaseService');

/**
 * Regras de negócio de compras.
 */
const purchaseService = {
  /**
   * Realiza uma compra: valida itens, verifica estoque, calcula total,
   * baixa o estoque e registra a compra como paga.
   */
  checkout(userId, { items } = {}) {
    logger.info('Iniciando realização de compra', { userId, itens: Array.isArray(items) ? items.length : 0 });
    PurchaseModel.validateCreate({ items });

    // 1ª etapa: valida tudo antes de alterar qualquer estoque (operação "atômica").
    const resolved = items.map(({ productId, quantity }) => {
      const product = productRepository.findById(productId);
      if (!product) {
        logger.warn('Compra recusada: produto inexistente', { userId, productId });
        throw new AppError(`Produto ${productId} não encontrado`, 404);
      }
      if (product.stock < quantity) {
        logger.warn('Compra recusada: estoque insuficiente', { userId, productId, solicitado: quantity, disponivel: product.stock });
        throw new AppError(`Estoque insuficiente para o produto "${product.name}" (disponível: ${product.stock})`, 422);
      }
      return { product, quantity };
    });

    // 2ª etapa: baixa estoque e monta os itens.
    const purchaseItems = resolved.map(({ product, quantity }) => {
      productRepository.updateStock(product.id, product.stock - quantity);
      return {
        productId: product.id,
        productName: product.name,
        unitPrice: product.price,
        quantity,
        subtotal: Number((product.price * quantity).toFixed(2)),
      };
    });

    const total = PurchaseModel.calculateTotal(purchaseItems);
    const purchase = purchaseRepository.create({ userId, items: purchaseItems, total, status: 'PAID' });
    logger.info('Compra realizada com sucesso', { purchaseId: purchase.id, userId, total });
    return purchase;
  },

  listByUser(userId) {
    const purchases = purchaseRepository.findByUserId(userId);
    logger.info('Compras do usuário listadas', { userId, total: purchases.length });
    return purchases;
  },

  getById(userId, id) {
    const purchase = purchaseRepository.findById(id);
    if (!purchase || purchase.userId !== userId) {
      logger.warn('Compra não encontrada para o usuário', { userId, purchaseId: id });
      throw new AppError('Compra não encontrada', 404);
    }
    return purchase;
  },
};

module.exports = purchaseService;
