'use strict';

const { env } = require('./src/config/env');
const { logger } = require('./src/utils/logger');
const { createApp } = require('./src/app');

const app = createApp();
const server = app.listen(env.PORT, '0.0.0.0', () => {
  logger.info({ port: env.PORT, environment: env.NODE_ENV }, 'ERP API V2 iniciada');
});

function shutdown(signal) {
  logger.info({ signal }, 'Encerrando ERP API V2');
  server.close((error) => {
    if (error) {
      logger.error({ err: error }, 'Erro ao encerrar servidor');
      process.exit(1);
    }
    process.exit(0);
  });

  setTimeout(() => process.exit(1), 10000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error({ err: reason }, 'Promise rejeitada sem tratamento');
});
process.on('uncaughtException', (error) => {
  logger.fatal({ err: error }, 'Exceção não tratada');
  process.exit(1);
});
