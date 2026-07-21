'use strict';

const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const { success } = require('../utils/response');
const { checkErp } = require('../repositories/health.repository');

const router = express.Router();

router.get('/', (_req, res) => success(res, {
  service: 'erp-api-v2',
  status: 'online',
  version: '2.1.0'
}));

router.get('/erp', authenticate, async (_req, res, next) => {
  try {
    const online = await checkErp();
    return success(res, {
      service: 'erp-api-v2',
      status: 'online',
      erp: online ? 'online' : 'offline'
    });
  } catch (error) {
    next(error);
  }
});

module.exports = { healthRouter: router };
