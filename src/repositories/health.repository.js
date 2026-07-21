'use strict';

const { firebird } = require('../config/firebird');

async function checkErp() {
  const rows = await firebird.query('SELECT 1 AS OK FROM RDB$DATABASE');
  return Array.isArray(rows) && Number(rows[0]?.OK) === 1;
}

module.exports = { checkErp };
