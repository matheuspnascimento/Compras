const fs = require('fs');
const path = require('path');
const config = require('../config');

/**
 * Logger simples por camada.
 * Cada linha é gravada no console e no arquivo logs/app.log em formato JSON,
 * com o nome da camada (SERVER, CONTROLLER, MIDDLEWARE, SERVICE, MODEL, REPOSITORY, DATABASE).
 */
const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const currentLevel = LEVELS[config.log.level] || LEVELS.debug;

const logDir = path.resolve(process.cwd(), config.log.dir);
fs.mkdirSync(logDir, { recursive: true });
const logFile = path.join(logDir, 'app.log');

function write(level, layer, component, message, meta) {
  if (LEVELS[level] < currentLevel) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level: level.toUpperCase(),
    layer,
    component,
    message,
    ...(meta && Object.keys(meta).length ? { meta } : {}),
  };

  const line = JSON.stringify(entry);
  const consoleFn = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
  consoleFn(`[${entry.timestamp}] ${entry.level.padEnd(5)} [${layer}] ${component} - ${message}${entry.meta ? ' ' + JSON.stringify(entry.meta) : ''}`);

  fs.appendFile(logFile, line + '\n', (err) => {
    if (err) console.error('Falha ao gravar log em arquivo:', err.message);
  });
}

/**
 * Cria um logger vinculado a uma camada e a um componente.
 * Ex.: createLogger('SERVICE', 'PurchaseService')
 */
function createLogger(layer, component) {
  return {
    debug: (msg, meta) => write('debug', layer, component, msg, meta),
    info: (msg, meta) => write('info', layer, component, msg, meta),
    warn: (msg, meta) => write('warn', layer, component, msg, meta),
    error: (msg, meta) => write('error', layer, component, msg, meta),
  };
}

module.exports = { createLogger };
