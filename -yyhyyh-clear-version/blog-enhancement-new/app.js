const express = require('express');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const pinoHttp = require('pino-http');
const methodOverride = require('method-override');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const cookieParser = require('cookie-parser');
const routes = require('./routes');
const { globalErrorHandler } = require('./middleware/errorHandler');
const { attachUser, requireLogin } = require('./middleware/auth');
const { MONGODB_URI, SESSION_SECRET } = require('./config/env');
const logger = require('./utils/logger');

const app = express();

// HTTP 请求日志
app.use(pinoHttp({ logger }));

// 安全响应头（关闭 CSP 避免拦截内联脚本）
app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);

// Cookie 解析
app.use(cookieParser());

// Session（MongoDB 存储，7 天有效期）
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: MONGODB_URI }),
    cookie: {
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: false,
    },
  })
);

// 用户信息注入所有视图
app.use(attachUser);

// 全局限流：每个 IP 每 15 分钟最多 100 次请求
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  message: '请求过于频繁，请稍后再试。',
});
app.use(globalLimiter);

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

app.set('view engine', 'ejs');

// 强制登录：未登录只能访问 /login /register
app.use(requireLogin);

app.use('/', routes);

// 404 兜底
app.use((req, res) => {
  res.status(404).render('error', {
    message: '页面未找到',
    detail: '你访问的页面不存在',
    status: 404,
    stack: null,
  });
});

// 全局错误处理（必须在所有路由之后）
app.use(globalErrorHandler);

module.exports = app;
