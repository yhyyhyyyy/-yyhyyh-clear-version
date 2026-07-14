const mongoose = require('mongoose');
const { MONGODB_URI } = require('./env');
const logger = require('../utils/logger');

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 2000;

async function connectDB(retryCount = 0) {
  mongoose.connection.on('error', (err) => {
    logger.error('MongoDB 连接错误:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB 连接断开');
  });

  try {
    await mongoose.connect(MONGODB_URI);
    logger.info('MongoDB 连接成功:', MONGODB_URI);
  } catch (err) {
    logger.error('MongoDB 初始连接失败:', err.message);

    if (retryCount < MAX_RETRIES) {
      const delay = RETRY_DELAY_MS * Math.pow(2, retryCount);
      logger.info(`将在 ${delay / 1000} 秒后进行第 ${retryCount + 1} 次重试...`);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return connectDB(retryCount + 1);
    }

    logger.error(`已重试 ${MAX_RETRIES} 次，仍然无法连接 MongoDB，退出程序`);
    process.exit(1);
  }
}

module.exports = { connectDB };
