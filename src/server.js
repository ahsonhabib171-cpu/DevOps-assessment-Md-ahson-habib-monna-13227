const app = require('./app');
const logger = require('./logger');

const PORT = process.env.PORT || 8080;

const server = app.listen(PORT, () => {
  logger.info(`CloudScale SaaS microservice listening on port ${PORT}`);
});

// Graceful shutdown handler.
// ECS/Kubernetes send SIGTERM before removing a task from the load balancer.
// Draining in-flight connections here is what makes rolling and canary
// deployments genuinely zero-downtime rather than merely quick.
const gracefulShutdown = (signal) => {
  logger.warn(`Received ${signal}. Draining active connections before exit...`);

  server.close(() => {
    logger.info('HTTP server closed cleanly. Exiting process.');
    process.exit(0);
  });

  // Safety valve: never hang a deployment for more than 10 seconds.
  setTimeout(() => {
    logger.error('Forced termination: connection drain exceeded 10s timeout.');
    process.exit(1);
  }, 10000).unref();
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

module.exports = server;
