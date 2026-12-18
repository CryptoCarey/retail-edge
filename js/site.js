/* Retail Edge site scripts: menu, statistics count-up, calculators, tenant-mix chart. No data leaves the browser. */
(function () {
  'use strict';
  var ZH = (document.documentElement.lang || '').indexOf('zh') === 0;
  var T = ZH ? {
    empty: '请输入数字。',
    nan: '请只输入数字，例如 150,000 或 6.50。',
    areaPos: '请输入大于零的面积。',
    rateNeg: '请输入零或正数。',
    occRange: '请输入0至100之间的百分比。',
    salesPos: '请输入大于零的预计营业额，才能计算占比。',
    sqft: ' 平方英尺',
    yours: '（您的情境）',
    check: '请更正标示的栏位，结果将随即显示。',
    chartRent: '不同出租率下的年度基本租金',
    chartShare: '占用成本占营业额比例',
    projected: '预计营业额',
    fall: '若营业额下跌20%',
    fixed: '营业额下跌时，成本维持不变。',
    copied: '已复制'
  } : {
    empty: 'Enter a number.',
    nan: 'Use numbers only, for example 150,000 or 6.50.',
    areaPos: 'Enter an area greater than zero.',
    rateNeg: 'Enter zero or a positive amount.',
    occRange: 'Enter a percentage between 0 and 100.',
    salesPos: 'Enter projected sales greater than zero to calculate the share.',
    sqft: ' sq ft',
    yours: ' (your scenario)',
    check: 'Correct the highlighted field to see the results.',
    chartRent: 'Annual base rent at different occupancy levels',
    chartShare: 'Occupancy cost as a share of sales',
    projected: 'Projected sales',
    fall: 'If sales fall 20%',
    fixed: 'Costs stay fixed while sales fall.',
    copied: 'Copied'
  };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu ---------- */
  var top = document.querySelector('.re-top');
  var menuBtn = document.querySelector('.re-menu-btn');
  if (top && menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = top.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && top.classList.contains('is-open')) {
        top.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    });
  }

  /* ---------- Formatting helpers ---------- */
  function fmtInt(v) { return Math.round(v).toLocaleString('en-MY'); }
  function rm(v) { return 'RM' + fmtInt(v); }
  function rmShort(v) {
    if (ZH) { return fmtInt(v / 10000) + '万令吉'; }
    return 'RM' + (v / 1e6).toFixed(2) + 'm';
  }
  function pct(v) { return v.toFixed(2) + '%'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* Parse a typed number: allows commas, spaces and an optional RM or % sign. */
  function parseNum(raw) {
    var s = String(raw).trim().replace(/^rm\s*/i, '').replace(/%$/, '').replace(/[,\s]/g, '');
    if (s === '') { return { ok: false, msg: T.empty }; }
    if (!/^-?\d*\.?\d+$/.test(s) && !/^-?\d+\.$/.test(s)) { return { ok: false, msg: T.nan }; }
    return { ok: true, v: parseFloat(s) };
  }

  function setErr(input, msg) {
    var f = input.closest('.re-field');
    var e = document.getElementById(input.id + '-err');
    if (msg) {
      f.classList.add('is-invalid'); input.setAttribute('aria-invalid', 'true');
      if (e) { e.textContent = msg; e.hidden = false; }
    } else {
      f.classList.remove('is-invalid'); input.removeAttribute('aria-invalid');
      if (e) { e.textContent = ''; e.hidden = true; }
    }
  }

  function check(input, rule) {
    var r = parseNum(input.value);
    if (!r.ok) { setErr(input, r.msg); return null; }
    var m = rule(r.v);
    setErr(input, m);
    return m ? null : r.v;
  }

  function bars(title, rows, axisMax, ticks, caption, tickFmt) {
    var h = '<figure class="re-chart"><p class="re-chart-title">' + esc(title) + '</p><div class="re-hbar">';
    rows.forEach(function (r) {
      var w = axisMax > 0 ? Math.max(0, r.v / axisMax * 100) : 0;
      h += '<div class="re-hbar-row"><span class="re-hbar-label">' + esc(r.label) + '</span><span class="re-hbar-track">' +
        '<span class="re-hbar-fill' + (r.cls || '') + (w < 30 ? ' re-out' : '') + '" style="width: ' + w.toFixed(1) + '%"><span class="re-hbar-val">' + esc(r.shown) + '</span></span></span></div>';
    });
    if (ticks && ticks.length) {
      h += '<div class="re-hbar-axis" aria-hidden="true"><span class="re-hbar-label"></span><span class="re-hbar-ticks">';
      ticks.forEach(function (t) { h += '<span style="left: ' + (t / axisMax * 100).toFixed(1) + '%">' + esc(tickFmt(t)) + '</span>'; });
      h += '</span></div>';
    }
    h += '</div>' + (caption ? '<figcaption>' + esc(caption) + '</figcaption>' : '') + '</figure>';
    return h;
  }

  /* Show or hide every result that depends on valid input, together. */
  function setValid(root, ok) {
    root.classList.toggle('is-blocked', !ok);
    root.querySelectorAll('[data-dep]').forEach(function (el) { el.hidden = !ok; });
    var msg = root.querySelector('.re-blocked-msg');
    if (msg) { msg.hidden = ok; msg.textContent = ok ? '' : T.check; }
  }

  function wireReset(root, inputs, run) {
    var btn = root.querySelector('.re-reset');
    if (!btn) { return; }
    btn.addEventListener('click', function () {
      inputs.forEach(function (i) { i.value = i.getAttribute('data-default'); setErr(i, null); });
      var range = root.querySelector('input[type=range]');
      if (range) { range.value = range.getAttribute('value'); }
      run();
    });
  }

  /* ---------- Landlord rent calculator ---------- */
  var rc = document.querySelector('[data-calc="rent"]');
  if (rc) {
    var nla = document.getElementById('rc-nla'), rate = document.getElementById('rc-rate');
    var occ = document.getElementById('rc-occ'), range = document.getElementById('rc-occ-range');
    var res = rc.querySelector('.re-result');
    var runRent = function () {
      var a = check(nla, function (v) { return v > 0 ? null : T.areaPos; });
      var r = check(rate, function (v) { return v >= 0 ? null : T.rateNeg; });
      var o = check(occ, function (v) { return v >= 0 && v <= 100 ? null : T.occRange; });
      if (o !== null) { range.value = Math.round(o); }
      if (a === null || r === null || o === null) {
        ['rc-annual', 'rc-occupied', 'rc-monthly'].forEach(function (id) { document.getElementById(id).textContent = '—'; });
        document.getElementById('rc-chart').innerHTML = '';
        document.querySelector('#rc-table tbody').innerHTML = '';
        setValid(rc, false);
        return;
      }
      setValid(rc, true);
      var occupied = a * o / 100, monthly = occupied * r, annual = monthly * 12;
      document.getElementById('rc-annual').textContent = rm(annual);
      document.getElementById('rc-occupied').textContent = fmtInt(occupied) + T.sqft;
      document.getElementById('rc-monthly').textContent = rm(monthly);
      var pts = [80, 90, 95, 100];
      var rows = pts.map(function (p) { return { occ: p, v: a * p / 100 * r * 12 }; });
      if (pts.indexOf(o) === -1) { rows.push({ occ: o, v: annual, custom: true }); rows.sort(function (x, y) { return x.occ - y.occ; }); }
      var mx = Math.max.apply(null, rows.map(function (x) { return x.v; }));
      var chartRows = rows.map(function (x) {
        var label = (Math.round(x.occ * 10) / 10) + '%' + (x.occ === o ? T.yours : '');
        return { label: label, v: x.v, shown: rmShort(x.v), cls: x.occ === o ? ' re-fill-sel' : '' };
      });
      document.getElementById('rc-chart').innerHTML = bars(T.chartRent, chartRows, mx, [], '', null);
      var tb = document.querySelector('#rc-table tbody');
      tb.innerHTML = rows.map(function (x) {
        return '<tr><th scope="row">' + (Math.round(x.occ * 10) / 10) + '%' + (x.occ === o ? esc(T.yours) : '') + '</th><td>' + rm(x.v) + '</td></tr>';
      }).join('');
    };
    [nla, rate, occ].forEach(function (i) { i.addEventListener('input', runRent); });
    range.addEventListener('input', function () { occ.value = range.value; runRent(); });
    wireReset(rc, [nla, rate, occ], runRent);
    runRent();
  }

  /* ---------- Brand occupancy cost calculator ---------- */
  var cc = document.querySelector('[data-calc="cost"]');
  if (cc) {
    var area = document.getElementById('cc-area'), rent = document.getElementById('cc-rent');
    var svc = document.getElementById('cc-svc'), sales = document.getElementById('cc-sales');
    var cres = cc.querySelector('.re-result');
    var runCost = function () {
      var a = check(area, function (v) { return v > 0 ? null : T.areaPos; });
      var r = check(rent, function (v) { return v >= 0 ? null : T.rateNeg; });
      var s = check(svc, function (v) { return v >= 0 ? null : T.rateNeg; });
      var sa = check(sales, function (v) { return v > 0 ? null : T.salesPos; });
      if (a === null || r === null || s === null || sa === null) {
        ['cc-ratio', 'cc-r', 'cc-s', 'cc-c', 'cc-leg-r', 'cc-leg-s'].forEach(function (id) { document.getElementById(id).textContent = '—'; });
        var b0 = document.getElementById('cc-bar');
        b0.children[0].style.width = '0%'; b0.children[1].style.width = '0%';
        document.getElementById('cc-compare').innerHTML = '';
        setValid(cc, false);
        return;
      }
      setValid(cc, true);
      var mr = a * r, ms = a * s, c = mr + ms, ratio = c / sa * 100, down = c / (sa * 0.8) * 100;
      document.getElementById('cc-ratio').textContent = pct(ratio);
      document.getElementById('cc-r').textContent = rm(mr);
      document.getElementById('cc-s').textContent = rm(ms);
      document.getElementById('cc-c').textContent = rm(c);
      document.getElementById('cc-leg-r').textContent = rm(mr);
      document.getElementById('cc-leg-s').textContent = rm(ms);
      var bar = document.getElementById('cc-bar');
      var ra = c > 0 ? mr / c * 100 : 0;
      bar.children[0].style.width = ra.toFixed(1) + '%';
      bar.children[1].style.width = (c > 0 ? 100 - ra : 0).toFixed(1) + '%';
      var axis = Math.max(20, Math.ceil(down / 5) * 5);
      var step = axis <= 40 ? 5 : axis <= 100 ? 20 : Math.ceil(axis / 5 / 10) * 10;
      var ticks = []; for (var t = 0; t <= axis; t += step) { ticks.push(t); }
      document.getElementById('cc-compare').innerHTML = bars(T.chartShare, [
        { label: T.projected, v: ratio, shown: pct(ratio), cls: '' },
        { label: T.fall, v: down, shown: pct(down), cls: ' re-fill-2' }
      ], axis, ticks, T.fixed, function (x) { return x + '%'; });
    };
    [area, rent, svc, sales].forEach(function (i) { i.addEventListener('input', runCost); });
    wireReset(cc, [area, rent, svc, sales], runCost);
    runCost();
  }

  /* ---------- Tenant-mix doughnut ---------- */
  var mix = document.querySelector('[data-mix]');
  if (mix) {
    var note = document.getElementById('mix-desc');
    var items = mix.querySelectorAll('.re-mix-item');
    var segs = mix.querySelectorAll('.re-seg');
    var show = function (i) {
      var d = mix.querySelector('template[data-cat="' + i + '"]');
      var n = mix.querySelector('template[data-name="' + i + '"]');
      note.innerHTML = '<strong>' + n.innerHTML + '</strong><span>' + d.innerHTML + '</span>';
      mix.classList.add('has-active');
      segs.forEach(function (s) { s.classList.toggle('is-active', s.getAttribute('data-cat') === String(i)); });
      items.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cat') === String(i) ? 'true' : 'false'); });
    };
    items.forEach(function (b) {
      var i = b.getAttribute('data-cat');
      b.addEventListener('mouseenter', function () { show(i); });
      b.addEventListener('focus', function () { show(i); });
      b.addEventListener('click', function () { show(i); });
    });
    segs.forEach(function (s) {
      var i = s.getAttribute('data-cat');
      s.addEventListener('mouseenter', function () { show(i); });
      s.addEventListener('click', function () { show(i); });
    });
  }

  /* ---------- Statistics count-up ---------- */
  var counts = document.querySelectorAll('.re-count');
  if (counts.length && !reduced && 'IntersectionObserver' in window && window.requestAnimationFrame) {
    var animate = function (el) {
      var to = parseFloat(el.getAttribute('data-to')), suf = el.getAttribute('data-suffix') || '';
      var start = null, dur = 800;
      var step = function (ts) {
        if (start === null) { start = ts; }
        var k = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * eased).toLocaleString('en-MY') + suf;
        if (k < 1) { window.requestAnimationFrame(step); } else { el.textContent = to.toLocaleString('en-MY') + suf; }
      };
      window.requestAnimationFrame(step);
    };
    var band = document.querySelector('.re-band');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { counts.forEach(animate); io.disconnect(); }
      });
    }, { threshold: 0.35 });
    if (band) {
      var r = band.getBoundingClientRect();
      var visible = r.top < window.innerHeight && r.bottom > 0;
      if (!visible) {
        counts.forEach(function (el) { el.textContent = '0' + (el.getAttribute('data-suffix') || ''); });
        io.observe(band);
      }
    }
  }

  /* ---------- Keep the floating contact button clear of calculators ---------- */
  var floatBtn = document.querySelector('.re-float');
  var calcs = document.querySelectorAll('.re-calc');
  if (floatBtn && calcs.length && 'IntersectionObserver' in window) {
    var onScreen = new Set();
    var fio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { onScreen.add(en.target); } else { onScreen.delete(en.target); } });
      floatBtn.classList.toggle('is-hidden', onScreen.size > 0);
    }, { threshold: 0 });
    calcs.forEach(function (c) { fio.observe(c); });
  }
})();
