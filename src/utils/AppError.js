/**
 * Erro de aplicação com status HTTP associado.
 * Lançado pelas camadas Service/Model e tratado pelo middleware de erros.
 */
class AppError extends Error {
  constructor(message, statusCode = 400, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = AppError;
