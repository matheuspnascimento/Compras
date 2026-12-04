const { api } = require('../helpers/api');
const { authHeader } = require('../helpers/auth');
const { expectResponseToMatchSchema } = require('../helpers/assertions');
const purchases = require('../fixtures/purchases.json');

describe('Compras', function () {
  describe('POST /purchases', function () {
    const op = { method: 'post', path: '/purchases' };

    it('201 - resposta segue o JSON Schema "Purchase"', async function () {
      const res = await api().post(op.path).set(await authHeader()).send(purchases.create.valid);
      expectResponseToMatchSchema(this, res, { ...op, status: 201 });
    });

    it('400 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().post(op.path).set(await authHeader()).send(purchases.create.emptyItems);
      expectResponseToMatchSchema(this, res, { ...op, status: 400 });
    });

    it('401 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().post(op.path).send(purchases.create.valid);
      expectResponseToMatchSchema(this, res, { ...op, status: 401 });
    });

    it('404 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().post(op.path).set(await authHeader()).send(purchases.create.nonexistentProduct);
      expectResponseToMatchSchema(this, res, { ...op, status: 404 });
    });

    it('422 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().post(op.path).set(await authHeader()).send(purchases.create.outOfStock);
      expectResponseToMatchSchema(this, res, { ...op, status: 422 });
    });
  });

  describe('GET /purchases', function () {
    const op = { method: 'get', path: '/purchases' };

    it('200 - resposta segue o JSON Schema "array de Purchase"', async function () {
      const res = await api().get(op.path).set(await authHeader());
      expectResponseToMatchSchema(this, res, { ...op, status: 200 });
    });

    it('401 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().get(op.path);
      expectResponseToMatchSchema(this, res, { ...op, status: 401 });
    });
  });

  describe('GET /purchases/{id}', function () {
    const op = { method: 'get', path: '/purchases/{id}' };

    it('200 - resposta segue o JSON Schema "Purchase"', async function () {
      const res = await api().get(`/purchases/${purchases.ids.existing}`).set(await authHeader());
      expectResponseToMatchSchema(this, res, { ...op, status: 200 });
    });

    it('400 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().get(`/purchases/${purchases.ids.invalid}`).set(await authHeader());
      expectResponseToMatchSchema(this, res, { ...op, status: 400 });
    });

    it('401 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().get(`/purchases/${purchases.ids.existing}`);
      expectResponseToMatchSchema(this, res, { ...op, status: 401 });
    });

    it('404 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().get(`/purchases/${purchases.ids.nonexistent}`).set(await authHeader());
      expectResponseToMatchSchema(this, res, { ...op, status: 404 });
    });
  });
});
