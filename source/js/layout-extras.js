/* ============================================================
   layout-extras.js —— 分类宫格 + 右侧功能 Dock
   ============================================================ */
(function () {
  'use strict';

  var ICONS = {
    '学习笔记': 'fa-code',
    '生活感悟': 'fa-leaf',
    '技术': 'fa-microchip',
    '随笔': 'fa-feather-alt',
    '资源': 'fa-folder-open',
    '摄影': 'fa-camera-retro'
  };

  function iconFor(name) {
    if (ICONS[name]) return ICONS[name];
    var keys = Object.keys(ICONS);
    for (var i = 0; i < keys.length; i++) {
      if (name && name.indexOf(keys[i]) !== -1) return ICONS[keys[i]];
    }
    return 'fa-folder';
  }

  /* ---------------- 分类宫格 ---------------- */
  var catsLoading = false;

  function dedupeCats() {
    var boxes = document.querySelectorAll('#np-cats');
    for (var i = 1; i < boxes.length; i++) boxes[i].remove();
  }

  function renderCats() {
    var host = document.getElementById('recent-posts');
    if (!host) return;
    if (host.querySelector('#np-cats')) { dedupeCats(); return; }
    if (catsLoading) return;

    catsLoading = true;
    fetch('/np-cats.json')
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (cats) {
        if (!Array.isArray(cats) || !cats.length) return;

        // 先清掉可能残留的旧宫格，保证全站只有一个
        document.querySelectorAll('#np-cats').forEach(function (el) { el.remove(); });

        var box = document.createElement('div');
        box.id = 'np-cats';
        var grid = document.createElement('div');
        grid.className = 'np-cats-grid';

        cats.forEach(function (c) {
          var a = document.createElement('a');
          a.className = 'np-cat';
          a.href = '/' + c.path;
          a.innerHTML =
            '<span class="np-cat-icon"><i class="fas ' + iconFor(c.name) + '"></i></span>' +
            '<span class="np-cat-info">' +
            '<span class="np-cat-name">' + c.name + '</span>' +
            '<span class="np-cat-count">' + (typeof c.count === 'number' ? c.count : 0) + ' 篇文章</span>' +
            '</span>';
          grid.appendChild(a);
        });

        box.appendChild(grid);
        var live = document.getElementById('recent-posts');
        if (live) live.insertBefore(box, live.firstChild);
      })
      .catch(function () {})
      .finally(function () { catsLoading = false; });
  }

  /* ---------------- 功能 Dock ---------------- */
  function buildDock() {
    if (document.getElementById('np-dock')) return;

    var dock = document.createElement('div');
    dock.id = 'np-dock';

    var items = [
      { icon: 'fa-cog', label: '美化设置', act: function () { if (window.npToggleSettings) window.npToggleSettings(); } },
      { icon: 'fa-adjust', label: '深浅切换', act: function () { var b = document.getElementById('darkmode'); if (b) b.click(); } },
      { icon: 'fa-search', label: '搜索', act: function () { var s = document.querySelector('.search'); if (s) s.click(); } },
      { icon: 'fa-comments', label: '说说', act: function () { location.href = '/memos/'; } },
      { icon: 'fa-arrow-up', label: '回到顶部', act: function () { window.scrollTo({ top: 0, behavior: 'smooth' }); } }
    ];

    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-label', it.label);
      b.setAttribute('aria-label', it.label);
      b.innerHTML = '<i class="fas ' + it.icon + '"></i>';
      b.addEventListener('click', it.act);
      dock.appendChild(b);
    });

    document.body.appendChild(dock);
  }

  function boot() {
    renderCats();
    buildDock();
    // 兜底：万一 pjax 反复插入，每隔几秒清一次重复的宫格
    setInterval(dedupeCats, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('pjax:complete', function () {
    buildDock();
    dedupeCats();
    setTimeout(renderCats, 80);
  });
})();
