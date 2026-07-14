const pino = require('pino');
const { NODE_ENV } = require('../config/env');

const logger =
  NODE_ENV === 'development'
    ? pino({
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, translateTime: 'HH:MM:ss' },
        },
        level: 'debug',
      })
    : pino({ level: 'info' });

module.exports = logger;
