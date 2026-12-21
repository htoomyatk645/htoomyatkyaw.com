/* Working parts shared by the newer books (Recursion, OnHand). Each book.js says
   which colours, logos and files to feed them. */
var KIT = (function () {
  var BOOK = '<!doctype html>\n' + document.documentElement.outerHTML; // before any script changes the page
  var SVG = JSON.parse(document.getElementById('svg-data').textContent);
  var $ = function (id) { return document.getElementById(id); };
  var all = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function uri(k) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG[k].svg); }
  all('[data-svg]').forEach(function (e) { e.src = uri(e.dataset.svg); });
  var tEl = $('toast'), tt;
  function toast(m) { tEl.textContent = m; tEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { tEl.classList.remove('show'); }, 1600); }
  function copy(t, m) {
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(m); }, function () {
      var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast(m); } catch (e) { toast(t); } a.remove();
    });
  }
  function press(btns, on) { btns.forEach(function (b) { b.setAttribute('aria-pressed', b === on); }); }
  // One pressed button at a time; fn gets the button that was picked.
  function group(sel, fn) { var b = all(sel); b.forEach(function (x) { x.addEventListener('click', function () { press(b, x); fn(x); }); }); return b; }
  function save(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); toast(name + ' downloaded');
  }
  all('.trait').forEach(function (t) {
    function tog() { t.setAttribute('aria-expanded', t.getAttribute('aria-expanded') !== 'true'); }
    t.addEventListener('click', tog); t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } });
  });

  /* logo stage: variants, size, clear space (a share of the logo's height) */
  function stage(o) {
    var st = $('stage'), lock = $('lockup'), img = $('stageImg'), size = $('logoSize'), badge = $('sizeBadge'), v;
    function up() {
      var w = +size.value, s = SVG[v.dataset.v], ok = w >= +v.dataset.min; lock.style.width = w + 'px'; $('logoOut').textContent = w + 'px';
      st.style.setProperty('--cs', Math.round(w * s.h / s.w * o.clear) + 'px');
      badge.textContent = v.dataset.name + ' / ' + w + 'px / ' + (ok ? 'OK' : 'below minimum'); badge.classList.toggle('warn', !ok);
    }
    function pick(b) { v = b; img.src = uri(b.dataset.v); img.alt = b.dataset.name; st.style.background = b.dataset.bg; st.style.setProperty('--stagebg', b.dataset.bg); if (o.onpick) o.onpick(b); up(); }
    var btns = group('.variants button', pick); pick(btns[0]); size.addEventListener('input', up);
    $('clearTog').addEventListener('change', function (e) { st.classList.toggle('show-clear', e.target.checked); });
    if (window.ResizeObserver) new ResizeObserver(function () { var m = Math.min(520, st.clientWidth - 48); if (m < 80) return; size.max = m; up(); }).observe(st);
  }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function swatches(colors) {
    var fmt = 'hex', w = $('swatches'), val = function (c) { return fmt === 'hex' ? c.hex : 'rgb(' + rgb(c.hex).join(', ') + ')'; };
    function draw() { w.innerHTML = colors.map(function (c, i) { return '<button class="sw" data-i="' + i + '"><span class="chip" style="background:' + c.hex + '"><em>Copy</em></span><span class="info"><span class="tier">' + c.tier + '</span><span class="name" style="display:block">' + c.n + '</span><span class="val" style="display:block">' + val(c) + '</span><span class="role" style="display:block">' + c.role + '</span></span></button>'; }).join(''); }
    w.addEventListener('click', function (e) { var b = e.target.closest('.sw'); if (b) { var c = colors[b.dataset.i]; copy(val(c), c.n + ' ' + val(c) + ' copied'); } });
    group('[data-fmt]', function (b) { fmt = b.dataset.fmt; draw(); }); draw();
  }
  function lum(h) { var c = rgb(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
  function contrast(pal, fg, bg) {
    function up() {
      var a = lum(fg), b = lum(bg), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), p = $('cPrev'); p.style.color = fg; p.style.background = bg; $('cRatio').textContent = r.toFixed(2) + ' : 1';
      $('cPass').innerHTML = [['AA large', 3], ['AA body', 4.5], ['AAA body', 7]].map(function (t) { var ok = r >= t[1]; return '<span class="' + (ok ? 'ok' : '') + '">' + (ok ? 'Pass' : 'Fail') + ' / ' + t[0] + '</span>'; }).join('');
    }
    [['cFg', fg, function (h) { fg = h; }], ['cBg', bg, function (h) { bg = h; }]].forEach(function (d) {
      $(d[0]).innerHTML = pal.map(function (p) { return '<button type="button" aria-pressed="' + (p.hex === d[1]) + '" title="' + p.n + '" aria-label="' + p.n + '" data-h="' + p.hex + '" style="background:' + p.hex + '"></button>'; }).join('');
      group('#' + d[0] + ' button', function (b) { d[2](b.dataset.h); up(); });
    }); up();
  }
  function tester() {
    var ed = $('tEd'); group('[data-ff]', function (b) { ed.style.fontFamily = b.dataset.ff; ed.style.fontWeight = b.dataset.fw; });
    if (innerWidth < 700) { ed.style.fontSize = '34px'; $('tSize').value = 34; $('tSizeOut').textContent = '34px'; }
    $('tSize').addEventListener('input', function (e) { ed.style.fontSize = e.target.value + 'px'; $('tSizeOut').textContent = e.target.value + 'px'; });
    $('tTrack').addEventListener('input', function (e) { ed.style.letterSpacing = e.target.value / 100 + 'em'; $('tTrackOut').textContent = e.target.value + '%'; });
  }
  function gradients(list) {
    var cur;
    function show(i) { cur = list[i]; var css = cur.css; $('gBase').style.background = css; $('gLbl').textContent = cur.n; $('gUse').textContent = cur.use; $('gCode').textContent = 'background: ' + css + ';'; }
    $('gStyles').innerHTML = list.map(function (g, i) { return '<button type="button" aria-pressed="' + !i + '" data-s="' + i + '"><i style="background:' + g.css + '"></i>' + g.n + '</button>'; }).join('');
    group('#gStyles button', function (b) { show(+b.dataset.s); }); $('gCopy').addEventListener('click', function () { copy($('gCode').textContent, cur.n + ' copied'); }); show(0);
  }
  // Buttons with data-dl save an SVG by key, one of `texts`, or the whole book.
  function downloads(texts, book) {
    $('dl').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var k = b.dataset.dl;
      if (k === 'book') return save(book, BOOK, 'text/html');
      if (texts[k]) return save(b.dataset.fn, texts[k], /css$/.test(b.dataset.fn) ? 'text/css' : /json$/.test(b.dataset.fn) ? 'application/json' : 'text/html');
      save(b.dataset.fn, '<?xml version="1.0" encoding="utf-8"?>\n' + SVG[k].svg, 'image/svg+xml');
    });
  }
  function lightbox() {
    var lb = $('lightbox'), im = lb.querySelector('img');
    document.addEventListener('click', function (e) { var f = e.target.closest('[data-zoom]'); if (f) { var i = f.querySelector('img'); im.src = i.src; im.alt = i.alt; lb.classList.add('open'); } });
    lb.addEventListener('click', function () { lb.classList.remove('open'); }); addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('open'); });
  }
  return { SVG: SVG, $: $, all: all, uri: uri, toast: toast, copy: copy, group: group, stage: stage, swatches: swatches, contrast: contrast, tester: tester, gradients: gradients, downloads: downloads, lightbox: lightbox, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches };
})();
