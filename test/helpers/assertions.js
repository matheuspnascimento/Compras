// Asserção reutilizável: status code + conformidade do corpo com o JSON Schema do swagger
const { expect } = require('chai');
const addContext = require('mochawesome/addContext');
const { getResponseSchema, validateSchema } = require('./schema');

/**
 * @param {Mocha.Context} ctx  o "this" do it(), usado para anexar dados ao relatório Mochawesome
 * @param {object} res         resposta do supertest
 * @param {{method: string, path: string, status: number}} op  operação do swagger e status esperado
 */
function expectResponseToMatchSchema(ctx, res, { method, path, status }) {
  const schema = getResponseSchema(method, path, status);

  addContext(ctx, { title: 'Requisição', value: `${res.req.method} ${res.req.path}` });
  addContext(ctx, { title: 'Status code recebido', value: res.status });
  addContext(ctx, { title: 'JSON Schema esperado', value: schema });
  addContext(ctx, { title: 'JSON recebido no corpo da resposta', value: res.body });

  expect(res.status, 'status code').to.equal(status);
  expect(schema, `schema da resposta ${status} documentado no swagger`).to.be.an('object');
  expect(res.headers['content-type'], 'content-type').to.match(/application\/json/);

  const errors = validateSchema(schema, res.body);
  if (errors.length) addContext(ctx, { title: 'Erros de JSON Schema', value: errors });
  expect(errors, 'erros de JSON Schema').to.be.an('array').that.is.empty;
}

module.exports = { expectResponseToMatchSchema };
