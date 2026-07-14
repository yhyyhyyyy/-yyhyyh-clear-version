const { body, query, validationResult } = require('express-validator');

const articleValidation = [
  body('title').trim().notEmpty().withMessage('标题不能为空'),
  body('description').trim().notEmpty().withMessage('描述不能为空'),
];

const searchValidation = [
  query('keyword').optional().trim(),
];

function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return res.status(400).render('error', {
      message: '输入有误',
      detail: messages.join('; '),
      status: 400,
      stack: null,
    });
  }
  next();
}

module.exports = { articleValidation, searchValidation, handleValidationErrors };
