'use strict';

const express = require('express');
const { authenticate } = require('../../middleware/authenticate');
const { getOrders } = require('./operations.controller');

const router = express.Router();
router.get('/orders', authenticate, getOrders);

module.exports = { operationsRouter: router };
