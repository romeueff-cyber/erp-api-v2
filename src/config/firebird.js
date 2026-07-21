'use strict';

const Firebird = require('node-firebird');
const { env } = require('./env');
const { AppError } = require('../errors/app-error');

const options = Object.freeze({
  host: env.FIREBIRD_HOST,
  port: env.FIREBIRD_PORT,
  database: env.FIREBIRD_DATABASE,
  user: env.FIREBIRD_USER,
  password: env.FIREBIRD_PASSWORD,
  lowercase_keys: false,
  role: null,
  pageSize: 4096,
  charset: env.FIREBIRD_CHARSET
});

function attach() {
  return new Promise((resolve, reject) => {
    Firebird.attach(options, (error, db) => {
      if (error) {
        reject(new AppError('ERP_CONNECTION_FAILED', 'Não foi possível conectar ao ERP.', 503, true, error));
        return;
      }
      resolve(db);
    });
  });
}

function queryDb(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.query(sql, params, (error, rows) => {
      if (error) {
        reject(new AppError('ERP_QUERY_FAILED', 'Não foi possível consultar o ERP.', 502, true, error));
        return;
      }
      resolve(rows);
    });
  });
}

async function query(sql, params = []) {
  const db = await attach();
  try {
    return await queryDb(db, sql, params);
  } finally {
    try { db.detach(); } catch (_) { /* conexão já encerrada */ }
  }
}

module.exports = { firebird: { options, attach, query, queryDb } };
