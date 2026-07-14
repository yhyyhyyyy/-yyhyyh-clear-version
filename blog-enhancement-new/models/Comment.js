const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    nickname: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    article: { type: mongoose.Schema.Types.ObjectId, ref: 'Article', required: true },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

commentSchema.index({ article: 1, createdAt: -1 });

module.exports = mongoose.model('Comment', commentSchema);
