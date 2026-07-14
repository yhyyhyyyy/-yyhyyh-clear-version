// 骨架测试 — 待后续充实
const mongoose = require('mongoose');

describe('Article Model', () => {
  it('Schema 应该定义 title 和 description 字段', () => {
    const schema = require('../../models/Article').schema;
    expect(schema.paths.title).toBeDefined();
    expect(schema.paths.description).toBeDefined();
  });

  it('Schema 应该有 timestamps', () => {
    const schema = require('../../models/Article').schema;
    expect(schema.paths.createdAt).toBeDefined();
    expect(schema.paths.updatedAt).toBeDefined();
  });
});
