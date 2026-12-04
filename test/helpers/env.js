// Carrega e valida as variáveis de ambiente usadas pelos testes (.env na raiz do projeto)
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const required = ['API_BASE_URL', 'SWAGGER_PATH', 'API_USER_EMAIL', 'API_USER_PASSWORD'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) {
  throw new Error(`Variáveis ausentes no .env: ${missing.join(', ')}`);
}

module.exports = {
  baseUrl: process.env.API_BASE_URL,
  swaggerPath: path.resolve(__dirname, '../..', process.env.SWAGGER_PATH),
  user: {
    email: process.env.API_USER_EMAIL,
    password: process.env.API_USER_PASSWORD,
  },
};
