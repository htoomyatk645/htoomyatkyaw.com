(function () {
  var K = KIT, $ = K.$;
  $('favicon').href = K.uri('tile_app');
  K.all('[data-bgsvg]').forEach(function (e) { e.style.backgroundImage = 'url("' + K.uri(e.dataset.bgsvg) + '")'; if (/emblem/.test(e.dataset.bgsvg)) e.style.backgroundSize = 'auto 70%'; });
  var C = [
    ['Phantom Black', '#101310', '70%', 'The dominant surface.'], ['Radar Green', '#D5F5A3', '2%', 'The signal. Deliberate emphasis only.'],
    ['Ghost White', '#F1F3EC', '20%', 'Readable content and light surfaces.'], ['Shadow Green', '#343C32', '8%', 'Hierarchy and support.'], ['Amber', '#D9A441', 'Eyes only', 'The leopard\'s eyes. Nowhere else.']
  ].map(function (c) { return { n: c[0], hex: c[1], tier: c[2], role: c[3] }; });
  K.swatches(C); K.contrast(C.slice(0, 4), '#D5F5A3', '#101310'); K.tester(); K.lightbox();
  K.stage({ clear: .5, onpick: function (b) { var s = $('logoSize'), em = /emblem/.test(b.dataset.v); if (em && +s.value > 260) s.value = 160; if (!em && +s.value < 200) s.value = 340; } });
  K.gradients([
    { n: 'Phantom Depth', css: 'linear-gradient(90deg, #101310 0%, #343C32 100%)', use: 'Default dark hero and deck background.' },
    { n: 'Radar Pulse', css: 'linear-gradient(90deg, #343C32 0%, #829C5D 60%, #D5F5A3 100%)', use: 'Large accent panels and signal visualization.' },
    { n: 'Ghost Light', css: 'linear-gradient(90deg, #F1F3EC 0%, #D5F5A3 100%)', use: 'Light editorial surfaces and presentation covers.' },
    { n: 'Ambient Field', css: 'radial-gradient(#343C32 0%, #1B2419 55%, #101310 100%)', use: 'Low-contrast spatial backgrounds.' },
    { n: 'Signal Bloom', css: 'radial-gradient(#D5F5A3 0%, #536C3D 45%, #101310 100%)', use: 'Sensor glow. Decorative graphics only.' },
    { n: 'Stealth Horizon', css: 'linear-gradient(90deg, #101310 0%, #202B20 65%, #536C3D 100%)', use: 'Subtle dark campaign backgrounds.' }
  ]);

  /* pull the face apart: the offsets are the logo intro's own */
  var ap = $('apart'), r = $('apR');
  function apart() { var k = 1 - r.value / 100; ap.style.setProperty('--k', k); $('apO').textContent = k === 0 ? 'Whole' : k > .98 ? 'Scattered' : 100 - Math.round(k * 100) + '%'; }
  r.addEventListener('input', function () { ap.classList.add('drag'); apart(); }); r.addEventListener('change', function () { ap.classList.remove('drag'); });
  if (!K.reduce) new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { o.disconnect(); r.value = 0; ap.classList.add('drag'); apart(); setTimeout(function () { ap.classList.remove('drag'); r.value = 100; apart(); }, 700); } }, { threshold: .7 }).observe(ap);

  /* grid, dot, ring */
  var S = $('spS'), NS = 'http://www.w3.org/2000/svg', cur, pts = [];
  function mk(t, c, p) { var e = document.createElementNS(NS, t); e.setAttribute('class', c); (p || S).appendChild(e); return e; }
  var grid = mk('path', 'g');
  function lines() { var w = S.clientWidth, h = S.clientHeight, d = '', i; for (i = 40; i < w; i += 40) d += 'M' + i + ' 0V' + h; for (i = 40; i < h; i += 40) d += 'M0 ' + i + 'H' + w; grid.setAttribute('d', d); }
  function draw(p) {
    var R = 26 + (100 - p.v) * 1.15, sure = p.v >= 35;
    [[p.r, R], [p.r2, sure ? R * 1.6 : 0], [p.d, sure ? 6 : 0]].forEach(function (a) { a[0].style.r = a[1] + 'px'; }); p.r.setAttribute('stroke-dasharray', sure ? 'none' : '5 6');
    $('spO').textContent = p.v + '%'; $('spL').textContent = sure ? 'Detected, give or take the ring' : 'Somewhere in here';
  }
  function put(x, y, v) {
    if (pts.length > 7) pts.shift().g.remove(); var g = mk('g', ''), p = { g: g, v: v, r2: mk('circle', 'r2', g), r: mk('circle', 'r', g), d: mk('circle', 'd', g) };
    [p.r, p.r2, p.d].forEach(function (c) { c.setAttribute('cx', x); c.setAttribute('cy', y); c.style.r = '0px'; }); pts.push(p); cur = p; void g.getBoundingClientRect(); draw(p);
  }
  S.addEventListener('click', function (e) { var b = S.getBoundingClientRect(); put((e.clientX - b.left) * S.clientWidth / b.width, (e.clientY - b.top) * S.clientHeight / b.height, +$('spR').value); });
  $('spR').addEventListener('input', function (e) { if (cur) { cur.v = +e.target.value; draw(cur); } else $('spO').textContent = e.target.value + '%'; });
  $('spC').addEventListener('click', function () { pts.forEach(function (p) { p.g.remove(); }); pts = []; cur = null; $('spL').textContent = 'Click to place a dot'; });
  addEventListener('resize', lines); lines(); put(S.clientWidth * .24, 120, 20); put(S.clientWidth * .62, 200, 70);

  var css = ':root {\n' + C.map(function (c) { return '  --onhand-' + c.n.split(' ')[0].toLowerCase() + ': ' + c.hex + ';'; }).join('\n') + '\n  --onhand-font-identity: "Exo 2", sans-serif;\n  --onhand-font-reading: "IBM Plex Sans", sans-serif;\n  --onhand-font-technical: "IBM Plex Mono", monospace;\n}\n';
  K.downloads({ css: css }, 'the-onhand-look.html');
})();
