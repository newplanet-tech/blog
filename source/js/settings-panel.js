/* ============================================================
   settings-panel.js —— 美化设置（卡片透明度/模糊、背景滤镜）+ FPS
   数据保存在 localStorage，刷新后保留
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'np_style_v1';

  var DEFAULTS = {
    cardAlpha: 82,   // %
    cardBlur: 14,    // px
    bgBlur: 0,       // px
    bgSat: 104,      // %
    bgContrast: 103, // %
    bgBright: 96     // %
  };

  var state = Object.assign({}, DEFAULTS);

  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') state = Object.assign(state, saved);
  } catch (e) {}

  function apply() {
    var r = document.documentElement.style;
    r.setProperty('--np-card-alpha', (state.cardAlpha / 100).toFixed(2));
    r.setProperty('--np-card-blur', state.cardBlur + 'px');
    r.setProperty('--np-bg-blur', state.bgBlur + 'px');
    r.setProperty('--np-bg-sat', state.bgSat + '%');
    r.setProperty('--np-bg-contrast', state.bgContrast + '%');
    r.setProperty('--np-bg-bright', state.bgBright + '%');
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- 背景层 ---------- */
  function ensureBg() {
    if (!document.getElementById('np-bg')) {
      var bg = document.createElement('div');
      bg.id = 'np-bg';
      document.body.appendChild(bg);
      var mask = document.createElement('div');
      mask.id = 'np-bg-mask';
      document.body.appendChild(mask);
    }
  }

  /* ---------- 面板 ---------- */
  var ROWS = [
    { key: 'cardAlpha', label: '卡片不透明度', min: 0, max: 100, step: 1, unit: '%' },
    { key: 'cardBlur', label: '卡片毛玻璃', min: 0, max: 30, step: 1, unit: 'px' },
    { key: 'bgBlur', label: '背景模糊', min: 0, max: 20, step: 1, unit: 'px' },
    { key: 'bgSat', label: '背景饱和度', min: 50, max: 200, step: 1, unit: '%' },
    { key: 'bgContrast', label: '背景对比度', min: 50, max: 150, step: 1, unit: '%' },
    { key: 'bgBright', label: '背景亮度', min: 50, max: 130, step: 1, unit: '%' }
  ];

  var PRESETS = {
    '清透': { cardAlpha: 72, cardBlur: 18, bgBlur: 0, bgSat: 100, bgContrast: 100, bgBright: 100 },
    '柔和': { cardAlpha: 82, cardBlur: 14, bgBlur: 3, bgSat: 104, bgContrast: 103, bgBright: 96 },
    '夜色': { cardAlpha: 62, cardBlur: 22, bgBlur: 6, bgSat: 120, bgContrast: 112, bgBright: 72 }
  };

  function buildPanel() {
    if (document.getElementById('np-settings')) return;

    var panel = document.createElement('div');
    panel.id = 'np-settings';

    var rowsHtml = ROWS.map(function (row) {
      return '' +
        '<div class="np-set-row">' +
        '<div class="np-set-label"><span>' + row.label + '</span>' +
        '<em id="np-val-' + row.key + '">' + state[row.key] + (row.unit === '%' ? '%' : 'px') + '</em></div>' +
        '<input type="range" id="np-' + row.key + '" min="' + row.min + '" max="' + row.max + '" step="' + row.step + '" value="' + state[row.key] + '">' +
        '</div>';
    }).join('');

    panel.innerHTML = '' +
      '<div class="np-set-head"><b>美化设置</b><button class="np-set-close" aria-label="关闭">×</button></div>' +
      '<div class="np-set-body">' +
      '<div class="np-set-presets">' +
      '<button class="np-preset" data-preset="清透">清透</button>' +
      '<button class="np-preset" data-preset="柔和">柔和</button>' +
      '<button class="np-preset" data-preset="夜色">夜色</button>' +
      '</div>' +
      rowsHtml +
      '<div class="np-set-actions">' +
      '<button id="np-reset">恢复默认</button>' +
      '<button id="np-close2">完成</button>' +
      '</div>' +
      '</div>';

    document.body.appendChild(panel);

    ROWS.forEach(function (row) {
      var input = panel.querySelector('#np-' + row.key);
      input.addEventListener('input', function () {
        state[row.key] = Number(input.value);
        panel.querySelector('#np-val-' + row.key).textContent = input.value + (row.unit === '%' ? '%' : 'px');
        apply();
      });
      input.addEventListener('change', save);
    });

    panel.querySelectorAll('.np-preset').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var preset = PRESETS[btn.dataset.preset];
        if (!preset) return;
        state = Object.assign({}, DEFAULTS, preset);
        ROWS.forEach(function (row) {
          var input = panel.querySelector('#np-' + row.key);
          input.value = state[row.key];
          panel.querySelector('#np-val-' + row.key).textContent = state[row.key] + (row.unit === '%' ? '%' : 'px');
        });
        panel.querySelectorAll('.np-preset').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        apply();
        save();
      });
    });

    panel.querySelector('#np-reset').addEventListener('click', function () {
      state = Object.assign({}, DEFAULTS);
      ROWS.forEach(function (row) {
        var input = panel.querySelector('#np-' + row.key);
        input.value = state[row.key];
        panel.querySelector('#np-val-' + row.key).textContent = state[row.key] + (row.unit === '%' ? '%' : 'px');
      });
      apply();
      save();
    });

    var close = function () { panel.classList.remove('open'); };
    panel.querySelector('.np-set-close').addEventListener('click', close);
    panel.querySelector('#np-close2').addEventListener('click', close);
  }

  window.npToggleSettings = function () {
    var panel = document.getElementById('np-settings');
    if (panel) panel.classList.toggle('open');
  };

  /* ---------- 齿轮按钮 ---------- */
  function buildButton() {
    if (document.getElementById('np-set-btn')) return;
    var btn = document.createElement('button');
    btn.id = 'np-set-btn';
    btn.type = 'button';
    btn.title = '美化设置';
    btn.innerHTML = '&#9881;';

    var rightside = document.getElementById('rightside');
    if (rightside) {
      var show = rightside.querySelector('#rightside-config-show');
      if (show) show.insertBefore(btn, show.firstChild);
      else rightside.insertBefore(btn, rightside.firstChild);
    } else {
      btn.style.cssText = 'position:fixed;right:20px;bottom:120px;z-index:9999;';
      document.body.appendChild(btn);
    }

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var panel = document.getElementById('np-settings');
      if (panel) panel.classList.toggle('open');
    });
  }

  /* ---------- FPS ---------- */
  function initFps() {
    if (document.getElementById('np-fps') || window.matchMedia('(pointer: coarse)').matches) return;
    var el = document.createElement('div');
    el.id = 'np-fps';
    el.textContent = 'FPS --';
    document.body.appendChild(el);

    var frames = 0;
    var last = performance.now();

    function loop(now) {
      frames++;
      if (now - last >= 1000) {
        var fps = Math.round((frames * 1000) / (now - last));
        var tag = fps >= 55 ? '流畅' : fps >= 35 ? '正常' : '偏卡';
        el.textContent = 'FPS ' + fps + ' · ' + tag;
        frames = 0;
        last = now;
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function boot() {
    ensureBg();
    apply();
    buildPanel();
    buildButton();
    initFps();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('pjax:complete', function () {
    ensureBg();
    apply();
    buildButton();
  });
})();
