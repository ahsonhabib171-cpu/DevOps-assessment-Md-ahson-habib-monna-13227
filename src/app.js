const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const client = require('prom-client');
const logger = require('./logger');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Prometheus Metrics Setup
const collectDefaultMetrics = client.collectDefaultMetrics;
collectDefaultMetrics({ prefix: 'saas_app_' });

const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5, 5]
});

// Middleware for request logging and latency measurement
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestDurationMicroseconds
      .labels(req.method, req.route ? req.route.path : req.path, res.statusCode)
      .observe(duration);

    logger.info({
      message: 'HTTP Request Completed',
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: duration * 1000,
      clientIp: req.ip
    });
  });
  next();
});

// Liveness Probe Endpoint
app.get('/healthz', (req, res) => {
  res.status(200).json({ status: 'HEALTHY', timestamp: new Date().toISOString() });
});

// Readiness Probe Endpoint
app.get('/readyz', (req, res) => {
  // In production, verify database & redis pool connectivity
  const dbConnected = true; 
  if (dbConnected) {
    res.status(200).json({ status: 'READY', database: 'connected' });
  } else {
    res.status(503).json({ status: 'UNAVAILABLE', error: 'Database unreachable' });
  }
});

// Prometheus Metrics Endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});

// SaaS Tenant API Routes
app.get('/api/v1/tenants', (req, res) => {
  res.status(200).json({
    tenants: [
      { id: 't-101', name: 'Acme Corp', tier: 'enterprise', status: 'active' },
      { id: 't-102', name: 'Nexus Innovations', tier: 'growth', status: 'active' }
    ]
  });
});

app.post('/api/v1/auth/verify', (req, res) => {
  const { apiKey } = req.body;
  if (!apiKey || apiKey !== 'secret-saas-valid-key') {
    return res.status(401).json({ error: 'Unauthorized', message: 'Invalid API Key' });
  }
  return res.status(200).json({ authenticated: true, tenantId: 't-101', role: 'admin' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  logger.error('Unhandled Application Exception', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'InternalServerError', message: 'An unexpected error occurred.' });
});

module.exports = app;
