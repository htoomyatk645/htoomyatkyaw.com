(function () {
  var L = LOOK, C = L.chapters, root = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var scope = $('scope'), dots = $('dots'), cat = $('cat'), hero = $('hero'), shiftT = $('shiftT'), torch = document.querySelector('.torch');
  root.classList.add('js');
  var STEP = 360 / C.length, RAD = [.415, .3, .43, .33, .42, .3, .43, .33, .4], bear = C.map(function (c, i) { return 20 + i * STEP; });

  /* chapters: a dot on the scope, and blocks that a ring uncovers */
  dots.innerHTML = C.map(function (c, i) { var a = bear[i] * Math.PI / 180, r = RAD[i % RAD.length] * 100; return '<a class="dot" href="#' + c.id + '" style="--x:' + (Math.sin(a) * r).toFixed(2) + ';--y:' + (-Math.cos(a) * r).toFixed(2) + '"><i></i><b>' + c.short + '</b></a>'; }).join('');
  dots.style.cssText = 'position:absolute;inset:0'; var dot = [].slice.call(dots.children);
  $('ticks').innerHTML = Array.from({ length: 72 }, function (_, i) { return '<path transform="rotate(' + i * 5 + ')" d="M0-310v' + (i % 6 ? 6 : 14) + '"/>'; }).join('');
  cat.querySelectorAll('.ey path').forEach(function (p) { var g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'lid'); p.parentNode.insertBefore(g, p); g.appendChild(p); });
  C.forEach(function (c, i) {
    c.el.querySelector('.ch-head').dataset.b = ('00' + Math.round(bear[i])).slice(-3);
    c.blks.forEach(function (b) {
      var s = L.el('article', 'spot', '<h3 class="spot-h"><i></i><span>' + b.dataset.t + '</span>' + (b.dataset.note ? '<span class="hand">' + b.dataset.note + '</span>' : '') + '</h3>'), f = L.el('div', 'spot-b');
      b.parentNode.insertBefore(s, b); L.handles(f); f.appendChild(b); s.appendChild(f);
    });
  });
  var end = L.el('section', 'end-n', '<p>Extraordinary care starts with smarter operations.</p><a class="act dark" href="#top">Back to the start</a><a class="act" href="' + document.querySelector('.back').getAttribute('href') + '">Read the case study</a>'); $('files').appendChild(end);
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); setTimeout(function () { e.target.classList.add('done'); }, 1500); }); }, { rootMargin: '0px 0px -16% 0px' });
  document.querySelectorAll('.spot').forEach(function (s) { io.observe(s); });

  function goTo(y) { scrollTo({ top: y, behavior: L.reduce ? 'auto' : 'smooth' }); }
  function pick(i) { goTo(C[i].el.offsetTop); try { history.replaceState(null, '', '#' + C[i].id); } catch (e) {} }
  dot.forEach(function (d, i) { d.addEventListener('click', function (e) { e.preventDefault(); pick(i); }); });
  $('go').addEventListener('click', function () { pick(0); });
  end.firstElementChild.nextElementSibling.addEventListener('click', function (e) { e.preventDefault(); goTo(0); });
  var setNav = L.nav(pick);

  /* scroll: where the scope stands, which chapter it is on, where the hand points */
  var cur = -2, ang = -40, target = 0, idle = true, wide, tops, geo;
  function measure() {
    wide = innerWidth > 1000; tops = C.map(function (c) { return c.el.offsetTop; }); tops.push(end.offsetTop);
    var S = scope.offsetWidth, h = innerHeight; geo = { x0: innerWidth * .72 - S / 2, x1: innerWidth * .23 - S / 2, y0: 48 + (h - 48) / 2 - S / 2, y1: 48 + (h - 110) / 2 - S / 2, k: Math.min(1, innerWidth * .4 / S) }; onScroll();
  }
  function onScroll() {
    var y = scrollY, h = innerHeight, i = -1, p = Math.min(1, y / (h * .5)), e = p * p * (3 - 2 * p), line = y + h * .4;
    if (wide) { scope.style.transform = 'translate(' + (geo.x0 + (geo.x1 - geo.x0) * e) + 'px,' + (geo.y0 + (geo.y1 - geo.y0) * e) + 'px) scale(' + (1 + (geo.k - 1) * e) + ')'; hero.style.setProperty('--ho', Math.max(0, 1 - p * 2.2)); }
    shiftT.classList.toggle('on', p > .8);
    while (i + 1 < C.length && tops[i + 1] <= line) i++;
    idle = i < 0 && p < .1;
    target = i < 0 ? bear[0] - 50 * (1 - p) : bear[i] + STEP * .8 * Math.min(1, (line - tops[i]) / (tops[i + 1] - tops[i]));
    if (L.reduce) scope.style.setProperty('--a', bear[Math.max(0, i)] + 'deg'); // no turning, just pointing
    if (i !== cur) { cur = i; dot.forEach(function (d, j) { if (j === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); }); setNav(i); }
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe($('files'));

  /* the leopard: eyes on the pointer, or on the chapter you are reading */
  var mx = null, my, seen = 0;
  addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; mx = e.clientX; my = e.clientY; seen = performance.now(); torch.classList.add('on'); torch.style.setProperty('--mx', mx + 'px'); torch.style.setProperty('--my', my + 'px'); }, { passive: true });
  function look(t) {
    var dx, dy, b;
    if (mx !== null && t - seen < 4000) { b = cat.getBoundingClientRect(); dx = mx - b.left - b.width / 2; dy = my - b.top - b.height / 2; }
    else { var a = ang * Math.PI / 180; dx = Math.sin(a) * 300; dy = -Math.cos(a) * 300; }
    var n = Math.hypot(dx, dy) || 1, k = Math.min(1, n / 220); cat.style.setProperty('--ex', dx / n * 10 * k + 'px'); cat.style.setProperty('--ey', dy / n * 8 * k + 'px');
  }
  setTimeout(function () { cat.classList.add('awake'); }, 1500);
  function ping(i) { var d = dot[i]; d.classList.remove('ping'); void d.offsetWidth; d.classList.add('ping'); }
  var last = 0, nextLook = 0, nextBlink = 5000;
  function frame(t) {
    var dt = Math.min(50, t - last); last = t; requestAnimationFrame(frame);
    if (!wide && scrollY > innerHeight * 2) return; // the scope is off screen on a phone
    var was = ang; if (idle || !wide) ang += dt * .045; else { var d = ((target - ang) % 360 + 540) % 360 - 180; ang += d * Math.min(1, dt * .006); }
    if (ang !== was) { scope.style.setProperty('--a', ang + 'deg'); bear.forEach(function (b, i) { var o = ((was - b) % 360 + 540) % 360 - 180, n = ((ang - b) % 360 + 540) % 360 - 180; if (o * n <= 0 && Math.abs(o) < 90 && o !== n) ping(i); }); }
    if (t > nextLook) { look(t); nextLook = t + 60; }
    if (t > nextBlink) { cat.classList.remove('blink'); void cat.offsetWidth; cat.classList.add('blink'); nextBlink = t + 3500 + Math.random() * 4000; }
  }

  /* night shift, day shift: the lights come up from the switch */
  var btn = [].slice.call(shiftT.children);
  function shift(day) { root.classList.toggle('day', day); btn.forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.shift === 'day') === day); }); }
  btn.forEach(function (b) { b.addEventListener('click', function () {
    var day = b.dataset.shift === 'day'; if (root.classList.contains('day') === day) return;
    if (!document.startViewTransition || L.reduce) return shift(day);
    var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)), vt = document.startViewTransition(function () { shift(day); });
    vt.ready.then(function () { root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 750, easing: 'cubic-bezier(.5,0,.15,1)', pseudoElement: '::view-transition-new(root)' }); }).catch(function () {});
  }); });

  measure(); if (!L.reduce) requestAnimationFrame(frame);
  if (location.hash.length > 1) { var i0 = C.findIndex(function (c) { return '#' + c.id === location.hash; }); if (i0 > -1) scrollTo({ top: C[i0].el.offsetTop, behavior: 'instant' }); }
})();
