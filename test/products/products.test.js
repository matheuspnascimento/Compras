const { api } = require('../helpers/api');
const { authHeader } = require('../helpers/auth');
const { expectResponseToMatchSchema } = require('../helpers/assertions');
const products = require('../fixtures/products.json');

describe('Produtos', function () {
  describe('GET /products', function () {
    it('200 - resposta segue o JSON Schema "array de Product"', async function () {
      const res = await api().get('/products');
      expectResponseToMatchSchema(this, res, { method: 'get', path: '/products', status: 200 });
    });
  });

  describe('POST /products', function () {
    const op = { method: 'post', path: '/products' };

    it('201 - resposta segue o JSON Schema "Product"', async function () {
      const res = await api().post(op.path).set(await authHeader()).send(products.create.valid);
      expectResponseToMatchSchema(this, res, { ...op, status: 201 });
    });

    it('400 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().post(op.path).set(await authHeader()).send(products.create.invalid);
      expectResponseToMatchSchema(this, res, { ...op, status: 400 });
    });

    it('401 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().post(op.path).send(products.create.valid);
      expectResponseToMatchSchema(this, res, { ...op, status: 401 });
    });
  });

  describe('GET /products/{id}', function () {
    const op = { method: 'get', path: '/products/{id}' };

    it('200 - resposta segue o JSON Schema "Product"', async function () {
      const res = await api().get(`/products/${products.ids.existing}`);
      expectResponseToMatchSchema(this, res, { ...op, status: 200 });
    });

    it('400 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().get(`/products/${products.ids.invalid}`);
      expectResponseToMatchSchema(this, res, { ...op, status: 400 });
    });

    it('404 - resposta segue o JSON Schema "Error"', async function () {
      const res = await api().get(`/products/${products.ids.nonexistent}`);
      expectResponseToMatchSchema(this, res, { ...op, status: 404 });
    });
  });
});
