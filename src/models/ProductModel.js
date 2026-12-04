const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MODEL', 'ProductModel');

/**
 * Model de Produto.
 */
class ProductModel {
  constructor({ id, name, description, price, stock, createdAt }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.stock = stock;
    this.createdAt = createdAt;
  }

  static validateCreate({ name, description, price, stock } = {}) {
    const errors = [];
    if (!name || typeof name !== 'string' || !name.trim()) errors.push('name é obrigatório');
    if (description !== undefined && typeof description !== 'string') errors.push('description deve ser texto');
    if (typeof price !== 'number' || !(price > 0)) errors.push('price deve ser um número maior que zero');
    if (!Number.isInteger(stock) || stock < 0) errors.push('stock deve ser um inteiro maior ou igual a zero');
    if (errors.length) {
      logger.warn('Validação de produto falhou', { errors });
      throw new AppError('Dados de produto inválidos', 400, errors);
    }
  }

  get available() {
    return this.stock > 0;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      price: this.price,
      stock: this.stock,
      available: this.available,
      createdAt: this.createdAt,
    };
  }
}

module.exports = ProductModel;
