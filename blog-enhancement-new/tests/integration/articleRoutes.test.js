// 集成测试骨架 — 待后续充实
const request = require('supertest');
const app = require('../../app');

describe('Article Routes', () => {
  it('GET /xyz 应返回 404', async () => {
    const res = await request(app).get('/xyz');
    expect(res.status).toBe(404);
  });

  it('GET /about 应返回关于页', async () => {
    const res = await request(app).get('/about');
    expect(res.status).toBe(200);
    expect(res.text).toContain('关于');
  });
});
