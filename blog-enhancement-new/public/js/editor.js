// Quill 富文本编辑器初始化
(function () {
  var editorEl = document.getElementById('editor');
  if (!editorEl) return;

  var quill = new Quill('#editor', {
    theme: 'snow',
    modules: {
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['blockquote', 'code-block'],
        ['link', 'image'],
        ['clean'],
      ],
    },
    placeholder: '开始写作...',
  });

  // 编辑模式下，从 window.__articleContent 预填内容
  if (window.__articleContent) {
    quill.root.innerHTML = window.__articleContent;
  }

  // 表单提交时，把 Quill HTML 写入隐藏字段
  var form = editorEl.closest('form');
  if (form) {
    form.addEventListener('submit', function () {
      var contentInput = form.querySelector('input[name="content"]');
      if (contentInput) {
        contentInput.value = quill.root.innerHTML;
      }
    });
  }
})();
