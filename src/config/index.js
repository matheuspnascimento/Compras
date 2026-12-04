module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwt: {
    secret: process.env.JWT_SECRET || 'compras-api-segredo-de-desenvolvimento',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  log: {
    level: process.env.LOG_LEVEL || 'debug',
    dir: process.env.LOG_DIR || 'logs',
  },
};
