'use strict';

const { firebird } = require('../../config/firebird');

function toFirebirdDate(date) {
  const [year, month, day] = date.split('-');
  return `${month}/${day}/${year}`;
}

async function findDeliveryOrders(date, companyIds) {
  const placeholders = companyIds.map(() => '?').join(',');
  const companyFilter = companyIds.length > 0
    ? ` AND (cl.ID_EMPRESA IS NULL OR cl.ID_EMPRESA IN (${placeholders}))`
    : '';

  const sql = `
    SELECT
      ov.N_PEDIDO,
      ov.ID_ORDENS_VENDA,
      ov.ID_CLIENTE,
      cl.ID_EMPRESA,
      ov.DATA_PREV_RETORNO,
      ov.DATA_PREV_ENTREGA,
      ov.OBS,
      p.NOME,
      p.APELIDO,
      e.SIGLA AS UF,
      ci.NOME AS CIDADE,
      b.NOME AS BAIRRO,
      r.NOME AS RUA,
      ov.NUMERO,
      ov.COMPLEMENTO,
      ov.CEP,
      s.DESCRICAO AS STATUS_DESCRICAO
    FROM ORDENS_VENDA ov
    LEFT JOIN CLIENTES cl ON ov.ID_CLIENTE = cl.ID_CLIENTE
    LEFT JOIN PESSOAS p ON cl.ID_PESSOA = p.ID_PESSOA
    LEFT JOIN ESTADO e ON ov.ID_ESTADO = e.ID_ESTADO
    LEFT JOIN CIDADE ci ON ov.ID_CIDADE = ci.ID_CIDADE
    LEFT JOIN BAIRRO b ON ov.ID_BAIRRO = b.ID_BAIRRO
    LEFT JOIN RUA r ON ov.ID_RUA = r.ID_RUA
    LEFT JOIN STATUS s ON ov.ID_STATUS = s.ID_STATUS
    WHERE CAST(ov.DATA_PREV_ENTREGA AS DATE) = ?
      AND ov.ENTREGAR = 1
      AND (ov.DELETED IS NULL OR ov.DELETED = 0)
      ${companyFilter}
    ORDER BY ov.N_PEDIDO DESC
  `;

  return firebird.query(sql, [toFirebirdDate(date), ...companyIds]);
}

async function findPhoneByOrderNumber(orderNumber) {
  const sql = `
    SELECT FIRST 1 co.DESCRICAO
    FROM CONTATO co
    JOIN CLIENTES cl ON co.ID_PESSOA = cl.ID_PESSOA
    JOIN ORDENS_VENDA ov ON ov.ID_CLIENTE = cl.ID_CLIENTE
    WHERE ov.N_PEDIDO = ?
      AND co.ID_TIPO_CONTATO IN (1, 2)
    ORDER BY co.ID_TIPO_CONTATO ASC
  `;
  const rows = await firebird.query(sql, [Number(orderNumber)]);
  return rows[0]?.DESCRICAO || null;
}

function findItems(orderId) {
  return firebird.query(`
    SELECT
      pr.DESCRICAO AS PRODUTO,
      iov.QTDE_PEDIDA AS QUANTIDADE,
      iov.PRECO_UNIT AS VALOR_UNITARIO,
      iov.VALOR_ITEM AS VALOR_TOTAL
    FROM ITENS_ORDENS_VENDA iov
    JOIN PRODUTOS pr ON iov.ID_PRODUTO = pr.ID_PRODUTOS
    WHERE iov.ID_ORDENS_VENDA = ?
      AND (iov.DELETED IS NULL OR iov.DELETED = 0)
  `, [orderId]);
}

function findGenericEquipments(orderId) {
  return firebird.query(`
    SELECT te.DESCRICAO AS TIPO, eov.QTDE AS QUANTIDADE
    FROM EQUIP_ORDENS_VENDA eov
    JOIN TIPO_EQUIPAMENTO te ON eov.ID_TIPO_EQUIPAMENTO = te.ID_TIPO_EQUIPAMENTO
    WHERE eov.ID_ORDENS_VENDA = ?
      AND (eov.DELETED IS NULL OR eov.DELETED = 0)
  `, [orderId]);
}

function findPatrimonyEquipments(orderId) {
  return firebird.query(`
    SELECT
      te.DESCRICAO AS TIPO,
      e.DESCRICAO AS DESCRICAO_EQUIP,
      e.PATRIMONIO,
      e.MODELO
    FROM FATURAMENTO f
    JOIN EQUIP_FATURAMENTOS ef ON ef.ID_FATURAMENTO = f.ID_FATURAMENTO
    JOIN EQUIPAMENTOS e ON e.ID_EQUIPAMENTO = ef.ID_EQUIPAMENTO
    JOIN TIPO_EQUIPAMENTO te ON te.ID_TIPO_EQUIPAMENTO = e.ID_TIPO_EQUIPAMENTO
    WHERE f.ID_ORDENS_VENDA = ?
      AND (f.DELETED IS NULL OR f.DELETED = 0)
      AND (ef.DELETED IS NULL OR ef.DELETED = 0)
      AND (e.DELETED IS NULL OR e.DELETED = 0)
  `, [orderId]);
}

async function findFallbackAddress(clientId, orderId) {
  const rows = await firebird.query(`
    SELECT FIRST 1
      ov2.NUMERO,
      ov2.COMPLEMENTO,
      ov2.CEP,
      e2.SIGLA AS UF,
      c2.NOME AS CIDADE,
      b2.NOME AS BAIRRO,
      r2.NOME AS RUA
    FROM ORDENS_VENDA ov2
    LEFT JOIN ESTADO e2 ON ov2.ID_ESTADO = e2.ID_ESTADO
    LEFT JOIN CIDADE c2 ON ov2.ID_CIDADE = c2.ID_CIDADE
    LEFT JOIN BAIRRO b2 ON ov2.ID_BAIRRO = b2.ID_BAIRRO
    LEFT JOIN RUA r2 ON ov2.ID_RUA = r2.ID_RUA
    WHERE ov2.ID_CLIENTE = ?
      AND ov2.ID_ORDENS_VENDA <> ?
      AND (ov2.DELETED IS NULL OR ov2.DELETED = 0)
      AND ov2.ID_RUA IS NOT NULL
    ORDER BY ov2.DATE_CAD DESC
  `, [clientId, orderId]);
  return rows[0] || null;
}

module.exports = {
  findDeliveryOrders,
  findPhoneByOrderNumber,
  findItems,
  findGenericEquipments,
  findPatrimonyEquipments,
  findFallbackAddress
};
