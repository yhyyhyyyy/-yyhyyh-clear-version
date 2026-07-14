const Article = require('../models/Article');
const Comment = require('../models/Comment');
const { wrapAsync } = require('../middleware/errorHandler');
const { sanitizeContent } = require('../utils/sanitize');
const logger = require('../utils/logger');

// 获取标签云数据
async function getTagsCloud() {
  const result = await Article.aggregate([
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 15 },
  ]);
  return result.map((t) => ({ name: t._id, count: t.count }));
}

async function getSidebarData() {
  const [articleCount, commentCount, tags] = await Promise.all([
    Article.countDocuments(),
    Comment.countDocuments(),
    getTagsCloud(),
  ]);
  return { articleCount, commentCount, tags };
}

exports.likeArticle = wrapAsync(async (req, res) => {
  const userId = req.user._id;
  const article = await Article.findOne({ _id: req.params.id });
  if (!article) return res.json({ liked: false, likes: 0 });

  // 兼容旧数据：likes 是数字时转为空数组
  if (!Array.isArray(article.likes)) {
    article.likes = [];
    await article.save();
  }

  const index = article.likes.findIndex(id => id.toString() === userId.toString());
  if (index === -1) {
    // 未点赞 → 点赞
    article.likes.push(userId);
    await article.save();
    res.json({ liked: true, likes: article.likes.length });
  } else {
    // 已点赞 → 取消点赞
    article.likes.splice(index, 1);
    await article.save();
    res.json({ liked: false, likes: article.likes.length });
  }
});

exports.showLogin = (req, res) => {
  res.render('login', { error: null });
};

exports.showRegister = (req, res) => {
  res.render('register', { error: null });
};

exports.register = wrapAsync(async (req, res) => {
  const User = require('../models/User');
  const { username, password, confirmPassword } = req.body;

  if (!username || !password) {
    return res.render('register', { error: '用户名和密码不能为空' });
  }
  if (password !== confirmPassword) {
    return res.render('register', { error: '两次输入的密码不一致' });
  }
  if (password.length < 4) {
    return res.render('register', { error: '密码至少需要4个字符' });
  }

  const existing = await User.findOne({ username });
  if (existing) {
    return res.render('register', { error: '该用户名已被注册' });
  }

  const user = new User({ username, password, role: 'user' });
  await user.save();
  logger.info('新用户注册:', username);

  // 注册后自动登录
  req.session.userId = user._id;
  res.redirect('/');
});

exports.login = wrapAsync(async (req, res) => {
  const User = require('../models/User');
  const user = await User.findOne({ username: req.body.username });
  if (!user || !(await user.comparePassword(req.body.password))) {
    return res.render('login', { error: '用户名或密码错误' });
  }
  req.session.userId = user._id;
  const returnTo = req.session.returnTo || '/';
  delete req.session.returnTo;
  res.redirect(returnTo);
});

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
};

// 关注动态
exports.followingFeed = wrapAsync(async (req, res) => {
  const User = require('../models/User');
  const me = await User.findById(req.user._id);
  const followingIds = me.following || [];

  const followedUsers = await User.find({ _id: { $in: followingIds } }).lean();
  const followedUsernames = followedUsers.map(u => u.username);
  const feedArticles = followedUsernames.length > 0
    ? await Article.find({ author: { $in: followedUsernames } }).sort({ createdAt: -1 }).limit(20).lean()
    : [];

  for (const a of feedArticles) {
    a.commentCount = await Comment.countDocuments({ article: a._id });
  }

  res.render('feed', { articles: feedArticles, followingCount: followingIds.length });
});

// 关注/取关
exports.followUser = wrapAsync(async (req, res) => {
  const User = require('../models/User');
  const targetId = req.params.id;
  const me = await User.findById(req.user._id);

  if (!me.following.includes(targetId)) {
    me.following.push(targetId);
    await me.save();
  }
  res.redirect(req.get('Referrer') || '/users');
});

