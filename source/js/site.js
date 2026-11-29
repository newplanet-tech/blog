/* ============================================================
   site.js —— 舒适版交互（进度条 / 渐显 / 悬浮播放器）
   说明：本文件通过 Butterfly 的 inject 注入，带 data-pjax 以便 pjax 后重新执行
   ============================================================ */
(function () {
  'use strict';

  var PLAYER_SRC = '//music.163.com/outchain/player?type=0&id=3778678&auto=0&height=418';
  var POS_KEY = 'np_player_pos';
  var OPEN_KEY = 'np_player_open';

  /* ---------------- 1. 顶部阅读进度条 ---------------- */
  function initProgress() {
    if (document.getElementById('scroll-progress')) return;
    var bar = document.createElement('div');
    bar.id = 'scroll-progress';
    document.body.appendChild(bar);
    var update = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, p)) + '%';
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------------- 2. 滚动渐显 ---------------- */
  var io = null;
  function initReveal() {
    if (!('IntersectionObserver' in window)) return;
    var nodes = document.querySelectorAll(
      '#recent-posts .recent-post-item, #aside-content .card-widget, .flink-list-item, figure.gallery-group'
    );
    if (!nodes.length) return;

    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('reveal-in');
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    }

    nodes.forEach(function (n) {
      if (n.classList.contains('reveal-init')) return;
      n.classList.add('reveal-init');
      io.observe(n);
    });

    // 兜底：万一观察器没触发，2.5 秒后强制显示，避免内容"消失"
    setTimeout(function () {
      nodeListForceShow();
    }, 2500);
  }

  function nodeListForceShow() {
    document.querySelectorAll('.reveal-init:not(.reveal-in)').forEach(function (n) {
      var r = n.getBoundingClientRect();
      if (r.top < window.innerHeight + 40) n.classList.add('reveal-in');
    });
  }

  /* ---------------- 3. 悬浮播放器 ---------------- */
  function buildPlayer() {
    if (document.getElementById('mini-player')) return;
    // 音乐页里已经有完整播放器，不重复显示悬浮球
    if (/^\/music\/?/.test(location.pathname)) return;

    var wrap = document.createElement('div');
    wrap.id = 'mini-player';

    var panel = document.createElement('div');
    panel.id = 'mp-panel';
    panel.className = 'hidden';
    panel.innerHTML =
      '<div style="position:relative">' +
      '<button id="mp-close" title="收起">×</button>' +
      '<iframe src="' + PLAYER_SRC + '" frameborder="0" allow="autoplay" loading="lazy"></iframe>' +
      '</div>';

    var orb = document.createElement('button');
    orb.id = 'mp-orb';
    orb.type = 'button';
    orb.title = '音乐（可拖动）';
    orb.innerHTML = '♪';

    wrap.appendChild(panel);
    wrap.appendChild(orb);
    document.body.appendChild(wrap);

    /* 位置：默认右下，拖动后记住 */
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null'); } catch (e) { saved = null; }
    if (saved && typeof saved.left === 'number') {
      wrap.style.left = saved.left + 'px';
      wrap.style.top = saved.top + 'px';
      wrap.style.right = 'auto';
      wrap.style.bottom = 'auto';
    }

    /* 展开状态记忆 */
    var open = false;
    try { open = localStorage.getItem(OPEN_KEY) === '1'; } catch (e) { open = false; }
    if (open) { panel.classList.remove('hidden'); orb.classList.add('playing'); }

    var moved = false;
    var dragging = false;
    var startX = 0, startY = 0, startLeft = 0, startTop = 0, pointerId = null;

    orb.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0) return;
      dragging = true;
      moved = false;
      pointerId = ev.pointerId;
      var r = wrap.getBoundingClientRect();
      startLeft = r.left;
      startTop = r.top;
      startX = ev.clientX;
      startY = ev.clientY;
      wrap.classList.add('dragging');
      wrap.style.left = startLeft + 'px';
      wrap.style.top = startTop + 'px';
      wrap.style.right = 'auto';
      wrap.style.bottom = 'auto';
      try { orb.setPointerCapture(pointerId); } catch (e) {}
    });

    orb.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      var dx = ev.clientX - startX;
      var dy = ev.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      var left = Math.min(window.innerWidth - 70, Math.max(8, startLeft + dx));
      var top = Math.min(window.innerHeight - 70, Math.max(8, startTop + dy));
      wrap.style.left = left + 'px';
      wrap.style.top = top + 'px';
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      wrap.classList.remove('dragging');
      try { orb.releasePointerCapture(pointerId); } catch (e) {}
      var r = wrap.getBoundingClientRect();
      try { localStorage.setItem(POS_KEY, JSON.stringify({ left: Math.round(r.left), top: Math.round(r.top) })); } catch (e) {}
    }

    orb.addEventListener('pointerup', endDrag);
    orb.addEventListener('pointercancel', endDrag);

    orb.addEventListener('click', function (ev) {
      if (moved) { ev.preventDefault(); return; }
      var hidden = panel.classList.toggle('hidden');
      orb.classList.toggle('playing', !hidden);
      try { localStorage.setItem(OPEN_KEY, hidden ? '0' : '1'); } catch (e) {}
    });

    var closeBtn = panel.querySelector('#mp-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        panel.classList.add('hidden');
        orb.classList.remove('playing');
        try { localStorage.setItem(OPEN_KEY, '0'); } catch (e) {}
      });
    }
  }

  /* ---------------- 启动 & pjax 兼容 ---------------- */
  function boot() {
    initProgress();
    initReveal();
    buildPlayer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Butterfly 的 pjax 切换页面后，新增的卡片需要重新观察
  document.addEventListener('pjax:complete', function () {
    initReveal();
    initProgress();
  });
  document.addEventListener('pjax:success', function () {
    initReveal();
    initProgress();
  });
})();
