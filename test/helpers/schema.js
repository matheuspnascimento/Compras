// Lê o JSON Schema de cada resposta direto do swagger e valida corpos de resposta com o Ajv
const fs = require('fs');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const env = require('./env');

const spec = JSON.parse(fs.readFileSync(env.swaggerPath, 'utf8'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

function resolveRef(ref) {
  return ref.replace(/^#\//, '').split('/').reduce((node, key) => node[key], spec);
}

// Substitui os $ref pelo schema referenciado e remove o "example" (exclusivo do OpenAPI)
function deref(node) {
  if (Array.isArray(node)) return node.map(deref);
  if (node && typeof node === 'object') {
    if (node.$ref) return deref(resolveRef(node.$ref));
    const out = {};
    for (const [key, value] of Object.entries(node)) {
      if (key !== 'example') out[key] = deref(value);
    }
    return out;
  }
  return node;
}

/**
 * Devolve o JSON Schema documentado para a operação (verbo + endpoint) e o status code,
 * ou null quando o swagger não define corpo para essa resposta.
 */
function getResponseSchema(method, path, status) {
  const operation = spec.paths[path] && spec.paths[path][method.toLowerCase()];
  if (!operation) throw new Error(`Operação ${method.toUpperCase()} ${path} não existe no swagger`);
  let response = operation.responses[String(status)];
  if (!response) throw new Error(`Status ${status} não documentado para ${method.toUpperCase()} ${path}`);
  if (response.$ref) response = resolveRef(response.$ref);
  const schema = response.content && response.content['application/json'] && response.content['application/json'].schema;
  return schema ? deref(schema) : null;
}

/**
 * Valida o corpo contra o schema e devolve a lista de erros (vazia quando está conforme).
 */
function validateSchema(schema, body) {
  const validate = ajv.compile(schema);
  if (validate(body)) return [];
  return validate.errors.map((e) => `${e.instancePath || '(raiz)'} ${e.message}`);
}

module.exports = { getResponseSchema, validateSchema };
