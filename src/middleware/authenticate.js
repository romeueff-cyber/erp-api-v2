'use strict';

const crypto = require('node:crypto');
const { env } = require('../config/env');
const { AppError } = require('../errors/app-error');

const seenRequests = new Map();

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ''), 'utf8');
  const b = Buffer.from(String(right || ''), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function cleanupReplayCache(now) {
  const maxAgeMs = env.REQUEST_MAX_AGE_SECONDS * 1000;
  for (const [key, timestamp] of seenRequests.entries()) {
    if (now - timestamp > maxAgeMs) seenRequests.delete(key);
  }
}


function normalizeIp(ip) {
  return String(ip || '').replace(/^::ffff:/, '');
}

function isLocalRequest(req) {
  const remoteAddress = normalizeIp(req.socket?.remoteAddress);
  const requestIp = normalizeIp(req.ip);
  return ['127.0.0.1', '::1'].includes(remoteAddress) || ['127.0.0.1', '::1'].includes(requestIp);
}

function canBypassAuthentication(req) {
  return env.DEV_BYPASS_AUTH_ENABLED && isLocalRequest(req);
}

function authenticate(req, _res, next) {
  try {
    if (canBypassAuthentication(req)) {
      req.auth = { mode: 'development-local-bypass' };
      return next();
    }

    const apiKey = req.get('x-api-key');
    const requestId = req.get('x-request-id');
    const timestampRaw = req.get('x-timestamp');
    const signature = req.get('x-signature');

    if (!apiKey || !requestId || !timestampRaw || !signature) {
      throw new AppError('UNAUTHORIZED', 'Autenticação obrigatória.', 401, false);
    }
    if (!safeEqual(apiKey, env.API_KEY)) {
      throw new AppError('UNAUTHORIZED', 'Credenciais inválidas.', 401, false);
    }

    const timestamp = Number(timestampRaw);
    const now = Date.now();
    if (!Number.isFinite(timestamp) || Math.abs(now - timestamp) > env.REQUEST_MAX_AGE_SECONDS * 1000) {
      throw new AppError('REQUEST_EXPIRED', 'A requisição expirou.', 401, false);
    }

    cleanupReplayCache(now);
    if (seenRequests.has(requestId)) {
      throw new AppError('DUPLICATE_REQUEST', 'A requisição já foi recebida.', 409, false);
    }

    const bodyHash = crypto.createHash('sha256').update(req.rawBody || Buffer.alloc(0)).digest('hex');
    const canonical = [req.method.toUpperCase(), req.originalUrl, timestampRaw, requestId, bodyHash].join('\n');
    const expected = crypto.createHmac('sha256', env.HMAC_SECRET).update(canonical).digest('hex');

    if (!safeEqual(signature.toLowerCase(), expected)) {
      throw new AppError('INVALID_SIGNATURE', 'Assinatura inválida.', 401, false);
    }

    seenRequests.set(requestId, now);
    req.auth = { mode: 'hmac', requestId };
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { authenticate };
