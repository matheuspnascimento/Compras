const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../docs/swagger.json');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER', 'DocsController');
const router = Router();

/**
 * GET /api-docs      - Interface do Swagger UI
 * GET /api-docs.json - Especificação OpenAPI em JSON
 */
router.get('/api-docs.json', (req, res) => {
  logger.debug('Especificação Swagger solicitada', { requestId: req.requestId });
  res.status(200).json(swaggerDocument);
});

router.use('/api-docs', swaggerUi.serve);
router.get('/api-docs', swaggerUi.setup(swaggerDocument, { customSiteTitle: 'API de Compras - Docs' }));

module.exports = router;
