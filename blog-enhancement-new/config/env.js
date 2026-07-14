require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 12399,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blog',
  SESSION_SECRET: process.env.SESSION_SECRET || 'fallback-secret-do-not-use-in-prod',
  NODE_ENV: process.env.NODE_ENV || 'development',
};
