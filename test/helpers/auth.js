// Funções de autenticação reutilizáveis entre os módulos de teste
const { api } = require('./api');
const env = require('./env');

/**
 * Faz login e devolve a resposta completa da API.
 */
async function login(email, password) {
  return api().post('/users/login').send({ email, password });
}

let cachedToken;

/**
 * Devolve um token JWT válido do usuário de teste configurado no .env.
 * O token é reaproveitado entre os testes da mesma execução.
 */
async function getToken() {
  if (cachedToken) return cachedToken;
  const res = await login(env.user.email, env.user.password);
  if (res.status !== 200 || !res.body.token) {
    throw new Error(`Falha ao autenticar ${env.user.email}: status ${res.status} ${JSON.stringify(res.body)}`);
  }
  cachedToken = res.body.token;
  return cachedToken;
}

/**
 * Monta o header Authorization com o token do usuário de teste.
 */
async function authHeader() {
  return { Authorization: `Bearer ${await getToken()}` };
}

module.exports = { login, getToken, authHeader };
