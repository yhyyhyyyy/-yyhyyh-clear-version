/**
 * 包裹异步路由处理器，自动捕获 rejected promise 并转发给错误处理中间件
 */
function wrapAsync(fn) {
  return function (req, res, next) {
    fn(req, res, next).catch(next);
  };
}

/**
 * 全局错误处理中间件
 */
const logger = require('../utils/logger');

function globalErrorHandler(err, req, res, next) {
  logger.error('错误:', err.message);
  if (process.env.NODE_ENV === 'development') {
    logger.error(err.stack);
  }

  // Mongoose 文档验证错误
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).render('error', {
      message: '数据验证失败',
      detail: messages.join('; '),
      status: 400,
      stack: process.env.NODE_ENV === 'development' ? err.stack : null,
    });
  }

  // Mongoose CastError（无效的 ObjectId 等）
  if (err.name === 'CastError') {
    return res.status(404).render('error', {
      message: '资源不存在',
      detail: '提供的 ID 格式无效',
      status: 404,
      stack: process.env.NODE_ENV === 'development' ? err.stack : null,
    });
  }

  // MongoDB 重复键错误
  if (err.code === 11000) {
    return res.status(409).render('error', {
      message: '数据已存在',
      detail: '该记录与已有数据冲突',
      status: 409,
      stack: process.env.NODE_ENV === 'development' ? err.stack : null,
    });
  }

  // 默认 500
  const status = err.status || err.statusCode || 500;
  res.status(status).render('error', {
    message: status === 500 ? '服务器内部错误' : err.message,
    detail: process.env.NODE_ENV === 'development' ? err.message : '请稍后再试',
    status,
    stack: process.env.NODE_ENV === 'development' ? err.stack : null,
  });
}

module.exports = { wrapAsync, globalErrorHandler };
