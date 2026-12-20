const request = require('supertest');
const { createDatabase } = require('../src/db/database');
const { seedDatabaseIfEmpty } = require('../src/db/seed');
const { createApp } = require('../src/app');

describe('Production Orders API (/api/orders)', () => {
  let db;
  let app;
  let token;

  beforeEach(async () => {
    db = await createDatabase(':memory:');
    seedDatabaseIfEmpty(db);
    app = createApp(db);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ops@sudu.ai', password: 'SuDuDemo2026!' });
    token = loginRes.body.token;
  });

  afterEach(() => {
    db.close();
  });

  test('GET /api/orders returns paginated orders with priority scores and KPI summary', async () => {
    const res = await request(app)
      .get('/api/orders?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(10);
    expect(res.body.pagination).toMatchObject({
      page: 1,
      limit: 10,
      totalItems: 25,
      totalPages: 3,
      hasNextPage: true,
      hasPrevPage: false,
    });
    expect(res.body.summary.total).toBe(25);
    expect(res.body.data[0].priority).toHaveProperty('score');
    expect(res.body.data[0].priority).toHaveProperty('level');
    expect(res.body.data[0].priority.score).toBeGreaterThanOrEqual(
      res.body.data[1].priority.score
    );
  });

  test('GET /api/orders supports search and status filtering', async () => {
    const res = await request(app)
      .get('/api/orders?status=Completed&search=Ethernet')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].productName).toContain('Ethernet');
    expect(res.body.data[0].status).toBe('Completed');
  });

  test('POST /api/orders creates a validated order with computed priority', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productName: 'Precision Optical Alignment Jig',
        quantity: 450,
        dueDate: '2026-12-21',
      });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      productName: 'Precision Optical Alignment Jig',
      quantity: 450,
      status: 'Pending',
      dueDate: '2026-12-21',
    });
    expect(res.body.data.orderCode).toMatch(/^ORD-\d+$/);
    expect(res.body.data.priority.score).toBeGreaterThan(0);
  });

  test('POST /api/orders rejects invalid inputs with 400 and field-level details', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productName: '',
        quantity: -5,
        dueDate: '2026-02-31',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed.');
    expect(res.body.details).toHaveLength(3);
  });

  test('PATCH /api/orders/:id cycles status and supports explicit status updates', async () => {
    const createRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        productName: 'Turbine Blade Fixture',
        quantity: 120,
        dueDate: '2026-12-28',
      });

    const orderId = createRes.body.data.id;

    // Cycle Pending -> In Progress
    const step1 = await request(app)
      .patch(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(step1.status).toBe(200);
    expect(step1.body.data.status).toBe('In Progress');

    // Explicit update -> Completed
    const step2 = await request(app)
      .patch(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Completed' });
    expect(step2.status).toBe(200);
    expect(step2.body.data.status).toBe('Completed');
    expect(step2.body.data.priority.score).toBe(0);
    expect(step2.body.data.priority.level).toBe('Done');
  });

  test('PATCH /api/orders/:id returns 404 for non-existent ID and 400 for invalid status', async () => {
    const notFoundRes = await request(app)
      .patch('/api/orders/99999')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'In Progress' });
    expect(notFoundRes.status).toBe(404);

    const badStatusRes = await request(app)
      .patch('/api/orders/1')
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Cancelled' });
    expect(badStatusRes.status).toBe(400);
  });
});
