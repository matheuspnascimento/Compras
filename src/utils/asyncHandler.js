/**
 * Encaminha erros de handlers assíncronos para o middleware de erros do Express.
 */
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
