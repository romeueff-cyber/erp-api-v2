'use strict';

const repository = require('./operations.repository');
const { mapOrder } = require('./operations.mapper');

function applyFallbackAddress(order, fallback) {
  if (!fallback) return order;
  return {
    ...order,
    RUA: order.RUA || fallback.RUA,
    NUMERO: order.NUMERO || fallback.NUMERO,
    COMPLEMENTO: order.COMPLEMENTO || fallback.COMPLEMENTO,
    BAIRRO: order.BAIRRO || fallback.BAIRRO,
    CIDADE: order.CIDADE || fallback.CIDADE,
    UF: order.UF || fallback.UF,
    CEP: order.CEP || fallback.CEP
  };
}

async function listDeliveryOrders(filters) {
  const orders = await repository.findDeliveryOrders(filters.date, filters.companyIds);

  return Promise.all(orders.map(async (originalOrder) => {
    const orderId = originalOrder.ID_ORDENS_VENDA;
    const orderNumber = originalOrder.N_PEDIDO;

    const [phone, items, genericEquipments, patrimonyEquipments] = await Promise.all([
      repository.findPhoneByOrderNumber(orderNumber),
      repository.findItems(orderId),
      repository.findGenericEquipments(orderId),
      repository.findPatrimonyEquipments(orderId)
    ]);

    let order = originalOrder;
    if (order.ID_CLIENTE && (!order.RUA || !order.BAIRRO || !order.CIDADE)) {
      const fallback = await repository.findFallbackAddress(order.ID_CLIENTE, orderId);
      order = applyFallbackAddress(order, fallback);
    }

    return mapOrder(order, { phone, items, genericEquipments, patrimonyEquipments });
  }));
}

module.exports = { listDeliveryOrders };