exports.unfollowUser = wrapAsync(async (req, res) => {
  const User = require('../models/User');
  const targetId = req.params.id;
  const me = await User.findById(req.user._id);

  me.following = me.following.filter(id => id.toString() !== targetId.toString());
  await me.save();
  res.redirect(req.get('Referrer') || '/users');
});

// 发现用户
exports.listUsers = wrapAsync(async (req, res) => {
  const User = require('../models/User');
  const keyword = req.query.keyword || '';
  const query = keyword ? { username: { $regex: keyword, $options: 'i' } } : {};
  const users = await User.find(query).lean();
  const me = await User.findById(req.user._id);
  res.render('users', {
    users,
    keyword,
    followingIds: me.following.map(id => id.toString()),
  });
});

// 查看他人主页
exports.viewUser = wrapAsync(async (req, res) => {
  const User = require('../models/User');
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) return res.redirect('/users');

  const me = await User.findById(req.user._id);
  const isMe = targetUser._id.toString() === req.user._id.toString();
  const isFollowing = me.following.some(id => id.toString() === targetUser._id.toString());

  // 目标用户的文章
  const userArticles = await Article.find({ author: targetUser.username }).sort({ createdAt: -1 }).lean();

  // 目标用户的粉丝数
  const followersCount = await User.countDocuments({ following: targetUser._id });

  res.render('user', {
    targetUser,
    isMe,
    isFollowing,
    userArticles,
    followersCount,
    followingCount: targetUser.following.length,
  });
});

exports.profilePage = wrapAsync(async (req, res) => {
  const username = req.user ? req.user.username : '';

  // 本人发表的文章
  const myArticles = await Article.find({ author: username }).sort({ createdAt: -1 }).lean();

  // 本人发表的文章数
  const myArticleCount = myArticles.length;

  // 本人发表的文章总阅读量
  const myViews = myArticles.reduce((sum, a) => sum + (a.views || 0), 0);

  // 本人发表的文章总获赞数
  const myLikes = myArticles.reduce((sum, a) => sum + (Array.isArray(a.likes) ? a.likes.length : 0), 0);

  // 本人点赞过的文章（likes 数组包含当前用户 ID）
  const likedArticles = await Article.find({
    likes: req.user._id,
  }).sort({ createdAt: -1 }).lean();

  // 本人发表的评论和回复
  const myComments = await Comment.find({ nickname: username }).sort({ createdAt: -1 }).lean();

  // 关注数和粉丝数
  const User = require('../models/User');
  const me = await User.findById(req.user._id);
  const myFollowingCount = me.following.length;
  const myFollowersCount = await User.countDocuments({ following: req.user._id });

  // 站点总数（仍保留）
  const siteArticleCount = await Article.countDocuments();
  const siteCommentCount = await Comment.countDocuments();

  res.render('profile', {
    myFollowingCount,
    myFollowersCount,
    myArticles,
    myArticleCount,
    myViews,
    myLikes,
    likedArticles,
    myComments,
    siteArticleCount,
    siteCommentCount,
  });
});

exports.getImages = (req, res) => {
  const fs = require('fs');
  const path = require('path');
  const dir = path.join(__dirname, '..', 'public', 'images');
  try {
    const files = fs.readdirSync(dir).filter((f) => /\.(jpg|jpeg|png|gif|webp)$/i.test(f));
    res.json(files);
  } catch {
    res.json([]);
  }
};

exports.getBannerImages = (req, res) => {
  const fs = require('fs');
  const path = require('path');
  const dir = path.join(__dirname, '..', 'public', 'f');
  try {
    const files = fs.readdirSync(dir).filter((f) => /\.(jpg|jpeg|png|gif|webp)$/i.test(f));
    res.json(files);
  } catch {
    res.json([]);
  }
};

exports.tutorialPage = (req, res) => {
  res.render('tutorial');
};

exports.aboutPage = (req, res) => {
  res.render('about');
};

exports.newArticlePage = wrapAsync(async (req, res) => {
  const sidebar = await getSidebarData();
  res.render('new', sidebar);
});

