const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'cloudscale-saas-api', environment: process.env.NODE_ENV || 'development' },
  // Silenced during automated test runs so CI output stays readable;
  // every other environment emits structured JSON to stdout for collection.
  silent: process.env.NODE_ENV === 'test',
  transports: [
    new winston.transports.Console()
  ]
});

module.exports = logger;
