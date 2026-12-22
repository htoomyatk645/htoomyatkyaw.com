(function () {
  var K = KIT, $ = K.$;
  $('favicon').href = K.uri('icon_cobalt');
  K.all('[data-bgsvg]').forEach(function (e) { e.style.backgroundImage = 'url("' + K.uri(e.dataset.bgsvg) + '")'; });
  var C = [
    ['Midnight', '#101B35', 'Primary', 'Text, dark surfaces and the primary mark.'], ['Cobalt', '#2859E8', 'Primary', 'The brand blue. Main actions and brand moments.'],
    ['Glacier', '#A6C8FF', 'Primary', 'Soft light, highlights and the mark on Midnight.'], ['Photon', '#F8F9FC', 'Primary', 'The crisp white foundation.'],
    ['Deep', '#1839A5', 'Secondary', 'Gradient start and pressed states.'], ['Sky', '#67A2FF', 'Secondary', 'Gradient end and progress.'],
    ['Mist', '#E8F0FF', 'Secondary', 'Quiet panels and backgrounds.'], ['Slate', '#62718B', 'Secondary', 'Secondary text and captions.']
  ].map(function (c) { return { n: c[0], hex: c[1], tier: c[2], role: c[3] }; });
  K.swatches(C); K.contrast(C, '#101B35', '#F8F9FC'); K.tester(); K.lightbox(); K.stage({ clear: .257 }); // a quarter of the width, as a share of the height
  K.gradients([
    { n: 'Recall', css: 'linear-gradient(90deg, #1839A5 0%, #2859E8 50%, #67A2FF 100%)', use: 'The signature. Splash, app icon and covers.' },
    { n: 'Daybreak', css: 'linear-gradient(90deg, #2859E8 0%, #A6C8FF 50%, #F8F9FC 100%)', use: 'Light campaigns and welcome moments.' },
    { n: 'Deep Focus', css: 'linear-gradient(90deg, #101B35 0%, #1839A5 50%, #2859E8 100%)', use: 'Dark covers and night-time campaigns.' },
    { n: 'Clarity', css: 'linear-gradient(90deg, #E8F0FF 0%, #A6C8FF 100%)', use: 'Soft backdrops around a solid card, never inside it.' }
  ]);

  /* the mark, band by band */
  var an = $('anat'), pa = K.all('path', an), bt = K.all('button', an);
  function lit(i) { an.toggleAttribute('data-on', i > -1); pa.concat(bt).forEach(function (e) { e.classList.toggle('on', i > -1 && (e === pa[i] || e === bt[i])); }); }
  pa.concat(bt).forEach(function (e, j) { var i = j % 4; e.addEventListener('pointerenter', function () { lit(i); }); e.addEventListener('focus', function () { lit(i); }); e.addEventListener('click', function () { lit(i); }); });
  an.addEventListener('pointerleave', function () { lit(-1); });

  /* Cognitive Unfold: the timings come from the Figma motion spec */
  var S = $('plS'), head = document.createElement('u'), E = 'cubic-bezier(.16,1,.3,1)', raf; $('plT').appendChild(head);
  var parts = K.all('path', S).map(function (p, i) { return p.animate([{ opacity: 0, transform: 'translateX(-15px) scaleX(.12)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: i * 90, easing: E, fill: 'both' }); });
  parts.push(S.querySelector('svg').animate([{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 950, easing: E, fill: 'both' }));
  parts.push(S.querySelector('span').animate([{ clipPath: 'inset(0 100% 0 0)', transform: 'translateY(8px)', filter: 'blur(3px)', opacity: .3, letterSpacing: '.015em' }, { clipPath: 'inset(0 0 0 0)', transform: 'none', filter: 'blur(0px)', opacity: 1, letterSpacing: '-.045em' }], { duration: 800, delay: 500, easing: E, fill: 'both' }));
  parts.forEach(function (a) { a.pause(); });
  function at(ms) { parts.forEach(function (a) { a.currentTime = ms; }); $('plR').value = ms; $('plO').textContent = Math.round(ms) + ' ms'; head.style.left = 'calc(118px + (100% - 132px)*' + ms / 1300 + ')'; }
  function play() { cancelAnimationFrame(raf); if (K.reduce) return at(1300); var t0; raf = requestAnimationFrame(function f(t) { t0 = t0 || t; var ms = Math.min(1300, t - t0); at(ms); if (ms < 1300) raf = requestAnimationFrame(f); }); }
  $('plR').addEventListener('input', function (e) { cancelAnimationFrame(raf); at(+e.target.value); }); $('plP').addEventListener('click', play);
  K.group('[data-lay]', function (b) { S.classList.toggle('hz', !!b.dataset.lay); play(); }); at(1300);
  new IntersectionObserver(function (es) { if (es[0].isIntersecting) play(); }, { threshold: .6 }).observe(S);

  /* the brand book as its own deck */
  var CARDS = [
    ['What does Recursion promise, in four words?', 'Learn it. Keep it.', 'It lives on the welcome screen, not the splash.'],
    ['How much clear space does the Loop R need?', 'A quarter of its width, on every side.', 'Folder 03, Logo.'],
    ['When is green or amber allowed?', 'Only for study feedback.', 'Color means one thing: how well you remembered.'],
    ['Can a gradient sit behind a study card?', 'No. Reading surfaces stay solid.', 'Gradients are for brand moments.'],
    ['Which typeface carries due counts and intervals?', 'IBM Plex Mono.', 'Sora for the brand, Manrope for reading.'],
    ['How long is the Cognitive Unfold?', '1.3 seconds.', 'With a 90 ms stagger between parts.']
  ], q, card = $('dkCard'), rate = $('dkR'), done;
  function deal() {
    rate.hidden = true; card.classList.remove('open', 'swap'); void card.offsetWidth; card.classList.add('swap'); done = !q.length;
    var c = done ? ['That was the whole deck.', '', 'Tap to go again. Or don\'t. It will keep.'] : [q[0][0], q[0][1], 'Tap to reveal'];
    card.children[0].textContent = c[0]; card.children[1].textContent = c[1]; card.children[2].textContent = c[2];
    $('dkN').textContent = CARDS.length - q.length + ' of ' + CARDS.length; $('dkBar').style.setProperty('--p', (1 - q.length / CARDS.length) * 100 + '%');
  }
  function start() { q = CARDS.slice(); deal(); }
  card.addEventListener('click', function () { if (done) return start(); if (card.classList.contains('open')) return; card.classList.add('open'); card.children[2].textContent = q[0][2]; rate.hidden = false; });
  rate.children[0].addEventListener('click', function () { q.push(q.shift()); deal(); }); rate.children[1].addEventListener('click', function () { q.shift(); deal(); }); start();

  var css = ':root {\n' + C.map(function (c) { return '  --recursion-' + c.n.toLowerCase() + ': ' + c.hex + ';'; }).join('\n') + '\n  --recursion-success: #16815D;\n  --recursion-review: #B7791F;\n  --recursion-gradient: linear-gradient(90deg, #1839A5, #2859E8 50%, #67A2FF);\n  --recursion-font-brand: Sora, sans-serif;\n  --recursion-font-reading: Manrope, sans-serif;\n  --recursion-font-data: "IBM Plex Mono", monospace;\n  --recursion-ease: cubic-bezier(.16, 1, .3, 1);\n}\n';
  K.downloads({ css: css }, 'the-recursion-look.html');
})();
