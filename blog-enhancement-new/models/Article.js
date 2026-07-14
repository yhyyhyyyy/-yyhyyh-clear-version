const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: String,
    content: { type: String, default: '' },
    tags: { type: [String], default: [] },
    coverImage: { type: String, default: '' },
    author: { type: String, default: '' },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

articleSchema.index({ title: 'text', tags: 'text' });

module.exports = mongoose.model('Article', articleSchema);
