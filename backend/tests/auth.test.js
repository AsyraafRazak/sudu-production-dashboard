const request = require('supertest');
const { createDatabase } = require('../src/db/database');
const { createApp } = require('../src/app');

describe('Auth API (/api/auth)', () => {
  let db;
  let app;

  beforeAll(async () => {
    db = await createDatabase(':memory:');
    app = createApp(db);
  });

  afterAll(() => {
    db.close();
  });

  test('POST /api/auth/login succeeds with valid demo credentials and returns JWT', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ops@sudu.ai', password: 'SuDuDemo2026!' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({
      email: 'ops@sudu.ai',
      role: 'Operations Manager',
    });
  });

  test('POST /api/auth/login rejects invalid credentials with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ops@sudu.ai', password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid/i);
  });

  test('GET /api/orders rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.status).toBe(401);
  });

  test('GET /api/auth/me validates active Bearer token', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ops@sudu.ai', password: 'SuDuDemo2026!' });

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('ops@sudu.ai');
  });
});
