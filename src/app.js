'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { env } = require('./config/env');
const { AppError } = require('./errors/app-error');
const { requestId } = require('./middleware/request-id');
const { notFound, errorHandler } = require('./middleware/error-handler');
const { healthRouter } = require('./routes/health.routes');
const { operationsRouter } = require('./modules/operations/operations.routes');

function createApp() {
  const app = express();
  app.disable('x-powered-by');
  if (env.TRUST_PROXY > 0) app.set('trust proxy', env.TRUST_PROXY);

  app.use(requestId);
  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      if (!origin || env.ALLOWED_ORIGINS_LIST.includes(origin)) return callback(null, true);
      return callback(new AppError('CORS_ORIGIN_DENIED', 'Origem não autorizada.', 403, false));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['content-type', 'x-api-key', 'x-request-id', 'x-timestamp', 'x-signature', 'idempotency-key'],
    maxAge: 86400
  }));
  app.use(rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    limit: env.RATE_LIMIT_MAX,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new AppError('RATE_LIMITED', 'Muitas requisições. Tente novamente em instantes.', 429, true))
  }));
  app.use(express.json({
    limit: env.JSON_LIMIT,
    verify(req, _res, buffer) { req.rawBody = Buffer.from(buffer); }
  }));

  app.use('/api/v2/health', healthRouter);
  app.use('/api/v2/operations', operationsRouter);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
