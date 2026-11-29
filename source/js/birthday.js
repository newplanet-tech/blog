/* ============================================================
   birthday.js —— 生日彩蛋（只在指定日期、每天首次访问时出现）
   想改日期：修改下面的 DATES 数组（MM-DD 格式，可写多个）
   想关掉：把 enable 改成 false，或删掉主题配置里的这行脚本
   ============================================================ */
(function () {
  'use strict';

  var CONFIG = {
    enable: true,
    dates: ['11-29'],          // 生日：11 月 29 日（可写多个，如 ['11-29', '06-01']）
    title: 'Happy Birthday, Planet!',
    sub: '破而后立，也要好好过生日 🎂',
    autoHideMs: 12000          // 多少毫秒后自动收起（0 = 不自动收）
  };

  if (!CONFIG.enable) return;

  var now = new Date();
  var md = String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  if (CONFIG.dates.indexOf(md) === -1) return;

  // 每天只弹一次
  var key = 'np_bday_' + now.getFullYear() + md;
  try { if (localStorage.getItem(key) === '1') return; } catch (e) {}

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildCard() {
    var el = document.createElement('div');
    el.id = 'np-bday';
    el.innerHTML =
      '<span class="np-bday-emoji">🎂</span>' +
      '<span>' +
      '<div class="np-bday-title">' + CONFIG.title + '</div>' +
      '<div class="np-bday-sub">' + CONFIG.sub + '</div>' +
      '</span>' +
      '<button class="np-bday-close" type="button" aria-label="关闭">×</button>';
    document.body.appendChild(el);

    requestAnimationFrame(function () { el.classList.add('show'); });

    var close = function () {
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 600);
      try { localStorage.setItem(key, '1'); } catch (e) {}
    };

    el.querySelector('.np-bday-close').addEventListener('click', close);
    if (CONFIG.autoHideMs > 0) setTimeout(close, CONFIG.autoHideMs);
  }

  function confetti() {
    if (reduceMotion) return;

    var canvas = document.createElement('canvas');
    canvas.id = 'np-bday-canvas';
    document.body.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var W = window.innerWidth, H = window.innerHeight;
    var colors = ['#f7c5d6', '#8fb7d1', '#e0c9e6', '#ffd98a', '#a8d8c8', '#ffffff'];
    var parts = [];
    var count = window.innerWidth < 768 ? 45 : 90;

    for (var i = 0; i < count; i++) {
      parts.push({
        x: W * (0.2 + Math.random() * 0.6),
        y: -20 - Math.random() * H * 0.3,
        w: 5 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.6 + Math.random() * 2.6,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.16,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1
      });
    }

    var t0 = performance.now();

    function draw(t) {
      var elapsed = t - t0;
      ctx.clearRect(0, 0, W, H);

      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03;
        p.vx *= 0.995;
        p.rot += p.vr;
        if (p.y > H + 40) p.life = 0;

        if (p.life > 0) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, 1 - elapsed / 6000);
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }
      }

      if (elapsed < 6000) {
        requestAnimationFrame(draw);
      } else {
        canvas.remove();
      }
    }

    requestAnimationFrame(draw);

    // 每次窗口尺寸变化同步
    window.addEventListener('resize', function () { W = window.innerWidth; H = window.innerHeight; });
  }

  function boot() {
    buildCard();
    confetti();
    try { localStorage.setItem(key, '1'); } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
