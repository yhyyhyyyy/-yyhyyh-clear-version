const sanitizeHtml = require('sanitize-html');

const allowedOptions = {
  allowedTags: [
    'b', 'i', 'u', 's', 'em', 'strong',
    'h1', 'h2', 'h3', 'h4',
    'p', 'br', 'hr',
    'ul', 'ol', 'li',
    'blockquote', 'pre', 'code',
    'a', 'img',
    'span', 'div',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    img: ['src', 'alt'],
    pre: ['class'],
    code: ['class'],
    span: ['class'],
  },
};

function sanitizeContent(html) {
  if (!html) return '';
  return sanitizeHtml(html, allowedOptions);
}

module.exports = { sanitizeContent };
