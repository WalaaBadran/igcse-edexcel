/* 📅 Term badge — a small line at the top of the Home page showing where we are in
   the school year (DIS academic calendar 2026-27). Self-contained, like termtip.js:
   injects its own CSS, watches #app, shows ONLY on Home, uses the site's own colours.
   When a new year's calendar comes out, just update the TERMS dates below. */
(function () {
  // DIS 2026-27: [name, firstDay, lastDay] inclusive, ISO yyyy-mm-dd.
  var TERMS = [
    ['Term 1', '2026-08-31', '2026-12-11'],
    ['Term 2', '2027-01-04', '2027-04-02'],
    ['Term 3', '2027-04-12', '2027-07-02']
  ];
  var DAY = 864e5;
  function d0(s) { return new Date(s + 'T00:00:00'); }
  function today() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function nice(d) { return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long' }); }
  function plural(n) { return n === 1 ? '' : 's'; }

  function message() {
    var t = today(), i, name, s, e, left, wk;
    for (i = 0; i < TERMS.length; i++) {       // in a term?
      name = TERMS[i][0]; s = d0(TERMS[i][1]); e = d0(TERMS[i][2]);
      if (t >= s && t <= e) {
        left = Math.round((e - t) / DAY);
        if (left === 0) return '📅 ' + name + ' · last day today';
        if (left <= 10) return '📅 ' + name + ' · ' + left + ' day' + plural(left) + ' until the holiday';
        wk = Math.round(left / 7);
        return '📅 ' + name + ' · ' + wk + ' week' + plural(wk) + ' until the holiday';
      }
    }
    for (i = 0; i < TERMS.length; i++) {       // in a break: the next term ahead
      name = TERMS[i][0]; s = d0(TERMS[i][1]);
      if (t < s) {
        left = Math.round((s - t) / DAY);
        return '📅 ' + name + ' starts ' + nice(s) + ' · ' + (left === 0 ? 'today' : left === 1 ? 'tomorrow' : 'in ' + left + ' days');
      }
    }
    return '';   // after the academic year ends: show nothing
  }

  function onHome() { return /^#?\/?$/.test(location.hash); }

  function place() {
    var app = document.getElementById('app'); if (!app) return;
    var existing = app.querySelector('.termbadge');
    if (!onHome()) { if (existing) existing.remove(); return; }
    var msg = message();
    if (!msg) { if (existing) existing.remove(); return; }
    if (existing) { if (existing.textContent !== msg) existing.textContent = msg; return; }
    var el = document.createElement('div');
    el.className = 'termbadge'; el.textContent = msg;
    app.insertBefore(el, app.firstChild);
  }

  var timer = null;
  function later() { clearTimeout(timer); timer = setTimeout(place, 60); }
  function start() {
    var app = document.getElementById('app'); if (!app) { setTimeout(start, 50); return; }
    new MutationObserver(later).observe(app, { childList: true });   // re-insert after each Home render
    addEventListener('hashchange', later);
    later();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  var css = document.createElement('style');
  css.textContent = '.termbadge{display:inline-block;margin:2px 0 18px;padding:12px 22px;border-radius:999px;' +
    'background:var(--card,#fff);color:var(--brand,#0F766E);font-weight:800;font-size:20px;line-height:1.3;' +
    'border:2px solid var(--brand,#0F766E)}' +
    '@media print{.termbadge{display:none!important}}';
  document.head.appendChild(css);
})();
