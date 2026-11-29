/* ============================================================
   aside-widgets.js —— 侧边日历卡片（纯前端生成，无插件）
   ============================================================ */
(function () {
  'use strict';

  var WEEK = ['日', '一', '二', '三', '四', '五', '六'];

  function isoWeek(d) {
    var target = new Date(d.valueOf());
    var dayNr = (d.getDay() + 6) % 7;
    target.setDate(target.getDate() - dayNr + 3);
    var firstThursday = target.valueOf();
    target.setMonth(0, 1);
    if (target.getDay() !== 4) {
      target.setMonth(0, 1 + ((4 - target.getDay()) + 7) % 7);
    }
    return 1 + Math.ceil((firstThursday - target) / 604800000);
  }

  function build() {
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth();
    var today = now.getDate();

    var first = new Date(y, m, 1);
    var startPad = first.getDay();
    var days = new Date(y, m + 1, 0).getDate();

    var cells = [];
    for (var i = 0; i < startPad; i++) cells.push('<div class="np-cal-day muted"></div>');
    for (var d = 1; d <= days; d++) {
      var cls = d === today ? 'np-cal-day today' : 'np-cal-day';
      cells.push('<div class="' + cls + '">' + d + '</div>');
    }
    while (cells.length % 7 !== 0) cells.push('<div class="np-cal-day muted"></div>');

    var weekHtml = WEEK.map(function (w) {
      return '<div class="np-cal-week">' + w + '</div>';
    }).join('');

    return '' +
      '<div class="item-headline"><i class="fas fa-calendar-day"></i><span>日历</span></div>' +
      '<div class="np-cal-head"><b>' + y + ' 年 ' + (m + 1) + ' 月</b><span>第 ' + isoWeek(now) + ' 周</span></div>' +
      '<div class="np-cal-grid">' + weekHtml + cells.join('') + '</div>' +
      '<div class="np-cal-foot">' +
      '<span>今天 · ' + (m + 1) + '月' + today + '日 周' + WEEK[now.getDay()] + '</span>' +
      '<span>' + y + '</span>' +
      '</div>';
  }

  function render() {
    var aside = document.getElementById('aside-content');
    if (!aside) return;
    if (!aside.querySelector('#aside-content .card-widget, .card-widget')) return;

    var existing = document.getElementById('np-calendar');
    if (existing) { existing.innerHTML = build(); return; }

    var card = document.createElement('div');
    card.className = 'card-widget';
    card.id = 'np-calendar';
    card.innerHTML = build();

    // 插到作者卡后面；没有作者卡就放最前面
    var info = aside.querySelector('.card-info');
    if (info && info.parentNode === aside) {
      aside.insertBefore(card, info.nextSibling);
    } else {
      aside.insertBefore(card, aside.firstChild);
    }
  }

  function boot() {
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  document.addEventListener('pjax:complete', function () {
    setTimeout(render, 60);
  });
})();
