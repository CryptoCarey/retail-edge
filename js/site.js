(function () {
  var top = document.querySelector('.re-top');
  var btn = document.querySelector('.re-menu-btn');
  if (top && btn) {
    btn.addEventListener('click', function () {
      var open = top.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && top.classList.contains('is-open')) {
        top.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }
  document.querySelectorAll('.re-copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-copy');
      var label = b.textContent;
      var done = function () { b.textContent = '已复制'; setTimeout(function () { b.textContent = label; }, 2000); };
      if (navigator.clipboard) { navigator.clipboard.writeText(t).then(done, done); } else { done(); }
    });
  });
})();
