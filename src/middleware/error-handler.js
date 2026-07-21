'use strict';

const { AppError } = require('../errors/app-error');
const { logger } = require('../utils/logger');

function notFound(req, _res, next) {
  next(new AppError('ROUTE_NOT_FOUND', `Rota não encontrada: ${req.method} ${req.path}`, 404, false));
}

function errorHandler(error, req, res, _next) {
  const known = error instanceof AppError;
  const statusCode = known ? error.statusCode : 500;
  const code = known ? error.code : 'INTERNAL_ERROR';
  const message = known ? error.message : 'Erro interno do servidor.';
  const retryable = known ? error.retryable : false;

  logger[statusCode >= 500 ? 'error' : 'warn']({
    err: error,
    request_id: res.locals.requestId,
    method: req.method,
    path: req.originalUrl,
    statusCode,
    code
  }, message);

  res.status(statusCode).json({
    success: false,
    error: { code, message, retryable },
    meta: {
      request_id: res.locals.requestId,
      processed_at: new Date().toISOString(),
      duration_ms: Date.now() - res.locals.startedAt
    }
  });
}

module.exports = { notFound, errorHandler };
