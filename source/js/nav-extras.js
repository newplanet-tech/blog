/* ============================================================
   nav-extras.js —— 回到顶部（环形进度） + 页脚运行时间
   ============================================================ */
(function () {
  'use strict';

  var START = new Date('2026-11-29T00:00:00+08:00').getTime();

  /* ---------------- 回到顶部 ---------------- */
  function initTop() {
    if (document.getElementById('np-top')) return;

    var btn = document.createElement('button');
    btn.id = 'np-top';
    btn.type = 'button';
    btn.title = '回到顶部';
    btn.setAttribute('aria-label', '回到顶部');
    btn.innerHTML =
      '<svg viewBox="0 0 46 46" aria-hidden="true">' +
      '<circle class="np-top-bg" cx="23" cy="23" r="21"></circle>' +
      '<circle class="np-top-bar" cx="23" cy="23" r="21"></circle>' +
      '</svg><i class="fas fa-arrow-up"></i>';
    document.body.appendChild(btn);

    var bar = btn.querySelector('.np-top-bar');
    var len = 2 * Math.PI * 21;

    var update = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? window.scrollY / h : 0;
      bar.style.strokeDashoffset = (len * (1 - p)).toFixed(1);
      btn.classList.toggle('show', window.scrollY > 280);
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------------- 运行时间 ---------------- */
  function initRuntime() {
    var host = document.querySelector('#footer .footer-copyright');
    if (!host) host = document.querySelector('#footer');
    if (!host) return;

    var el = host.querySelector('.np-runtime');
    if (!el) {
      el = document.createElement('span');
      el.className = 'np-runtime';
      host.appendChild(el);
    }

    var tick = function () {
      var diff = Date.now() - START;
      if (diff < 0) diff = 0;
      var sec = Math.floor(diff / 1000);
      var d = Math.floor(sec / 86400);
      var h = Math.floor((sec % 86400) / 3600);
      var m = Math.floor((sec % 3600) / 60);
      var s = sec % 60;
      el.innerHTML = '本站已运行<b>' + d + '</b>天<b>' + h + '</b>时<b>' + m + '</b>分<b>' + s + '</b>秒';
    };

    tick();
    if (window.__npRuntimeTimer) clearInterval(window.__npRuntimeTimer);
    window.__npRuntimeTimer = setInterval(tick, 1000);
  }

  function boot() {
    initTop();
    initRuntime();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('pjax:complete', function () {
    initTop();
    initRuntime();
  });
})();
