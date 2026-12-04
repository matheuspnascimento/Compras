const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MODEL', 'PurchaseModel');

/**
 * Model de Compra: uma lista de itens (produto + quantidade) paga por um usuário.
 */
class PurchaseModel {
  constructor({ id, userId, items, total, status, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.items = items;
    this.total = total;
    this.status = status;
    this.createdAt = createdAt;
  }

  static validateCreate({ items } = {}) {
    if (!Array.isArray(items) || items.length === 0) {
      logger.warn('Compra sem itens');
      throw new AppError('items é obrigatório e deve conter ao menos um produto', 400);
    }

    const errors = [];
    const seen = new Set();
    items.forEach((item, index) => {
      if (!item || !Number.isInteger(item.productId) || item.productId <= 0) {
        errors.push(`items[${index}].productId deve ser um inteiro positivo`);
      } else if (seen.has(item.productId)) {
        errors.push(`items[${index}].productId ${item.productId} está duplicado`);
      } else {
        seen.add(item.productId);
      }
      if (!item || !Number.isInteger(item.quantity) || item.quantity <= 0) {
        errors.push(`items[${index}].quantity deve ser um inteiro maior que zero`);
      }
    });

    if (errors.length) {
      logger.warn('Validação de compra falhou', { errors });
      throw new AppError('Dados da compra inválidos', 400, errors);
    }
  }

  static calculateTotal(items) {
    return Number(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      items: this.items,
      total: this.total,
      status: this.status,
      createdAt: this.createdAt,
    };
  }
}

module.exports = PurchaseModel;
