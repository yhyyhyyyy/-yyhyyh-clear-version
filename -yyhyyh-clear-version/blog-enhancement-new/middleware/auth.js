const User = require('../models/User');

// 所有页面共享当前用户信息
function attachUser(req, res, next) {
  res.locals.currentUser = null;
  req.user = null;
  if (req.session && req.session.userId) {
    User.findById(req.session.userId)
      .then((user) => {
        res.locals.currentUser = user;
        req.user = user;
        next();
      })
      .catch(() => next());
  } else {
    next();
  }
}

// 需要管理员权限
function requireAdmin(req, res, next) {
  if (req.session && req.session.userId) {
    User.findById(req.session.userId).then((user) => {
      if (user && user.role === 'admin') {
        req.user = user;
        return next();
      }
      res.status(403).render('error', {
        message: '权限不足',
        detail: '仅管理员可执行此操作',
        status: 403,
        stack: null,
      });
    });
  } else {
    req.session.returnTo = req.originalUrl;
    res.redirect('/login');
  }
}

// 强制登录：未登录用户只能访问登录/注册页
function requireLogin(req, res, next) {
  const publicPaths = ['/login', '/register', '/logout'];
  if (publicPaths.includes(req.path)) {
    return next();
  }
  if (!req.session || !req.session.userId) {
    req.session.returnTo = req.originalUrl;
    return res.redirect('/login');
  }
  next();
}

module.exports = { attachUser, requireAdmin, requireLogin };
