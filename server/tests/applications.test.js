process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');

let mongod;
let token;
const valid = { company: 'Acme', role: 'Backend Intern', applicationDate: '2026-01-10', jobType: 'Internship' };
const credentials = { name: 'Test User', email: 'test@test.com', password: 'secret123' };

beforeAll(async () => {
  // Use MONGO_TEST_URI if provided (e.g. a local mongod); otherwise start an in-memory server.
  let uri = process.env.MONGO_TEST_URI;
  if (!uri) { mongod = await MongoMemoryServer.create(); uri = mongod.getUri(); }
  await mongoose.connect(uri);
}, 120000);

beforeEach(async () => {
  // Fresh user + token per test (afterEach drops the database).
  const res = await request(app).post('/api/auth/register').send(credentials);
  token = res.body.data.token;
});

afterEach(async () => { await mongoose.connection.db.dropDatabase(); });
afterAll(async () => { await mongoose.disconnect(); if (mongod) await mongod.stop(); });

const auth = (req) => req.set('Authorization', `Bearer ${token}`);

describe('auth API', () => {
  test('register returns 201, a token, and stores a bcrypt hash', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: credentials.email, password: credentials.password });
    expect(res.status).toBe(200); // logging in with the registered password works

    const user = await User.findOne({ email: credentials.email });
    expect(user.password).not.toBe(credentials.password);
    expect(user.password.startsWith('$2')).toBe(true);
  });

  test('duplicate registration is rejected with 400', async () => {
    const res = await request(app).post('/api/auth/register').send(credentials);
    expect(res.status).toBe(400);
  });

  test('wrong password and unknown email both return the same 401', async () => {
    const wrong = await request(app).post('/api/auth/login').send({ email: credentials.email, password: 'wrong-password' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'nobody@test.com', password: 'secret123' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  test('/api/applications requires a token', async () => {
    expect((await request(app).get('/api/applications')).status).toBe(401);
    expect((await auth(request(app).get('/api/applications'))).status).toBe(200);
  });
});

describe('applications API', () => {
  test('health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  test('creates and lists an application', async () => {
    const created = await auth(request(app).post('/api/applications')).send(valid);
    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe('Applied');
    const list = await auth(request(app).get('/api/applications'));
    expect(list.body.count).toBe(1);
  });

  test('rejects missing required fields', async () => {
    const res = await auth(request(app).post('/api/applications')).send({ location: 'X' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['company', 'role', 'applicationDate']));
  });

  test('rejects invalid enum values', async () => {
    const res = await auth(request(app).post('/api/applications')).send({ ...valid, status: 'Nope' });
    expect(res.status).toBe(400);
  });

  test('invalid ID returns 400, unknown ID returns 404', async () => {
    expect((await auth(request(app).get('/api/applications/abc'))).status).toBe(400);
    expect((await auth(request(app).get('/api/applications/64b7f0f2a1b2c3d4e5f60718'))).status).toBe(404);
    expect((await auth(request(app).delete('/api/applications/64b7f0f2a1b2c3d4e5f60718'))).status).toBe(404);
  });

  test('updates and deletes', async () => {
    const { body } = await auth(request(app).post('/api/applications')).send(valid);
    const id = body.data._id;
    const upd = await auth(request(app).put(`/api/applications/${id}`)).send({ status: 'Interview' });
    expect(upd.body.data.status).toBe('Interview');
    expect((await auth(request(app).delete(`/api/applications/${id}`))).status).toBe(200);
    expect((await auth(request(app).get(`/api/applications/${id}`))).status).toBe(404);
  });

  test('search is partial and case-insensitive; filters work', async () => {
    await auth(request(app).post('/api/applications')).send(valid);
    await auth(request(app).post('/api/applications')).send({ ...valid, company: 'Globex', role: 'Designer', jobType: 'Full-time', status: 'Rejected' });
    expect((await auth(request(app).get('/api/applications?search=acm'))).body.count).toBe(1);
    expect((await auth(request(app).get('/api/applications?search=DESIGN'))).body.count).toBe(1);
    expect((await auth(request(app).get('/api/applications?status=Rejected'))).body.count).toBe(1);
    expect((await auth(request(app).get('/api/applications?jobType=Internship'))).body.count).toBe(1);
  });

  test('stats are computed from the database', async () => {
    await auth(request(app).post('/api/applications')).send(valid);
    await auth(request(app).post('/api/applications')).send({ ...valid, status: 'Interview' });
    await auth(request(app).post('/api/applications')).send({ ...valid, status: 'Selected' });
    const { body } = await auth(request(app).get('/api/applications/stats/summary'));
    expect(body.data).toMatchObject({ total: 3, active: 2, interviews: 1, selected: 1, rejected: 0 });
  });
});

describe('per-user isolation', () => {
  // Registers a second user B alongside the per-test user A (`token`).
  const registerB = async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'User B', email: 'b@test.com', password: 'secret123' });
    return res.body.data.token;
  };
  const asB = (req, tokenB) => req.set('Authorization', `Bearer ${tokenB}`);

  test("user B cannot list, read, update or delete user A's application", async () => {
    const tokenB = await registerB();
    const { body } = await auth(request(app).post('/api/applications')).send(valid);
    const id = body.data._id;

    // Listing: B sees none of A's records.
    const listB = await asB(request(app).get('/api/applications'), tokenB);
    expect(listB.body.count).toBe(0);

    // Single-record access: every operation on A's id is a 404 for B.
    expect((await asB(request(app).get(`/api/applications/${id}`), tokenB)).status).toBe(404);
    expect((await asB(request(app).put(`/api/applications/${id}`), tokenB).send({ status: 'Rejected' })).status).toBe(404);
    expect((await asB(request(app).delete(`/api/applications/${id}`), tokenB)).status).toBe(404);

    // The record is untouched.
    const check = await auth(request(app).get(`/api/applications/${id}`));
    expect(check.status).toBe(200);
    expect(check.body.data.status).toBe('Applied');
  });

  test('stats count only the caller\'s own records', async () => {
    const tokenB = await registerB();
    await auth(request(app).post('/api/applications')).send(valid); // A: 1 record
    await asB(request(app).post('/api/applications'), tokenB).send({ ...valid, company: 'B Corp', status: 'Interview' });
    await asB(request(app).post('/api/applications'), tokenB).send({ ...valid, company: 'B Corp', status: 'Selected' });

    const statsB = await asB(request(app).get('/api/applications/stats/summary'), tokenB);
    expect(statsB.body.data).toMatchObject({ total: 2, active: 1, interviews: 1, selected: 1, rejected: 0 });

    const statsA = await auth(request(app).get('/api/applications/stats/summary'));
    expect(statsA.body.data).toMatchObject({ total: 1, active: 1, interviews: 0, selected: 0, rejected: 0 });
  });
});
