(function () {
  var L = LOOK, C = L.chapters, root = document.documentElement, pile = document.getElementById('pile'), tabs = document.getElementById('tabs'), cur = -1, want = -1;
  root.classList.add('js');
  var WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'][C.length];
  pile.style.setProperty('--n', C.length);
  pile.innerHTML = C.map(function (c, i) { return '<a class="fold k-' + c.key + '" href="#' + c.id + '" style="--i:' + i + ';--t:' + (i * 31 % 76) + '"><i></i><b>' + L.glyph(c.icon) + c.n + ' ' + c.name + '</b></a>'; }).join('');
  tabs.innerHTML = '<div role="tablist" aria-label="Folders"><button class="home" type="button" aria-label="Back to the drawer">&larr; All</button>' + C.map(function (c, i) { return '<button role="tab" type="button" id="tab-' + c.id + '" aria-controls="' + c.id + '" class="k-' + c.key + '" data-i="' + i + '">' + c.short + '</button>'; }).join('') + '</div>';
  var tabEls = [].slice.call(tabs.querySelectorAll('[role=tab]'));

  C.forEach(function (c, i) {
    c.el.setAttribute('role', 'tabpanel'); c.el.setAttribute('aria-labelledby', 'tab-' + c.id);
    var wrap = L.el('div', 'in-ch'), sheets = L.el('div', 'sheets'), head = c.el.querySelector('.ch-head'); head.dataset.n = 'Folder ' + c.n + ' of ' + C.length;
    c.blks.forEach(function (b, j) {
      var s = L.el('article', 'sheet'); s.style.cssText = '--r:' + [-.5, .4, -.3, .55][j % 4] + 'deg;--i:' + Math.min(j, 3); s.id = 's-' + b.id;
      if (b.dataset.note) s.appendChild(L.el('span', 'slip', b.dataset.note)); s.appendChild(b); sheets.appendChild(s);
    });
    if (c.blks.length > 1) { var ol = L.el('ol', '', c.blks.map(function (b) { return '<li><a href="#s-' + b.id + '">' + b.dataset.t + '</a></li>'; }).join('')); head.appendChild(ol);
      ol.addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); var s = document.getElementById(a.hash.slice(1)); s.classList.add('in'); s.scrollIntoView({ behavior: L.reduce ? 'auto' : 'smooth' }); }); }
    wrap.appendChild(head); wrap.appendChild(sheets); c.el.appendChild(wrap);
    var n = C[i + 1], a = L.el('a', 'next', '<b>' + (n ? n.name : 'Back to the drawer') + '</b><span class="mono">' + (n ? 'Next folder' : 'That was all ' + WORD) + '</span>');
    a.href = n ? '#' + n.id : '#top'; a.style.cssText = n ? '--nc:var(--' + n.key + ');--nt:' + (getComputedStyle(n.el).getPropertyValue('--cx') || 'var(--ink)') : '--nc:var(--ink);--nt:#fff'; c.el.appendChild(a);
  });

  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });

  function apply(i) {
    cur = i; root.classList.toggle('open', i > -1);
    C.forEach(function (c, j) { c.el.classList.toggle('now', j === i); });
    tabEls.forEach(function (t, j) { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
    scrollTo({ top: 0, behavior: 'instant' });
    if (i < 0) return;
    var strip = tabs.firstChild, t = tabEls[i]; strip.scrollLeft = t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2;
    C[i].el.querySelectorAll('.sheet').forEach(function (s) { s.classList.remove('in'); io.observe(s); });
  }
  // The folder you pick is the thing that grows into the page (and shrinks back).
  function show(i) {
    if (i === want) return; want = i; // Back fires popstate and hashchange for the same move
    var from = cur < 0 && i > -1 ? pile.children[i] : null, to = i < 0 && cur > -1 ? pile.children[cur] : null;
    if (!document.startViewTransition || L.reduce) return apply(i);
    if (from) from.style.viewTransitionName = 'folder';
    var vt = document.startViewTransition(function () { if (from) from.style.viewTransitionName = ''; apply(i); if (to) to.style.viewTransitionName = 'folder'; });
    vt.ready.catch(function () {}); // a quicker second pick skips the first morph
    vt.finished.finally(function () { if (to) to.style.viewTransitionName = ''; });
  }
  function route() { var id = location.hash.slice(1), i = C.findIndex(function (c) { return c.id === id; }); show(i); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('.fold,.next'); if (a) { e.preventDefault(); go(a.hash); return; }
    var t = e.target.closest('.tabs button'); if (t) go(t.dataset.i ? '#' + C[t.dataset.i].id : '#top');
  });
  function go(h) { if (location.hash === h) route(); else { try { history.pushState(null, '', h); } catch (e) {} var i = C.findIndex(function (c) { return '#' + c.id === h; }); show(i); } }
  tabs.addEventListener('keydown', function (e) {
    var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || cur < 0) return; e.preventDefault();
    var n = (cur + d + C.length) % C.length; go('#' + C[n].id); tabEls[n].focus({ preventScroll: true });
  });
  addEventListener('popstate', route); addEventListener('hashchange', route);
  if (location.hash.length > 1) route();
})();
