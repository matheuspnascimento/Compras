// Cliente HTTP apontado para a API configurada no .env
const supertest = require('supertest');
const env = require('./env');

const api = () => supertest(env.baseUrl);

module.exports = { api };
