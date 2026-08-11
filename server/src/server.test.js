// Minimal smoke test for CI - does not require a live database.
const request = require('supertest');

// Avoid connecting to a real DB during this test run
jest.mock('./config/db', () => jest.fn());

const app = require('./server');

describe('Health check', () => {
  it('GET /health returns 200 and status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
