'use strict';

function clean(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function mapItem(row) {
  return {
    product: clean(row.PRODUTO) || '',
    quantity: Number(row.QUANTIDADE || 0),
    unit_price: Number(row.VALOR_UNITARIO || 0),
    total: Number(row.VALOR_TOTAL || 0)
  };
}

function mapEquipment(row, hasPatrimony) {
  return {
    type: clean(row.TIPO) || '',
    description: hasPatrimony ? clean(row.DESCRICAO_EQUIP) || '' : null,
    patrimony: hasPatrimony ? clean(row.PATRIMONIO) || null : null,
    model: hasPatrimony ? clean(row.MODELO) || null : null,
    quantity: hasPatrimony ? 1 : Number(row.QUANTIDADE || 0)
  };
}

function mapOrder(order, details) {
  return {
    order_id: order.ID_ORDENS_VENDA,
    order_number: String(order.N_PEDIDO ?? ''),
    client_id: order.ID_CLIENTE,
    company_id: order.ID_EMPRESA || null,
    client_name: clean(order.NOME) || clean(order.APELIDO) || '',
    phone: clean(details.phone) || null,
    expected_delivery: order.DATA_PREV_ENTREGA || null,
    expected_return: order.DATA_PREV_RETORNO || null,
    observations: clean(order.OBS) || null,
    erp_status: clean(order.STATUS_DESCRICAO) || null,
    address: {
      street: clean(order.RUA) || '',
      number: clean(order.NUMERO) || '',
      complement: clean(order.COMPLEMENTO) || '',
      neighborhood: clean(order.BAIRRO) || '',
      city: clean(order.CIDADE) || '',
      state: clean(order.UF) || '',
      zip_code: clean(order.CEP) || ''
    },
    items: details.items.map(mapItem),
    equipments: details.patrimonyEquipments.length > 0
      ? details.patrimonyEquipments.map((row) => mapEquipment(row, true))
      : details.genericEquipments.map((row) => mapEquipment(row, false))
  };
}

module.exports = { mapOrder };
