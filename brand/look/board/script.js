(function () {
  var L = LOOK, C = L.chapters, root = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var view = $('view'), world = $('world'), cover = $('cover'), guide = $('guide'), mini = $('mini'), rx = $('rx'), ry = $('ry');
  root.classList.add('js'); L.handles(cover.querySelector('.hero'));
  var z = 1, px = 0, py = 0, frames = [], secs = [], cur = 0, anim = 0, box = null, tour = 0, small = false;

  C.forEach(function (c) {
    var head = c.el.querySelector('.ch-head'); [head].concat(c.blks).forEach(function (n) {
      var f = n; if (n !== head) { f = L.el('div'); n.parentNode.insertBefore(f, n); f.appendChild(n); }
      f.classList.add('fr'); L.handles(f); var dim = L.el('span', 'dim'); dim.setAttribute('aria-hidden', 'true'); f.appendChild(dim);
      frames.push({ el: f, dim: dim, c: c, t: n === head ? c.name : n.dataset.t, note: n === head ? '' : n.dataset.note || '', head: n === head });
    });
  });
  frames.unshift({ el: cover, t: 'Cover', note: '', cover: true });
  var wire = L.el('div', '', '<svg class="wire"><path/></svg>').firstChild; world.insertBefore(wire, world.firstChild);

  /* layout: chapters sit in rows that snake left to right, then right to left.
     On a phone each chapter is one column, side by side. */
  var pos = {};
  function layout() {
    small = innerWidth < 700;
    var W = small ? Math.min(innerWidth - 40, 420) : 880, HW = small ? W : 600, P = small ? 14 : 60, G = small ? 26 : 60, GAP = small ? 70 : 340, per = small ? 99 : 4;
    pos = {}; cover.style.left = '0px'; cover.style.top = '0px';
    secs = C.map(function (c) {
      var fs = frames.filter(function (f) { return f.c === c; }), blk = fs.slice(1), k = small ? 1 : blk.length > 4 ? 3 : blk.length > 1 ? 2 : 1, y = [], i;
      fs.forEach(function (f) { f.w = f.head ? HW : W; f.el.style.width = f.w + 'px'; f.h = f.el.offsetHeight; });
      fs[0].x = P; fs[0].y = P;
      for (i = 0; i < k; i++) y.push(small ? P + fs[0].h + G : P);
      blk.forEach(function (f) { var m = y.indexOf(Math.min.apply(null, y)); f.x = small ? P : P + HW + G + m * (W + G); f.y = y[m]; y[m] += f.h + G; });
      return { c: c, fs: fs, w: small ? W + 2 * P : P * 2 + HW + k * (W + G), h: Math.max(Math.max.apply(null, y) - G, P + fs[0].h) + P };
    });
    // The cover is the first tile of the first row on a wide screen.
    var cw = cover.offsetWidth, chh = cover.offsetHeight, x0 = small ? cw + 90 : 0, y0 = 0, r = 0, first = small ? per : per - 1;
    for (var s = 0, m; s < secs.length; s += m, r++) {
      m = r ? per : first; var row = secs.slice(s, s + m), rh = Math.max.apply(null, row.map(function (q) { return q.h; })), seq = r % 2 ? row.slice().reverse() : row, x = small ? x0 : r ? (r % 2 ? 160 : -140) : cw + 520;
      seq.forEach(function (q, j) { q.x = x; q.y = y0 + (small ? 0 : [0, 150, 60][(j + r) % 3] - (r ? 0 : 160)); x += q.w + GAP; }); y0 += rh + 420;
    }
    secs.forEach(function (q) { var e = q.c.el; e.style.cssText = 'left:' + q.x + 'px;top:' + q.y + 'px;width:' + q.w + 'px;height:' + q.h + 'px'; q.fs.forEach(function (f) { f.el.style.left = f.x + 'px'; f.el.style.top = f.y + 'px'; f.ax = q.x + f.x; f.ay = q.y + f.y; f.dim.textContent = f.w + ' × ' + f.h; }); });
    var cf = frames[0]; cf.ax = 0; cf.ay = -(cover.querySelector('.hero img').offsetHeight + 40); cf.w = cw; cf.h = chh - cf.ay;
    var pts = [{ x: cw / 2, y: chh / 2 }].concat(secs.map(function (q) { return { x: q.x + q.w / 2, y: q.y + q.h / 2 }; })), d = 'M' + pts[0].x + ' ' + pts[0].y;
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i]; d += Math.abs(a.x - b.x) > Math.abs(a.y - b.y) ? 'C' + (a.x + b.x) / 2 + ' ' + (a.y - 260) + ' ' + (a.x + b.x) / 2 + ' ' + (b.y + 260) + ' ' + b.x + ' ' + b.y : 'C' + (a.x + 500) + ' ' + (a.y + b.y) / 2 + ' ' + (b.x - 500) + ' ' + (a.y + b.y) / 2 + ' ' + b.x + ' ' + b.y; }
    wire.firstChild.setAttribute('d', d);
    var xs = secs.map(function (q) { return q.x; }).concat(0), xe = secs.map(function (q) { return q.x + q.w; }).concat(cw), ye = secs.map(function (q) { return q.y + q.h; });
    box = { x: Math.min.apply(null, xs), y: cf.ay }; box.w = Math.max.apply(null, xe) - box.x; box.h = Math.max.apply(null, ye) - box.y;
    var mw = 210, ms = mw / box.w; mini.style.width = mw + 'px'; mini.style.height = box.h * ms + 'px'; mini.ms = ms;
    mini.innerHTML = '<i style="--c:var(--ink);left:' + (0 - box.x) * ms + 'px;top:' + (0 - box.y) * ms + 'px;width:' + cw * ms + 'px;height:' + chh * ms + 'px"></i>' + secs.map(function (q) { return '<i class="k-' + q.c.key + '" style="left:' + (q.x - box.x) * ms + 'px;top:' + (q.y - box.y) * ms + 'px;width:' + q.w * ms + 'px;height:' + q.h * ms + 'px"></i>'; }).join('') + '<u></u>';
  }

  /* camera */
  var vw = function () { return view.clientWidth; }, vh = function () { return view.clientHeight; }, lz = 0;
  function paint(done) {
    world.style.transform = 'translate(' + px + 'px,' + py + 'px) scale(' + z + ')';
    if (done || Math.abs(Math.log(z / (lz || 1e-3))) > .12) { lz = z; world.style.setProperty('--z', z); $('pc').textContent = Math.round(z * 100) + '%'; }
    var g = 100 * z; while (g < 50) g *= 5; view.style.backgroundImage = 'linear-gradient(rgba(17,18,18,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(17,18,18,.06) 1px,transparent 1px)'; view.style.backgroundSize = g + 'px ' + g + 'px'; view.style.backgroundPosition = px + 'px ' + py + 'px';
    rulers();
    var u = mini.lastChild, s = mini.ms; if (u) u.style.cssText = 'left:' + (-px / z - box.x) * s + 'px;top:' + (-py / z - box.y) * s + 'px;width:' + vw() / z * s + 'px;height:' + vh() / z * s + 'px';
    var f = frames[cur]; if (f && !f.cover) guide.style.transform = 'translate(' + Math.min(vw() - 150, px + (f.ax + f.w) * z - 26) + 'px,' + Math.max(40, Math.min(vh() - 260, py + f.ay * z + 34)) + 'px)';
  }
  function rulers() {
    var w = vw(), h = vh(), T = small ? 22 : 28, dpr = Math.min(2, devicePixelRatio || 1), step = 100; while (step * z < 60) step *= step === 100 || step === 1000 ? 5 : 2;
    [[rx, w, T, px], [ry, T, h, py]].forEach(function (r, v) {
      var c = r[0], g = c.getContext('2d'); if (c.width !== Math.round(r[1] * dpr) || c.height !== Math.round(r[2] * dpr)) { c.width = r[1] * dpr; c.height = r[2] * dpr; c.style.width = r[1] + 'px'; c.style.height = r[2] + 'px'; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, r[1], r[2]); g.fillStyle = '#8b8c8c'; g.font = '10px "Inter Display",sans-serif';
      var len = v ? h : w, o = r[3], a = Math.floor(-o / z / step) * step;
      for (var m = a; m * z + o < len; m += step / 2) { var p = m * z + o, big = Math.abs(m / step % 1) < .01; if (v) { g.fillRect(T - (big ? 9 : 5), p, big ? 9 : 5, 1); if (big) { g.save(); g.translate(10, p + 4); g.rotate(-Math.PI / 2); g.textAlign = 'right'; g.fillText(m, 0, 0); g.restore(); } } else { g.fillRect(p, T - (big ? 9 : 5), 1, big ? 9 : 5); if (big) g.fillText(m, p + 4, 11); } }
      g.fillStyle = '#cfcfcf'; if (v) g.fillRect(T - 1, 0, 1, h); else g.fillRect(0, T - 1, w, 1);
    });
  }
  function fly(nx, ny, nz, ms) {
    cancelAnimationFrame(anim); if (L.reduce || !ms) { px = nx; py = ny; z = nz; paint(true); return; }
    // Move the point at the centre of the screen, easing zoom on a log scale, with a small lift on long trips.
    var W = vw() / 2, H = vh() / 2, ax = (W - px) / z, ay = (H - py) / z, bx = (W - nx) / nz, by = (H - ny) / nz, z0 = z, t0 = performance.now(), dist = Math.hypot((bx - ax) * Math.min(z0, nz) / vw(), (by - ay) * Math.min(z0, nz) / vh()), lift = Math.min(.75, Math.max(0, dist - .8) * .3);
    (function step(t) { var k = Math.min(1, Math.max(0, (t - t0) / ms)), e = k < .5 ? 8 * k * k * k * k : 1 - Math.pow(-2 * k + 2, 4) / 2; z = Math.exp(Math.log(z0) + (Math.log(nz) - Math.log(z0)) * e - Math.sin(Math.PI * e) * lift); px = W - (ax + (bx - ax) * e) * z; py = H - (ay + (by - ay) * e) * z; paint(k === 1); if (k < 1) anim = requestAnimationFrame(step); })(t0);
  }
  var pad = function () { return innerWidth > 1100 ? { l: 160, r: 150, t: 60, b: 96 } : { l: small ? 26 : 50, r: small ? 14 : 50, t: 44, b: 156 }; };
  function fit(b, max, ms) { var p = pad(), W = vw() - p.l - p.r, H = vh() - p.t - p.b, nz = Math.min(max, W / b.w, H / b.h); if (small && max >= 1) nz = Math.min(1, W / b.w); fly(p.l + (W - b.w * nz) / 2 - b.x * nz, p.t + Math.max(0, H - b.h * nz) / 2 - b.y * nz, nz, ms); }
  function overview(ms) { mark(-1); fit(box, .5, ms); }

  var setNav = L.nav(function (i) { stop(); focus(frames.findIndex(function (f) { return f.c === C[i]; })); });
  function mark(i) {
    var was = frames[cur]; if (was) was.el.classList.remove('now'); if (i < 0) { setNav(-1); guide.classList.remove('on'); $('where').textContent = 'The whole book'; return; }
    cur = i; var f = frames[i]; if (!f.cover) f.el.classList.add('now'); setNav(f.c ? C.indexOf(f.c) : -1); $('where').textContent = f.cover ? 'Cover' : (f.head ? f.c.n + ' ' + f.t : f.c.short + ' / ' + f.t);
    var h = guide.querySelector('.hand'); h.textContent = f.note; h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); guide.classList.toggle('on', !f.cover && !f.head);
  }
  function focus(i, ms) { i = (i + frames.length) % frames.length; mark(i); var f = frames[i]; fit({ x: f.ax, y: f.ay, w: f.w, h: f.h }, f.cover ? .95 : 1.1, ms == null ? 1000 : ms); if (f.c) try { history.replaceState(null, '', '#' + f.c.id); } catch (e) {} }

  /* tour: steps frame by frame until someone takes the wheel */
  var pl = document.querySelector('.pl');
  function stop() { clearInterval(tour); tour = 0; pl.setAttribute('aria-pressed', 'false'); pl.textContent = 'Tour'; }
  function play() { if (tour) return stop(); focus(cur + 1); tour = setInterval(function () { if (cur + 1 >= frames.length) { stop(); return overview(1400); } focus(cur + 1); }, 4800); pl.setAttribute('aria-pressed', 'true'); pl.textContent = 'Stop'; }
  $('start').addEventListener('click', play);
  function zoomAt(k, x, y) { cancelAnimationFrame(anim); var n = Math.max(.04, Math.min(3, z * k)); px = x - (x - px) * n / z; py = y - (y - py) * n / z; z = n; paint(true); }
  var acts = { prev: function () { stop(); focus(cur - 1); }, next: function () { stop(); focus(cur + 1); }, play: play, all: function () { stop(); overview(1100); }, 'in': function () { stop(); zoomAt(1.25, vw() / 2, vh() / 2); }, out: function () { stop(); zoomAt(.8, vw() / 2, vh() / 2); } };
  $('tools').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) acts[b.dataset.a](); });

  /* hands: drag, flick, pinch, wheel, keys */
  var LIVE = 'button,a,input,textarea,label,[contenteditable],[role=button]', ps = {}, moved = 0, vx = 0, vy = 0, pinch = 0, photo = null;
  var pt = function (e) { var r = view.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  view.addEventListener('pointerdown', function (e) {
    if (e.target.closest(LIVE) || e.button) return; cancelAnimationFrame(anim); stop(); ps[e.pointerId] = pt(e); moved = 0; vx = vy = 0; pinch = 0;
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
  });
  addEventListener('pointermove', function (e) {
    var a = ps[e.pointerId]; if (!a) return; var b = pt(e), ids = Object.keys(ps); moved += Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    if (ids.length === 2) { ps[e.pointerId] = b; var p = ps[ids[0]], q = ps[ids[1]], d = Math.hypot(p.x - q.x, p.y - q.y); if (pinch) zoomAt(d / pinch, (p.x + q.x) / 2, (p.y + q.y) / 2); pinch = d; return; }
    if (moved > 5) view.classList.add('drag'); vx = b.x - a.x; vy = b.y - a.y; px += vx; py += vy; ps[e.pointerId] = b; paint();
  });
  function up(e) {
    if (!ps[e.pointerId]) return; delete ps[e.pointerId]; pinch = 0; view.classList.remove('drag');
    if (moved < 6 && e.type === 'pointerup') { var t = e.target.closest && e.target.closest('.fr'), i = frames.findIndex(function (f) { return f.el === t; }); if (i > -1 && i !== cur || i > -1 && z < .4) { photo = true; setTimeout(function () { photo = null; }, 60); focus(i); } return; }
    if (!L.reduce) (function glide() { vx *= .93; vy *= .93; px += vx; py += vy; paint(); if (Math.abs(vx) + Math.abs(vy) > .4) anim = requestAnimationFrame(glide); })();
  }
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  // A drag that ends on a photo, or the click that selects its frame, should not open it.
  view.addEventListener('click', function (e) { if ((moved > 5 || photo) && !e.target.closest(LIVE)) { e.stopPropagation(); e.preventDefault(); } }, true);
  view.addEventListener('wheel', function (e) {
    e.preventDefault(); stop(); cancelAnimationFrame(anim); var p = pt(e), u = e.deltaMode ? 30 : 1; if (e.ctrlKey || e.metaKey) return zoomAt(Math.exp(-e.deltaY * u * .008), p.x, p.y);
    px -= (e.shiftKey ? e.deltaY : e.deltaX) * u; py -= (e.shiftKey ? 0 : e.deltaY) * u; paint();
  }, { passive: false });
  addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,[contenteditable]') || $('lightbox').classList.contains('open')) return;
    var a = { ArrowRight: 'next', ArrowLeft: 'prev', '+': 'in', '=': 'in', '-': 'out', '0': 'all' }[e.key]; if (a) { e.preventDefault(); acts[a](); }
  });
  // Tabbing into a frame that is off screen brings the board to it.
  view.addEventListener('focusin', function (e) { view.scrollTop = view.scrollLeft = 0; if (!e.target.matches(':focus-visible')) return; var t = e.target.closest('.fr'), i = frames.findIndex(function (f) { return f.el === t; }); if (i > -1 && i !== cur) { stop(); focus(i); } });
  view.addEventListener('scroll', function () { view.scrollTop = view.scrollLeft = 0; });
  function miniGo(e) { var r = mini.getBoundingClientRect(), x = (e.clientX - r.left) / mini.ms + box.x, y = (e.clientY - r.top) / mini.ms + box.y; cancelAnimationFrame(anim); px = vw() / 2 - x * z; py = vh() / 2 - y * z; paint(); }
  mini.addEventListener('pointerdown', function (e) { stop(); mini.setPointerCapture(e.pointerId); miniGo(e); }); mini.addEventListener('pointermove', function (e) { if (mini.hasPointerCapture(e.pointerId)) miniGo(e); });

  /* open on the whole book, then fly in */
  function startAt() { var i = frames.findIndex(function (f) { return f.c && '#' + f.c.id === location.hash; }); return i < 0 ? 0 : i; }
  function init() { layout(); fit(box, .5, 0); cur = startAt(); if (L.reduce) focus(cur, 0); else setTimeout(function () { focus(cur, 1700); }, 420); }
  (document.fonts && document.fonts.ready || Promise.resolve()).then(init);
  addEventListener('hashchange', function () { stop(); focus(startAt()); });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); focus(cur, 0); }, 120); });
  // Frames can grow (an opened voice trait), so lay the board out again when they do.
  if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (!box) return; if (frames.some(function (f) { return f.c && Math.abs(f.el.offsetHeight - f.h) > 1; })) { layout(); paint(true); } }); frames.forEach(function (f) { if (f.c) ro.observe(f.el); }); }
})();
