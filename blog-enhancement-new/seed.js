const mongoose = require('mongoose');
const { MONGODB_URI } = require('./config/env');
const User = require('./models/User');
const logger = require('./utils/logger');

async function seed() {
  await mongoose.connect(MONGODB_URI);

  const existing = await User.findOne({ username: 'admin' });
  if (existing) {
    logger.info('管理员账号已存在');
  } else {
    await User.create({ username: 'admin', password: 'admin123', role: 'admin' });
    logger.info('已创建管理员账号：admin / admin123');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  logger.error(err.message);
  process.exit(1);
});
