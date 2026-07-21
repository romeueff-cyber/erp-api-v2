'use strict';

const { randomUUID } = require('node:crypto');

function requestId(req, res, next) {
  const incoming = req.get('x-request-id');
  const id = incoming && /^[a-zA-Z0-9._:-]{8,128}$/.test(incoming) ? incoming : randomUUID();
  res.locals.requestId = id;
  res.locals.startedAt = Date.now();
  res.setHeader('x-request-id', id);
  next();
}

module.exports = { requestId };
