(function () {
  var L = LOOK, root = document.documentElement; root.classList.add('js');
  var SHAPES = [
    '<path d="M50 0 61 34 93 18 72 47 100 65 65 66 62 100 45 70 14 87 32 57 0 42 35 36z"/>',
    [0, 45, 90, 135].map(function (a) { return '<rect x="43" y="0" width="14" height="100" transform="rotate(' + a + ' 50 50)"/>'; }).join(''),
    '<circle cx="30" cy="30" r="29"/><circle cx="70" cy="70" r="29"/>',
    '<path d="M50 38C40 0 0 0 4 24c3 16 22 22 34 26C0 58 0 100 24 97c16-3 22-23 26-35 10 38 50 38 47 14-3-16-23-22-35-26 38-10 38-50 14-47-16 3-22 23-26 35z"/>'
  ];
  L.handles(document.querySelector('.hero h1'));
  var ruler = document.getElementById('ruler'), r = '';
  for (var x = 100; x < 3000; x += 100) r += '<span style="left:' + (x - 4) + 'px">' + x + '</span>'; ruler.innerHTML = r;

  var seams = [];
  L.chapters.forEach(function (c, ci) {
    var head = c.el.querySelector('.ch-head'), name = head.querySelector('.ch-name'), i = 0; head.dataset.n = c.n;
    var words = name.textContent; name.setAttribute('aria-label', words);
    name.innerHTML = words.split(' ').map(function (w) { return '<span class="w" aria-hidden="true">' + w.split('').map(function (l) { return '<span class="l" style="--i:' + (i++) + '">' + l + '</span>'; }).join('') + '</span>'; }).join(' ');
    c.el.insertAdjacentHTML('afterbegin', '<div class="shape" aria-hidden="true"><svg viewBox="0 0 100 100">' + SHAPES[ci % 4] + '</svg></div>');
    c.blks.forEach(function (b, j) {
      var row = L.el('div', 'row'), fr = L.el('div', 'frame'); b.parentNode.insertBefore(row, b);
      L.handles(fr); fr.appendChild(L.el('span', 'lab-t', c.n + '.' + (j + 1))); fr.appendChild(b); row.appendChild(fr);
      var m = L.el('div', 'margin', b.dataset.note ? '<span class="hand">' + b.dataset.note + '</span><svg viewBox="0 0 92 44" aria-hidden="true"><path pathLength="1" d="M88 10C66 40 38 40 8 24"/><path pathLength="1" d="M20 14 6 23l15 11"/></svg>' : ''); row.appendChild(m);
    });
    seams.push(seam(c.el, ci));
  });
  var endSeam = document.querySelector('.end'); endSeam.style.setProperty('--ct', '#fff'); seams.push(seam(endSeam, 2));

  // A seam is a bent line with square nodes. Each node hangs on a spring: scrolling
  // tugs them, and the pointer pushes the ones it passes near.
  function seam(host, k) {
    var n = 5, NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'seam'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<path class="fill"/><path class="ln"/>' + Array(n).join('<rect width="9" height="9"/>'); host.insertBefore(svg, host.firstChild);
    var pts = []; for (var i = 0; i <= n; i++) pts.push({ x: i / n + (i && i < n ? [0, .05, -.04, .03][(i + k) % 4] : 0), h: 70 + ((i + k) % 2 ? -34 : 26) + ((i * 7 + k * 5) % 11), y: 0, v: 0 });
    return { svg: svg, pts: pts, draw: function () {
      var w = innerWidth, s = pts.map(function (p) { return (p.x * w).toFixed(1) + ' ' + (p.h + p.y).toFixed(1); });
      svg.children[0].setAttribute('d', 'M' + s.join('L') + 'L' + w + ' 142L0 142z'); svg.children[1].setAttribute('d', 'M' + s.join('L'));
      for (var i = 1; i < pts.length - 1; i++) { var q = svg.children[i + 1]; q.setAttribute('x', pts[i].x * w - 4.5); q.setAttribute('y', pts[i].h + pts[i].y - 4.5); }
    } };
  }
  seams.forEach(function (s) { s.draw(); }); addEventListener('resize', function () { seams.forEach(function (s) { s.draw(); }); });
  var running = false, lastY = scrollY, mx = 0, my = -999, mvy = 0;
  function tick() {
    var live = false, dy = scrollY - lastY; lastY = scrollY;
    seams.forEach(function (s) {
      var t = s.svg.getBoundingClientRect(); if (t.bottom < -80 || t.top > innerHeight + 80) return;
      s.pts.forEach(function (p, i) {
        if (!i || i === s.pts.length - 1) return;
        p.v += Math.max(-14, Math.min(14, dy)) * .09 * (i % 2 ? 1 : .6);
        var near = 1 - Math.min(1, Math.hypot(p.x * innerWidth - mx, t.top + p.h + p.y - my) / 150); p.v += mvy * near * .25;
        p.v += -p.y * .06; p.v *= .88; p.y = Math.max(-34, Math.min(34, p.y + p.v)); if (Math.abs(p.v) + Math.abs(p.y) > .08) live = true;
      }); s.draw();
    }); mvy = 0;
    if (live) requestAnimationFrame(tick); else running = false;
  }
  function wake() { if (!running && !L.reduce) { running = true; requestAnimationFrame(tick); } }
  addEventListener('pointermove', function (e) { mvy = Math.max(-20, Math.min(20, e.clientY - my)); if (my === -999) mvy = 0; mx = e.clientX; my = e.clientY; wake(); }, { passive: true });

  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.ch-head,.row').forEach(function (e) { io.observe(e); });

  function go(id) { document.getElementById(id).scrollIntoView({ behavior: L.reduce ? 'auto' : 'smooth' }); try { history.replaceState(null, '', '#' + id); } catch (e) {} }
  var set = L.nav(function (i) { go(L.chapters[i].id); }), cnav = document.querySelector('.cnav');
  function onScroll() {
    var cur = -1, line = innerHeight * .45;
    L.chapters.forEach(function (c, i) { var b = c.el.getBoundingClientRect(); if (b.top < line) cur = i; if (b.top < innerHeight && b.bottom > 0) c.el.style.setProperty('--p', ((innerHeight - b.top) / (innerHeight + b.height)).toFixed(3)); });
    var end = endSeam.getBoundingClientRect().top < innerHeight * .6; cnav.classList.toggle('show', cur > -1 && !end); set(cur); wake();
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
