const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { handleValidationErrors } = require('../middleware/validators');
const { requireAdmin } = require('../middleware/auth');
const { body } = require('express-validator');

const commentValidation = [
  body('nickname').trim().notEmpty().withMessage('昵称不能为空'),
  body('content').trim().notEmpty().withMessage('评论内容不能为空'),
];

router.post('/article/:id/comments', commentValidation, handleValidationErrors, commentController.createComment);

router.post('/comments/:commentId/reply', commentValidation, handleValidationErrors, commentController.replyComment);

router.post('/comments/:commentId/like', commentController.likeComment);

router.delete('/comments/:commentId', requireAdmin, commentController.deleteComment);

module.exports = router;
