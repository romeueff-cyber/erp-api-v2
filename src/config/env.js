'use strict';

require('dotenv').config();
const { z } = require('zod');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3052),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  FIREBIRD_HOST: z.string().min(1),
  FIREBIRD_PORT: z.coerce.number().int().min(1).max(65535).default(3050),
  FIREBIRD_DATABASE: z.string().min(1),
  FIREBIRD_USER: z.string().min(1),
  FIREBIRD_PASSWORD: z.string().min(1),
  FIREBIRD_CHARSET: z.string().min(1).default('WIN1252'),
  API_KEY: z.string().min(32),
  HMAC_SECRET: z.string().min(32),
  REQUEST_MAX_AGE_SECONDS: z.coerce.number().int().min(30).max(3600).default(300),
  ALLOWED_ORIGINS: z.string().default(''),
  JSON_LIMIT: z.string().default('1mb'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60000),
  RATE_LIMIT_MAX: z.coerce.number().int().min(1).default(120),
  LOG_LEVEL: z.string().default('info'),
  DEV_BYPASS_AUTH: z.enum(['true', 'false']).default('false')
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('\n');
  console.error(`Falha ao iniciar ERP API V2. Variáveis inválidas ou ausentes:\n${details}`);
  process.exit(1);
}

const env = Object.freeze({
  ...parsed.data,
  ALLOWED_ORIGINS_LIST: parsed.data.ALLOWED_ORIGINS.split(',').map((item) => item.trim()).filter(Boolean),
  DEV_BYPASS_AUTH_ENABLED: parsed.data.NODE_ENV === 'development' && parsed.data.DEV_BYPASS_AUTH === 'true'
});

module.exports = { env };
