const Comment = require('../models/Comment');
const { wrapAsync } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

exports.createComment = wrapAsync(async (req, res) => {
  let { nickname, content } = req.body;
  const articleId = req.params.id;

  // 如果用户已登录，自动使用用户名作为昵称
  if (req.user && req.user.username) {
    nickname = req.user.username;
  }

  const comment = new Comment({ nickname, content, article: articleId });
  await comment.save();
  logger.info('新增评论, 文章:', articleId, ', 用户:', nickname);

  res.redirect('/article/' + articleId);
});

exports.replyComment = wrapAsync(async (req, res) => {
  let { nickname, content } = req.body;
  const parentId = req.params.commentId;
  const parent = await Comment.findOne({ _id: parentId });
  if (!parent) return res.redirect('/articles');

  // 如果用户已登录，自动使用用户名作为昵称
  if (req.user && req.user.username) {
    nickname = req.user.username;
  }

  const reply = new Comment({
    nickname,
    content,
    article: parent.article,
    parent: parent._id,
  });
  await reply.save();
  logger.info('回复评论, 父评论:', parentId, ', 用户:', nickname);
  res.redirect('/article/' + parent.article);
});

exports.deleteComment = wrapAsync(async (req, res) => {
  const comment = await Comment.findOne({ _id: req.params.commentId });
  if (comment) {
    const articleId = comment.article;
    await Comment.deleteMany({ $or: [{ _id: comment._id }, { parent: comment._id }] });
    logger.info('删除评论, id:', req.params.commentId);
    res.redirect('/article/' + articleId);
  } else {
    res.redirect('/articles');
  }
});

exports.likeComment = wrapAsync(async (req, res) => {
  const userId = req.user._id;
  const comment = await Comment.findOne({ _id: req.params.commentId });
  if (!comment) return res.json({ liked: false, likes: 0 });

  // 兼容旧数据：likes 是数字时转为空数组
  if (!Array.isArray(comment.likes)) {
    comment.likes = [];
    await comment.save();
  }

  const index = comment.likes.findIndex(id => id.toString() === userId.toString());
  if (index === -1) {
    comment.likes.push(userId);
    await comment.save();
    res.json({ liked: true, likes: comment.likes.length });
  } else {
    comment.likes.splice(index, 1);
    await comment.save();
    res.json({ liked: false, likes: comment.likes.length });
  }
});
