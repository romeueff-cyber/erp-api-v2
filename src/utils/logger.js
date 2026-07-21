'use strict';

const pino = require('pino');
const { env } = require('../config/env');

const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.x-api-key',
      'req.headers.x-signature',
      'API_KEY',
      'HMAC_SECRET',
      'FIREBIRD_PASSWORD'
    ],
    censor: '[REDACTED]'
  }
});

module.exports = { logger };
