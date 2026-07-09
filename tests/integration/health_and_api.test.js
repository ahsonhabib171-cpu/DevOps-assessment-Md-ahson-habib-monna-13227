const request = require('supertest');
const app = require('../../src/app');

describe('Integration Test Suite: Health Probes & Observability', () => {
  it('GET /healthz returns 200 OK and status HEALTHY', async () => {
    const res = await request(app).get('/healthz');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('HEALTHY');
    expect(res.body).toHaveProperty('timestamp');
  });

  it('GET /readyz returns 200 OK with database connection status', async () => {
    const res = await request(app).get('/readyz');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('READY');
    expect(res.body.database).toEqual('connected');
  });

  it('GET /metrics exposes Prometheus formatted metrics', async () => {
    const res = await request(app).get('/metrics');
    expect(res.statusCode).toEqual(200);
    expect(res.headers['content-type']).toContain('text/plain');
    expect(res.text).toContain('saas_app_');
    expect(res.text).toContain('http_request_duration_seconds');
  });

  it('GET /api/v1/tenants returns active tenant list', async () => {
    const res = await request(app).get('/api/v1/tenants');
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body.tenants)).toBe(true);
    expect(res.body.tenants.length).toBeGreaterThanOrEqual(1);
  });
});
