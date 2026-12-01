import request from 'supertest';
import { app } from '../app';

describe('Tenant Isolation & Health Tests', () => {
  it('should return 200 OK from health check endpoint', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('flowops-api');
  });

  it('should reject unauthenticated requests to protected endpoints with 401', async () => {
    const res = await request(app).get('/api/v1/projects');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('should reject requests without tenant headers or unauthenticated sessions', async () => {
    const res = await request(app).get('/api/v1/organizations/current');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
