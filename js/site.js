/* Retail Edge site scripts: menu, WeChat dialog, calculators, tenant-mix chart. No data leaves the browser. */
(function () {
  'use strict';
  var ZH = (document.documentElement.lang || '').indexOf('zh') === 0;
  var T = ZH ? {
    empty: '请输入数字。',
    nan: '请只输入数字，例如 150,000 或 6.50。',
    group: '请检查千位逗号的位置，例如 150,000。',
    unitArea: '此栏为面积，请只输入平方英尺数字，不要加 RM 或 %。',
    unitMoney: '此栏为令吉金额，请不要加 % 或面积单位。',
    unitPct: '此栏为百分比，请不要加 RM 或面积单位。',
    big: '数字过大，请检查后重新输入。',
    targetRange: '请输入大于0且不超过100的百分比。',
    round: function (v) { return '出租率已四舍五入为 ' + v + '，计算以此为准。'; },
    gainH: function (d) { return '出租率提高' + d + '个百分点，租金增加多少'; },
    gain: function (a, b, area, rent) { return '出租率由' + a + '升至' + b + '，已出租面积增加' + area + '\u2060平\u2060方\u2060英\u2060尺，年化基本租金增加' + rent + '\u2060令\u2060吉。'; },
    gainCap: '出租率以100%为上限，因此按实际增幅计算。',
    gainFull: '出租率已达100%，没有进一步提升的空间。',
    year: '每年',
    need: function (t, n) { return '若要把租金及服务费控制在营业额的' + t + '以内，这家店每月营业额至少需要' + n + '\u2060令\u2060吉。'; },
    needOver: function (d) { return '您的预计营业额比这个水平高出' + d + '\u2060令\u2060吉。'; },
    needUnder: function (d) { return '您的预计营业额比这个水平低' + d + '\u2060令\u2060吉。'; },
    needSame: '您的预计营业额正好达到这个水平。',
    needZero: '租金及服务费为零，任何营业额都符合目标。',
    needWait: '填妥面积、租金、服务费与目标占比后，即可看到所需营业额。',
    scen: function (n, r) { return '已填入铺位 ' + n + ' 的数字。仅基本租金就占营业额的' + r + '。服务费未知，请先填写再比较总成本。'; },
    svcWait: '请填写服务费，以查看合计占比。',
    areaPos: '请输入大于零的面积。',
    rateNeg: '请输入零或正数。',
    occRange: '请输入0至100之间的百分比。',
    salesPos: '请输入大于零的预计营业额，才能计算占比。',
    sqft: ' 平方英尺',
    yours: '（您的情境）',
    check: '请更正标示的栏位，结果将随即显示。',
    chartRent: '不同出租率下的年化基本租金',
    chartShare: '租金及服务费占营业额比例',
    projected: '预计营业额',
    fall: '如果营业额下降20%',
    fixed: '营业额下降时，租金和服务费保持不变。'
  } : {
    empty: 'Enter a number.',
    nan: 'Use numbers only, for example 150,000 or 6.50.',
    group: 'Check the commas. Use a format like 150,000.',
    unitArea: 'This field is an area in sq ft. Remove the RM or % sign.',
    unitMoney: 'This field is an amount in RM. Remove the % sign or area unit.',
    unitPct: 'This field is a percentage. Remove the RM sign or area unit.',
    big: 'That number is too large. Check it and try again.',
    targetRange: 'Enter a percentage above 0 and up to 100.',
    round: function (v) { return 'Rounded to ' + v + '. Results use this figure.'; },
    gainH: function (d) { return d === '1' ? 'What 1 more percentage point is worth' : 'What ' + d + ' more percentage points are worth'; },
    gain: function (a, b, area, rent) { return 'Moving from ' + a + ' to ' + b + ' adds ' + area + ' occupied sq ft and RM' + rent + ' of annualised base rent.'; },
    gainCap: 'Occupancy stops at 100%, so this uses the actual change.',
    gainFull: 'Occupancy is already 100%, so there’s no further gain to show.',
    year: 'a year',
    need: function (t, n) { return 'To keep rent and service charges within ' + t + ' of sales, this store needs at least RM' + n + ' in monthly sales.'; },
    needOver: function (d) { return 'Your projection is RM' + d + ' above that.'; },
    needUnder: function (d) { return 'Your projection is RM' + d + ' below that.'; },
    needSame: 'Your projection is exactly that.',
    needZero: 'Rent and service charges are zero, so any level of sales meets the target.',
    needWait: 'Complete the area, rent, service charge and target to see the sales needed.',
    scen: function (n, r) { return 'Location ' + n + ' figures loaded. Base rent alone is ' + r + ' of sales. The service charge is unknown, so add one before you compare total costs.'; },
    svcWait: 'Enter the service charge to see the combined share.',
    areaPos: 'Enter an area greater than zero.',
    rateNeg: 'Enter zero or a positive amount.',
    occRange: 'Enter a percentage between 0 and 100.',
    salesPos: 'Enter projected sales greater than zero to calculate the share.',
    sqft: ' sq ft',
    yours: ' (your scenario)',
    check: 'Correct the highlighted field to see the results.',
    chartRent: 'Annualised base rent at different occupancy levels',
    chartShare: 'Rent and service charges as a share of sales',
    projected: 'Projected sales',
    fall: 'If sales fall 20%',
    fixed: 'Rent and service charges stay the same while sales fall.'
  };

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

  /* Parse a typed number for one kind of field: 'area', 'money' or 'pct'.
     Accepts correct thousands separators and the unit that belongs to the field; rejects the rest. */
  var AREA_UNIT = /\s*(sq\.?\s*ft\.?|平方英尺|平方尺)$/i;
  function parseNum(raw, kind) {
    var s = String(raw);
    if (s.normalize) { s = s.normalize('NFKC'); }
    s = s.replace(/，/g, ',').trim();
    if (s === '') { return { ok: false, msg: T.empty }; }
    var hasRm = /^(rm|myr)\s*/i.test(s) || /\s*令吉$/.test(s), hasPct = /%$/.test(s), hasArea = AREA_UNIT.test(s);
    if (kind === 'area' && (hasRm || hasPct)) { return { ok: false, msg: T.unitArea }; }
    if (kind === 'money' && (hasPct || hasArea)) { return { ok: false, msg: T.unitMoney }; }
    if (kind === 'pct' && (hasRm || hasArea)) { return { ok: false, msg: T.unitPct }; }
    s = s.replace(/^(rm|myr)\s*/i, '').replace(/\s*令吉$/, '').replace(/\s*%$/, '').replace(AREA_UNIT, '').trim();
    if (/^-?[\d,]+(\.\d*)?$/.test(s) && s.indexOf(',') !== -1) {
      if (!/^-?\d{1,3}(,\d{3})+(\.\d*)?$/.test(s)) { return { ok: false, msg: T.group }; }
      s = s.replace(/,/g, '');
    }
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) { return { ok: false, msg: T.nan }; }
    var v = parseFloat(s);
    if (!isFinite(v) || Math.abs(v) > 1e12) { return { ok: false, msg: T.big }; }
    return { ok: true, v: v };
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

  function check(input, kind, rule) {
    var r = parseNum(input.value, kind);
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
  function setValid(root, ok, why) {
    root.classList.toggle('is-blocked', !ok);
    root.querySelectorAll('[data-dep]').forEach(function (el) { el.hidden = !ok; });
    var msg = root.querySelector('.re-blocked-msg');
    if (msg) { msg.hidden = ok; msg.textContent = ok ? '' : (why || T.check); }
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

  /* ---------- Landlord rent calculator ----------
     Occupancy uses one precision everywhere (tenths of a percentage point), so the field, slider,
     labels and row matching can't disagree. `o10` is the occupancy in whole tenths, e.g. 925 = 92.5%. */
  function occLabel(o10) { return (o10 / 10).toString() + '%'; }
  var rc = document.querySelector('[data-calc="rent"]');
  if (rc) {
    var nla = document.getElementById('rc-nla'), rate = document.getElementById('rc-rate');
    var occ = document.getElementById('rc-occ'), range = document.getElementById('rc-occ-range');
    var occNote = document.getElementById('rc-occ-note');
    var runRent = function () {
      var a = check(nla, 'area', function (v) { return v > 0 ? null : T.areaPos; });
      var r = check(rate, 'money', function (v) { return v >= 0 ? null : T.rateNeg; });
      var o = check(occ, 'pct', function (v) { return v >= 0 && v <= 100 ? null : T.occRange; });
      var o10 = o === null ? null : Math.round(o * 10);
      var rounded = o !== null && Math.abs(o * 10 - o10) > 1e-9;
      occNote.hidden = !rounded;
      occNote.textContent = rounded ? T.round(occLabel(o10)) : '';
      if (o10 !== null) { range.value = o10 / 10; }
      if (a === null || r === null || o10 === null) {
        ['rc-annual', 'rc-occupied', 'rc-monthly', 'rc-gain-num', 'rc-gain-text'].forEach(function (id) { document.getElementById(id).textContent = '—'; });
        document.getElementById('rc-chart').innerHTML = '';
        document.querySelector('#rc-table tbody').innerHTML = '';
        setValid(rc, false);
        return;
      }
      setValid(rc, true);
      var yearly = function (x10) { return a * x10 / 1000 * r * 12; };
      var occupied = a * o10 / 1000, annual = yearly(o10);
      document.getElementById('rc-annual').textContent = rm(annual);
      document.getElementById('rc-occupied').textContent = fmtInt(occupied) + T.sqft;
      document.getElementById('rc-monthly').textContent = rm(occupied * r);

      var up = Math.min(1000, o10 + 50), step = up - o10;
      var gNum = document.getElementById('rc-gain-num'), gText = document.getElementById('rc-gain-text');
      rc.querySelector('.re-gain-h').textContent = T.gainH(((step || 50) / 10).toString());
      if (step === 0) {
        gNum.textContent = 'RM0'; gText.textContent = T.gainFull;
      } else {
        gNum.innerHTML = '+' + rm(yearly(step)) + ' <span>' + T.year + '</span>';
        gText.textContent = T.gain(occLabel(o10), occLabel(up), fmtInt(a * step / 1000), fmtInt(yearly(step))) + (step < 50 ? (ZH ? '' : ' ') + T.gainCap : '');
      }

      var pts = [800, 900, 950, 1000];
      if (pts.indexOf(o10) === -1) { pts.push(o10); pts.sort(function (x, y) { return x - y; }); }
      var rows = pts.map(function (x) { return { label: occLabel(x) + (x === o10 ? T.yours : ''), v: yearly(x), sel: x === o10 }; });
      document.getElementById('rc-chart').innerHTML = bars(T.chartRent, rows.map(function (x) {
        return { label: x.label, v: x.v, shown: rmShort(x.v), cls: x.sel ? ' re-fill-sel' : '' };
      }), yearly(1000), [], '', null);
      document.querySelector('#rc-table tbody').innerHTML = rows.map(function (x) {
        return '<tr><th scope="row">' + esc(x.label) + '</th><td>' + rm(x.v) + '</td></tr>';
      }).join('');
    };
    [nla, rate, occ].forEach(function (i) { i.addEventListener('input', runRent); });
    /* On leaving the field, show the rounded figure that the results use. */
    occ.addEventListener('change', function () {
      var p = parseNum(occ.value, 'pct');
      if (p.ok && p.v >= 0 && p.v <= 100) { occ.value = (Math.round(p.v * 10) / 10).toString(); }
    });
    range.addEventListener('input', function () { occ.value = (Math.round(range.value * 10) / 10).toString(); runRent(); });
    wireReset(rc, [nla, rate, occ], runRent);
    runRent();
  }

  /* ---------- Brand calculator: rent and service charges as a share of sales ---------- */
  var cc = document.querySelector('[data-calc="cost"]');
  if (cc) {
    var area = document.getElementById('cc-area'), rent = document.getElementById('cc-rent');
    var svc = document.getElementById('cc-svc'), sales = document.getElementById('cc-sales'), target = document.getElementById('cc-target');
    var needBox = document.getElementById('cc-need'), scenario = document.getElementById('cc-scenario');
    /* Article examples (base rent only). Service charges are unknown, so that field is left blank. */
    var SCEN = { a: { name: 'A', area: '2,000', rent: '20.00', sales: '400,000', share: '10%' }, b: { name: 'B', area: '2,000', rent: '12.00', sales: '160,000', share: '15%' } };
    var active = null;
    var runCost = function () {
      var a = check(area, 'area', function (v) { return v > 0 ? null : T.areaPos; });
      var r = check(rent, 'money', function (v) { return v >= 0 ? null : T.rateNeg; });
      var waiting = active && svc.value.trim() === '';
      var s = null;
      if (waiting) { setErr(svc, null); } else { s = check(svc, 'money', function (v) { return v >= 0 ? null : T.rateNeg; }); }
      var sa = check(sales, 'money', function (v) { return v > 0 ? null : T.salesPos; });
      var t = check(target, 'pct', function (v) { return v > 0 && v <= 100 ? null : T.targetRange; });
      var haveCost = a !== null && r !== null && s !== null;
      var mr = a * r, ms = a * s, c = mr + ms;

      /* Sales needed: cost / (target / 100), rounded up to the next whole ringgit. */
      var nNum = document.getElementById('cc-need-num'), nText = document.getElementById('cc-need-text');
      if (haveCost && t !== null) {
        var need = Math.ceil(Math.round(c * 100 / t * 1e6) / 1e6);
        nNum.textContent = rm(need);
        if (need === 0) { nText.textContent = T.needZero; } else {
          var gap = sa === null ? null : Math.round(sa) - need, sp = ZH ? '' : ' ';
          nText.textContent = T.need(t + '%', fmtInt(need)) + (gap === null ? '' : sp + (gap > 0 ? T.needOver(fmtInt(gap)) : gap < 0 ? T.needUnder(fmtInt(-gap)) : T.needSame));
        }
        needBox.classList.remove('is-waiting');
      } else {
        nNum.textContent = '—'; nText.textContent = T.needWait; needBox.classList.add('is-waiting');
      }

      if (!haveCost || sa === null) {
        ['cc-ratio', 'cc-r', 'cc-s', 'cc-c'].forEach(function (id) { document.getElementById(id).textContent = '—'; });
        if (waiting && a !== null && r !== null) { document.getElementById('cc-r').textContent = rm(mr); }
        document.getElementById('cc-compare').innerHTML = '';
        setValid(cc, false, waiting && a !== null && r !== null && sa !== null ? T.svcWait : '');
        return;
      }
      setValid(cc, true);
      var ratio = c / sa * 100, down = c / (sa * 0.8) * 100;
      document.getElementById('cc-ratio').textContent = pct(ratio);
      document.getElementById('cc-r').textContent = rm(mr);
      document.getElementById('cc-s').textContent = rm(ms);
      document.getElementById('cc-c').textContent = rm(c);
      var axis = Math.max(20, Math.ceil(down / 5) * 5);
      var step = axis <= 40 ? 5 : axis <= 100 ? 20 : Math.ceil(axis / 5 / 10) * 10;
      var ticks = []; for (var k = 0; k <= axis; k += step) { ticks.push(k); }
      document.getElementById('cc-compare').innerHTML = bars(T.chartShare, [
        { label: T.projected, v: ratio, shown: pct(ratio), cls: '' },
        { label: T.fall, v: down, shown: pct(down), cls: ' re-fill-2' }
      ], axis, ticks, T.fixed, function (x) { return x + '%'; });
    };
    var fields = [area, rent, svc, sales, target];
    fields.forEach(function (i) { i.addEventListener('input', runCost); });
    cc.querySelector('.re-reset').addEventListener('click', function () { active = null; scenario.hidden = true; scenario.textContent = ''; });
    wireReset(cc, fields, runCost);
    var m = /[?&]location=([ab])(&|$)/i.exec(window.location.search);
    if (m) {
      active = SCEN[m[1].toLowerCase()];
      area.value = active.area; rent.value = active.rent; sales.value = active.sales; svc.value = '';
      scenario.textContent = T.scen(active.name, active.share); scenario.hidden = false;
    }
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

  /* ---------- WeChat dialog (Chinese pages) ----------
     Works through the #wechat link alone without JavaScript; the script adds focus handling. */
  var dlg = document.getElementById('wechat');
  if (dlg) {
    var closeBtn = dlg.querySelector('.re-wechat-close');
    var opener = null;
    var focusables = function () { return Array.prototype.slice.call(dlg.querySelectorAll('.re-wechat-box a[href]')); };
    var others = Array.prototype.filter.call(dlg.parentNode.children, function (el) { return el !== dlg && el.tagName !== 'SCRIPT'; });
    var openDlg = function (from) {
      opener = from || null;
      dlg.classList.add('is-open');
      document.documentElement.classList.add('re-lock');
      others.forEach(function (el) { el.inert = true; });
      closeBtn.focus();
    };
    var closeDlg = function () {
      if (!dlg.classList.contains('is-open')) { return; }
      dlg.classList.remove('is-open');
      document.documentElement.classList.remove('re-lock');
      others.forEach(function (el) { el.inert = false; });
      var back = opener && opener.getClientRects().length ? opener : document.querySelector('.re-bar-main') || document.getElementById('main');
      if (back && back.focus) { back.focus({ preventScroll: true }); }
      opener = null;
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a');
      if (!a) { return; }
      if (a.getAttribute('href') === '#wechat') { e.preventDefault(); openDlg(a); }
      else if (dlg.contains(a) && a.getAttribute('href') === '#') { e.preventDefault(); closeDlg(); }
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeDlg(); return; }
      if (e.key === ' ' && document.activeElement === closeBtn) { e.preventDefault(); closeDlg(); return; }
      if (e.key !== 'Tab') { return; }
      var f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    if (window.location.hash === '#wechat') {
      if (window.history.replaceState) { window.history.replaceState(null, '', window.location.pathname + window.location.search); }
      openDlg(null);
    }
  }
})();
