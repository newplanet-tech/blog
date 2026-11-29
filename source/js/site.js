/* ============================================================
   site.js —— 交互特效（进度条 / 渐显 / 播放器 / 光标柔光 / 花瓣 / 卡片倾斜）
   通过 Butterfly inject 注入，带 data-pjax 以便 pjax 后重新执行
   ============================================================ */
(function () {
  'use strict';

  var PLAYER_SRC = '//music.163.com/outchain/player?type=0&id=3778678&auto=0&height=418';
  var POS_KEY = 'np_player_pos';
  var OPEN_KEY = 'np_player_open';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var fancy = !reduceMotion && !coarse;

  /* ---------------- 1. 阅读进度条 ---------------- */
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
    if (!('IntersectionObserver' in window) || reduceMotion) return;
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

    setTimeout(forceShowVisible, 2500);
  }

  function forceShowVisible() {
    document.querySelectorAll('.reveal-init:not(.reveal-in)').forEach(function (n) {
      if (n.getBoundingClientRect().top < window.innerHeight + 40) n.classList.add('reveal-in');
    });
  }

  /* ---------------- 3. 光标柔光 ---------------- */
  function initCursorGlow() {
    if (!fancy || document.getElementById('np-cursor-glow')) return;
    var glow = document.createElement('div');
    glow.id = 'np-cursor-glow';
    document.body.appendChild(glow);

    var x = window.innerWidth / 2, y = window.innerHeight / 2;
    var tx = x, ty = y, shown = false;

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) { shown = true; glow.classList.add('on'); }
    }, { passive: true });

    (function loop() {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      glow.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------- 4. 花瓣 ---------------- */
  function initPetals() {
    if (!fancy || document.getElementById('np-petals')) return;
    var canvas = document.createElement('canvas');
    canvas.id = 'np-petals';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var colors = ['rgba(255,214,224,', 'rgba(255,236,242,', 'rgba(214,232,245,'];
    var petals = [];
    var count = window.innerWidth < 900 ? 10 : 18;

    for (var i = 0; i < count; i++) {
      petals.push({
        x: Math.random() * 1600,
        y: Math.random() * 900,
        r: 4 + Math.random() * 6,
        speed: 0.25 + Math.random() * 0.55,
        sway: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        alpha: 0.25 + Math.random() * 0.35,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    var t = 0;
    function draw() {
      ctx.clearRect(0, 0, W, H);
      t += 0.01;
      for (var i = 0; i < petals.length; i++) {
        var p = petals[i];
        p.y += p.speed;
        p.x += Math.sin(t * p.sway + p.phase) * 0.5;
        p.rot += p.rotSpeed;
        if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; }
        if (p.x > W + 20) p.x = -20;
        if (p.x < -20) p.x = W + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color + p.alpha + ')';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------------- 5. 卡片倾斜 + 光斑 ---------------- */
  function initTilt() {
    if (!fancy) return;
    var cards = document.querySelectorAll('#recent-posts .recent-post-item, #aside-content .card-widget');
    cards.forEach(function (card) {
      if (card.dataset.npTilt) return;
      card.dataset.npTilt = '1';
      card.classList.add('np-tilt');

      card.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--np-mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--np-my', (py * 100).toFixed(1) + '%');
        var rx = (0.5 - py) * 4;
        var ry = (px - 0.5) * 4;
        card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-3px)';
      });

      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
        card.style.removeProperty('--np-mx');
        card.style.removeProperty('--np-my');
      });
    });
  }

  /* ---------------- 6. 首屏微视差 ---------------- */
  function initParallax() {
    if (!fancy) return;
    var header = document.querySelector('#page-header.full_page');
    if (!header) return;
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, window.innerHeight) * 0.18;
        header.style.backgroundPositionY = 'calc(50% + ' + y.toFixed(0) + 'px)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------- 7. 悬浮音乐播放器 ---------------- */
  function buildPlayer() {
    if (document.getElementById('mini-player')) return;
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

    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null'); } catch (e) { saved = null; }
    if (saved && typeof saved.left === 'number') {
      wrap.style.left = saved.left + 'px';
      wrap.style.top = saved.top + 'px';
      wrap.style.right = 'auto';
      wrap.style.bottom = 'auto';
    }

    var open = false;
    try { open = localStorage.getItem(OPEN_KEY) === '1'; } catch (e) { open = false; }
    if (open) { panel.classList.remove('hidden'); orb.classList.add('playing'); }

    var moved = false, dragging = false;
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

  /* ---------------- 8. pjax 过渡 ---------------- */
  function initPjaxFade() {
    if (reduceMotion) return;
    document.addEventListener('pjax:send', function () {
      document.body.classList.add('np-pjax-out');
    });
    document.addEventListener('pjax:complete', function () {
      document.body.classList.remove('np-pjax-out');
    });
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    initProgress();
    initReveal();
    initPetals();
    // initTilt(); // 关闭：悬停不再倾斜/闪光
    initParallax();
    buildPlayer();
    initPjaxFade();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('pjax:complete', function () {
    initProgress();
    initReveal();
    // initTilt(); // 关闭：悬停不再倾斜/闪光
    initParallax();
  });
})();
