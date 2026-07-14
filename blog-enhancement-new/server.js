const app = require('./app');
const { connectDB } = require('./config/db');
const { PORT } = require('./config/env');
const logger = require('./utils/logger');

connectDB().then(() => {
  app.listen(PORT, () => {
    logger.info(`Server is running at http://127.0.0.1:${PORT}/`);
  });
});
