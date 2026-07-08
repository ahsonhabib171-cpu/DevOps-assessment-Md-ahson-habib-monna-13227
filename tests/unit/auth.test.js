const app = require('../../src/app');
const request = require('supertest');

describe('Unit / Component Test: Authentication Handler', () => {
  it('should reject request when API key is missing', async () => {
    const res = await request(app)
      .post('/api/v1/auth/verify')
      .send({});
    
    expect(res.statusCode).toEqual(401);
    expect(res.body.error).toEqual('Unauthorized');
  });

  it('should reject request when API key is invalid', async () => {
    const res = await request(app)
      .post('/api/v1/auth/verify')
      .send({ apiKey: 'invalid-token-123' });
    
    expect(res.statusCode).toEqual(401);
    expect(res.body.message).toEqual('Invalid API Key');
  });

  it('should accept request when API key is valid', async () => {
    const res = await request(app)
      .post('/api/v1/auth/verify')
      .send({ apiKey: 'secret-saas-valid-key' });
    
    expect(res.statusCode).toEqual(200);
    expect(res.body.authenticated).toBe(true);
    expect(res.body.tenantId).toEqual('t-101');
  });
});
