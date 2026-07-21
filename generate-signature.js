'use strict';

require('dotenv').config();
const crypto = require('node:crypto');

const method = (process.argv[2] || 'GET').toUpperCase();
const path = process.argv[3] || '/api/v2/health/erp';
const body = process.argv[4] || '';
const requestId = crypto.randomUUID();
const timestamp = Date.now().toString();
const bodyHash = crypto.createHash('sha256').update(Buffer.from(body)).digest('hex');
const canonical = [method, path, timestamp, requestId, bodyHash].join('\n');
const signature = crypto.createHmac('sha256', process.env.HMAC_SECRET).update(canonical).digest('hex');

console.log(JSON.stringify({
  'x-api-key': process.env.API_KEY,
  'x-request-id': requestId,
  'x-timestamp': timestamp,
  'x-signature': signature
}, null, 2));
