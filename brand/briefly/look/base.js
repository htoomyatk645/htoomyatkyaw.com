/* Shared by all three directions: chapter list, colours, side nav, cursor. */
var LOOK = (function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEYS = ['cyan', 'yellow', 'pink', 'green'];
  // One solid glyph per chapter, on the same 24 grid as the case study nav.
  var GLYPH = {
    foundation: 'M2 22V11L12 2l10 9v11h-6v-6a4 4 0 0 0-8 0v6z',
    voice: 'M2 3h20v14H12l-6 5v-5H2z',
    logo: 'M12 2a9 9 0 0 1 9 9v11l-4-3-5 3-5-3-4 3V11a9 9 0 0 1 9-9zM8 10v4h2v-4zm6 0v4h2v-4z',
    digital: 'M6 1h12v22H6zm3 17v2h6v-2z',
    color: 'M12 1c5 6 8 9 8 13a8 8 0 0 1-16 0c0-4 3-7 8-13z',
    gradient: 'M2 3h5v18H2zm7 0h4v18H9zm6 0h3v18h-3zm5 0h2v18h-2z',
    type: 'M3 3h18v6h-3V7h-4v11h3v3H7v-3h3V7H6v2H3z',
    icons: 'M2 2h9v9H2zm11 5a4.500 4.500 0 1 0 9 0 4.500 4.500 0 1 0-9 0M2 22l4.500-9 4.500 9zm11-9h9v9h-9z',
    imagery: 'M2 3h20v18H2zm3 14h14l-5-7-4 5-2-2zM6 6v3h3V6z',
    'in-use': 'M4 2h3v2h14l-3 5 3 5H7v8H4z',
    downloads: 'M9 2h6v8h5l-8 8-8-8h5zM3 20h18v2H3z'
  };
  var SHORT = { foundation: 'Basics', voice: 'Voice', logo: 'Logo', digital: 'Marks', color: 'Color', gradient: 'Gradient', type: 'Type', icons: 'Icons', imagery: 'Imagery', 'in-use': 'In use', downloads: 'Files' };
  var chapters = [].slice.call(document.querySelectorAll('.ch')).map(function (el, i) {
    el.classList.add('k-' + KEYS[i % 4]);
    return { el: el, id: el.id, n: el.dataset.n, name: el.dataset.name, short: SHORT[el.id], key: KEYS[i % 4], blks: [].slice.call(el.querySelectorAll('.blk')) };
  });
  function glyph(id) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="' + GLYPH[id] + '"/></svg>'; }
  function handles(el) { el.insertAdjacentHTML('afterbegin', '<i class="hd"></i><i class="hd"></i><i class="hd"></i><i class="hd"></i>'); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // Side nav. onPick(chapter index) decides what "go there" means.
  function nav(onPick) {
    var n = el('nav', 'cnav', '<ol><li class="cnav-i" aria-hidden="true"></li>' + chapters.map(function (c) { return '<li><a href="#' + c.id + '">' + glyph(c.id) + c.short + '</a></li>'; }).join('') + '</ol>');
    n.setAttribute('aria-label', 'Chapters'); document.body.appendChild(n);
    var links = n.querySelectorAll('a'), ind = n.querySelector('.cnav-i'), ol = n.firstChild, cur = -1;
    [].forEach.call(links, function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); onPick(i); }); });
    function place() {
      var a = links[cur]; ind.style.opacity = a ? 1 : 0; if (!a) return;
      ind.style.transform = 'translate(' + a.offsetLeft + 'px,' + a.offsetTop + 'px)'; ind.style.width = a.offsetWidth + 'px'; ind.style.height = a.offsetHeight + 'px';
      if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: a.offsetLeft - (ol.clientWidth - a.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
    addEventListener('resize', place);
    return function (i) { if (i === cur) return; cur = i; [].forEach.call(links, function (a, j) { if (j === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); place(); };
  }

  // The "YOU" cursor that trails the pointer on every portfolio page.
  if (matchMedia('(hover:hover)').matches && !reduce) {
    var you = el('div', 'you', '<b>YOU</b>'), x = 0, y = 0, tx = 0, ty = 0, on = false; you.setAttribute('aria-hidden', 'true'); document.body.appendChild(you);
    addEventListener('pointermove', function (e) { tx = e.clientX + 14; ty = e.clientY + 16; if (!on) { on = true; x = tx; y = ty; you.classList.add('on'); requestAnimationFrame(loop); } }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { on = false; you.classList.remove('on'); });
    var loop = function () { x += (tx - x) * .2; y += (ty - y) * .2; you.style.transform = 'translate(' + x + 'px,' + y + 'px)'; if (on) requestAnimationFrame(loop); };
  }
  return { reduce: reduce, chapters: chapters, glyph: glyph, handles: handles, el: el, nav: nav };
})();
