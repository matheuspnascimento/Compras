const { api } = require('../helpers/api');
const { login, authHeader } = require('../helpers/auth');
const { expectResponseToMatchSchema } = require('../helpers/assertions');
const env = require('../helpers/env');
const users = require('../fixtures/users.json');

describe('Usuários', function () {
  describe('POST /users/register', function () {
    const op = { method: 'post', path: '/users/register' };

    it('201 - resposta segue o JSON Schema "User"', async function () {
      const { emailPrefix, emailDomain, ...data } = users.register.valid;
      const body = { ...data, email: `${emailPrefix}.${Date.now()}@${emailDomain}` };
      const res = await api().post(op.path).send(body);
      expectResponseToMatchSchema(this, res, { ...op, status: 201 });
    });

    it('400 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().post(op.path).send(users.register.invalid);
      expectResponseToMatchSchema(this, res, { ...op, status: 400 });
    });

    it('409 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().post(op.path).send(users.register.duplicated);
      expectResponseToMatchSchema(this, res, { ...op, status: 409 });
    });
  });

  describe('POST /users/login', function () {
    const op = { method: 'post', path: '/users/login' };

    it('200 - resposta segue o JSON Schema "LoginResponse"', async function () {
      const res = await login(env.user.email, env.user.password);
      expectResponseToMatchSchema(this, res, { ...op, status: 200 });
    });

    it('400 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().post(op.path).send(users.login.invalid);
      expectResponseToMatchSchema(this, res, { ...op, status: 400 });
    });

    it('401 - resposta segue o JSON Schema "Error"', async function () {
      const res = await login(env.user.email, users.login.wrongPassword);
      expectResponseToMatchSchema(this, res, { ...op, status: 401 });
    });
  });

  describe('GET /users/me', function () {
    const op = { method: 'get', path: '/users/me' };

    it('200 - resposta segue o JSON Schema "User"', async function () {
      const res = await api().get(op.path).set(await authHeader());
      expectResponseToMatchSchema(this, res, { ...op, status: 200 });
    });

    it('401 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().get(op.path);
      expectResponseToMatchSchema(this, res, { ...op, status: 401 });
    });
  });
});
