const { api } = require('../helpers/api');
const { expectResponseToMatchSchema } = require('../helpers/assertions');

describe('Health', function () {
  describe('GET /health', function () {
    it('200 - resposta segue o JSON Schema "Health"', async function () {
      const res = await api().get('/health');
      expectResponseToMatchSchema(this, res, { method: 'get', path: '/health', status: 200 });
    });

    // O 503 só ocorre com a API degradada (não reproduzível só com requisições)
    // e o swagger não define corpo para essa resposta.
    it.skip('503 - não automatizável: requer API degradada e não há JSON Schema documentado');
  });
});