exports.homePage = wrapAsync(async (req, res) => {
  const now = new Date();
  const greeting = now.getHours() < 12 ? '早上好！' : '下午好！';
  const articleCount = await Article.countDocuments();
  const commentCount = await Comment.countDocuments();
  const recentArticles = await Article.find()
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();
  for (const a of recentArticles) {
    a.commentCount = await Comment.countDocuments({ article: a._id });
  }
  res.render('hello', {
    dynamic_text: greeting,
    articleCount: articleCount,
    commentCount: commentCount,
    articles: recentArticles,
  });
});

exports.createArticle = wrapAsync(async (req, res) => {
  const newTitle = req.body.title;
  const newDescription = req.body.description;
  const newContent = sanitizeContent(req.body.content || '');
  const newTags = (req.body.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  let article = await Article.findOne({ title: newTitle });
  if (article == null) {
    // 如果用户已登录，记录作者用户名
    const authorName = (req.user && req.user.username) || '';
    article = new Article({
      title: newTitle,
      description: newDescription,
      content: newContent,
      tags: newTags,
      coverImage: req.body.coverImage || '',
      author: authorName,
    });
    await article.save();
    logger.info('新增文章:');
    logger.info(article.toObject());
  } else {
    logger.info('文章已存在:');
    logger.info(article.toObject());
  }

  res.redirect('/article/' + article._id);
});

exports.deleteArticle = wrapAsync(async (req, res) => {
  await Article.deleteMany({ _id: req.params.id });
  logger.info('删除文章, id:', req.params.id);
  res.redirect('/articles');
});

exports.editArticleForm = wrapAsync(async (req, res) => {
  const sidebar = await getSidebarData();
  const one = await Article.findOne({ _id: req.params.id });
  res.render('edit', { article: one, ...sidebar });
});

exports.updateArticle = wrapAsync(async (req, res) => {
  const newTags = (req.body.tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const one = await Article.findOne({ _id: req.params.id });
  if (one != null) {
    one.title = req.body.title;
    one.description = req.body.description;
    one.content = sanitizeContent(req.body.content || '');
    one.tags = newTags;
    one.coverImage = req.body.coverImage || '';
    await one.save();
    logger.info('更新文章:');
    logger.info(one.toObject());
  } else {
    logger.info('文章不存在');
  }
  res.redirect('/article/' + one._id);
});

exports.viewArticle = wrapAsync(async (req, res) => {
  const one = await Article.findOneAndUpdate(
    { _id: req.params.id },
    { $inc: { views: 1 } },
    { new: true }
  );
  const sidebar = await getSidebarData();
  const allComments = await Comment.find({ article: req.params.id }).sort({ createdAt: 1 });
  const topLevel = allComments.filter((c) => !c.parent);
  const replies = allComments.filter((c) => c.parent);
  const commentTree = topLevel.map((c) => ({
    ...c.toObject(),
    replies: replies.filter((r) => r.parent && r.parent.toString() === c._id.toString()),
  }));
  res.render('article', { article: one, comments: commentTree, ...sidebar });
});

exports.listArticles = wrapAsync(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const perPage = 6;
  const total = await Article.countDocuments();
  const all = await Article.find()
    .sort({ createdAt: -1 })
    .skip((page - 1) * perPage)
    .limit(perPage)
    .lean();
  for (const a of all) {
    a.commentCount = await Comment.countDocuments({ article: a._id });
  }
  const sidebar = await getSidebarData();
  res.render('articles', {
    articles: all,
    keyword: '',
    currentPage: page,
    totalPages: Math.ceil(total / perPage),
    ...sidebar,
  });
});

exports.searchArticles = wrapAsync(async (req, res) => {
  const keyword = req.query.keyword || '';
  const tag = req.query.tag || '';
  let results;
  if (tag) {
    results = await Article.find({ tags: { $in: [tag] } }).sort({ createdAt: -1 });
  } else {
    results = await Article.find({ title: { $regex: keyword, $options: 'i' } }).sort({
      createdAt: -1,
    });
  }
  const sidebar = await getSidebarData();
  res.render('articles', {
    articles: results,
    keyword: tag ? `标签: ${tag}` : keyword,
    currentPage: 1,
    totalPages: 1,
    ...sidebar,
  });
});
