process.env.NODE_ENV = 'test';
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
const valid = { company: 'Acme', role: 'Backend Intern', applicationDate: '2026-01-10', jobType: 'Internship' };

beforeAll(async () => {
  // Use MONGO_TEST_URI if provided (e.g. a local mongod); otherwise start an in-memory server.
  let uri = process.env.MONGO_TEST_URI;
  if (!uri) { mongod = await MongoMemoryServer.create(); uri = mongod.getUri(); }
  await mongoose.connect(uri);
}, 120000);
afterEach(async () => { await mongoose.connection.db.dropDatabase(); });
afterAll(async () => { await mongoose.disconnect(); if (mongod) await mongod.stop(); });

describe('applications API', () => {
  test('health check', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });

  test('creates and lists an application', async () => {
    const created = await request(app).post('/api/applications').send(valid);
    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe('Applied');
    const list = await request(app).get('/api/applications');
    expect(list.body.count).toBe(1);
  });

  test('rejects missing required fields', async () => {
    const res = await request(app).post('/api/applications').send({ location: 'X' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['company', 'role', 'applicationDate']));
  });

  test('rejects invalid enum values', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, status: 'Nope' });
    expect(res.status).toBe(400);
  });

  test('invalid ID returns 400, unknown ID returns 404', async () => {
    expect((await request(app).get('/api/applications/abc')).status).toBe(400);
    expect((await request(app).get('/api/applications/64b7f0f2a1b2c3d4e5f60718')).status).toBe(404);
    expect((await request(app).delete('/api/applications/64b7f0f2a1b2c3d4e5f60718')).status).toBe(404);
  });

  test('updates and deletes', async () => {
    const { body } = await request(app).post('/api/applications').send(valid);
    const id = body.data._id;
    const upd = await request(app).put(`/api/applications/${id}`).send({ status: 'Interview' });
    expect(upd.body.data.status).toBe('Interview');
    expect((await request(app).delete(`/api/applications/${id}`)).status).toBe(200);
    expect((await request(app).get(`/api/applications/${id}`)).status).toBe(404);
  });

  test('search is partial and case-insensitive; filters work', async () => {
    await request(app).post('/api/applications').send(valid);
    await request(app).post('/api/applications').send({ ...valid, company: 'Globex', role: 'Designer', jobType: 'Full-time', status: 'Rejected' });
    expect((await request(app).get('/api/applications?search=acm')).body.count).toBe(1);
    expect((await request(app).get('/api/applications?search=DESIGN')).body.count).toBe(1);
    expect((await request(app).get('/api/applications?status=Rejected')).body.count).toBe(1);
    expect((await request(app).get('/api/applications?jobType=Internship')).body.count).toBe(1);
  });

  test('stats are computed from the database', async () => {
    await request(app).post('/api/applications').send(valid);
    await request(app).post('/api/applications').send({ ...valid, status: 'Interview' });
    await request(app).post('/api/applications').send({ ...valid, status: 'Selected' });
    const { body } = await request(app).get('/api/applications/stats/summary');
    expect(body.data).toMatchObject({ total: 3, active: 2, interviews: 1, selected: 1, rejected: 0 });
  });
});
