/* ============================================================
   site-extra.js —— 第二层特效（启动动画 / 逐字标题 / 点击涟漪 / 星光拖尾 / 导航自动隐藏）
   与 site.js 分开，互不干扰
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(pointer: coarse)').matches;
  var fancy = !reduceMotion && !coarse;

  /* ---------------- 1. 启动动画（只在首次进入时） ---------------- */
  function initPreloader() {
    if (reduceMotion) return;
    var seen = false;
    try { seen = sessionStorage.getItem('np_preload_done') === '1'; } catch (e) { seen = false; }
    if (seen) return;

    var el = document.createElement('div');
    el.id = 'np-preloader';
    el.innerHTML = '<div class="np-prelogo">Break · Rebuild · Rise</div><div class="np-prebar"><i></i></div>';
    document.body.appendChild(el);

    var close = function () {
      el.classList.add('done');
      try { sessionStorage.setItem('np_preload_done', '1'); } catch (e) {}
      setTimeout(function () { el.remove(); }, 800);
    };

    if (document.readyState === 'complete') {
      setTimeout(close, 220);
    } else {
      window.addEventListener('load', function () { setTimeout(close, 160); });
      // 兜底：最多 2.2 秒
      setTimeout(close, 1400);
    }
  }

  /* ---------------- 2. 首屏标题逐字浮现 ---------------- */
  function initTitleChars() {
    if (reduceMotion) return;
    var title = document.querySelector('#page-header #site-title');
    if (!title || title.dataset.npChars === '1') return;
    title.dataset.npChars = '1';

    var text = title.textContent || '';
    title.textContent = '';
    var frag = document.createDocumentFragment();
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      var span = document.createElement('span');
      span.className = 'np-char';
      span.textContent = ch === ' ' ? '\u00a0' : ch;
      span.style.animationDelay = (i * 0.032).toFixed(3) + 's';
      frag.appendChild(span);
    }
    title.appendChild(frag);
  }

  /* ---------------- 3. 点击涟漪 ---------------- */
  function initRipple() {
    if (reduceMotion) return;
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch' && !fancy) return;
      var r = document.createElement('span');
      r.className = 'np-ripple';
      r.style.left = e.clientX + 'px';
      r.style.top = e.clientY + 'px';
      document.body.appendChild(r);
      setTimeout(function () { r.remove(); }, 720);
    }, { passive: true });
  }

  /* ---------------- 4. 导航栏滚动隐藏 ---------------- */
  function initNavAutoHide() {
    var nav = document.getElementById('nav');
    if (!nav) return;
    var lastY = window.scrollY;
    var ticking = false;

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y > 240 && y > lastY + 6) {
          nav.classList.add('np-nav-hidden');
        } else if (y < lastY - 6 || y < 120) {
          nav.classList.remove('np-nav-hidden');
        }
        lastY = y;
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------------- 5. 星光拖尾 ---------------- */
  function initTrail() {
    if (!fancy || document.getElementById('np-trail')) return;

    var canvas = document.createElement('canvas');
    canvas.id = 'np-trail';
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9994;';
    document.body.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0;

    function resize() {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var parts = [];
    var last = 0;

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var now = performance.now();
      if (now - last < 16) return;
      last = now;
      parts.push({
        x: e.clientX, y: e.clientY,
        r: 1.2 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5 + 0.15,
        life: 1,
        hue: 205 + Math.random() * 40
      });
      if (parts.length > 42) parts.shift();
    }, { passive: true });

    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.022;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.fillStyle = 'hsla(' + p.hue + ', 70%, 78%, ' + (p.life * 0.55).toFixed(3) + ')';
        ctx.arc(p.x, p.y, p.r * p.life + 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------------- 启动 ---------------- */
  function boot() {
    initPreloader();
    initTitleChars();
    initRipple();
    initNavAutoHide();
    initTrail();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
