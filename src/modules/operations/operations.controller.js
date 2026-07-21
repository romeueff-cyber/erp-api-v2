'use strict';

const { success } = require('../../utils/response');
const { validateOrdersQuery } = require('./operations.validator');
const { listDeliveryOrders } = require('./operations.service');

async function getOrders(req, res, next) {
  try {
    const filters = validateOrdersQuery(req.query);
    const orders = await listDeliveryOrders(filters);
    return success(res, orders);
  } catch (error) {
    next(error);
  }
}

module.exports = { getOrders };
