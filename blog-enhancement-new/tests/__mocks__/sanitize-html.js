// Mock sanitize-html（它是 ESM 模块，Jest CommonJS 无法直接加载）
module.exports = function sanitizeHtml(html) {
  return html || '';
};
module.exports.default = module.exports;
