// Behaviour for the content tools/build-content.mjs writes into the Journal,
// Case Study and Services pages.
//
// Each of those pages is a Framer page (nav, heading, footer) plus one
// #hk-content block that sits outside Framer's React root in the HTML. Once
// the page has hydrated, mount() moves the block into its place in the layout
// (data-slot, data-place) and keeps it there if React re-renders around it.
(function () {
  var node = document.getElementById("hk-content");
  if (!node) return;
  var root = document.documentElement;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, el) { return (el || node).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || node).querySelectorAll(sel)); };
  root.classList.add("hk-js");

  // ------------------------------------------------------------------ mount
  var started = Date.now(), ready = false;
  function hydrated(el) {
    for (var k in el) if (k.indexOf("__reactFiber") === 0 || k.indexOf("__reactProps") === 0) return true;
    return Date.now() - started > 4000;
  }
  function mount() {
    var slot = document.querySelector(node.dataset.slot);
    if (!slot || !hydrated(slot)) return;
    var before = node.dataset.place === "before";
    var parent = before ? slot.parentNode : slot;
    if (before ? node.nextElementSibling !== slot : node.parentNode !== parent) {
      if (before) parent.insertBefore(node, slot); else parent.appendChild(node);
    }
    if (node.dataset.title && document.title !== node.dataset.title) document.title = node.dataset.title;
    if (!ready) { ready = true; node.classList.add("on"); init(); }
  }
  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; mount(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
  var poll = setInterval(function () { mount(); if (ready) clearInterval(poll); }, 120);
  mount();

  function init() {
    reveal();
    $$("[data-filters]").forEach(filters);
    $$("[data-progress]").forEach(progress);
    $$("[data-canvas]").forEach(canvas);
    $$("[data-survey]").forEach(survey);
    $$("[data-announce]").forEach(announce);
    // Videos marked data-autoplay play while on screen and pause when they leave.
    if (!reduce && "IntersectionObserver" in window) {
      var vio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); } else e.target.pause(); });
      }, { threshold: 0.5 });
      $$("video[data-autoplay]").forEach(function (v) { vio.observe(v); });
    }
    $$("[data-thread]").forEach(threadBlock);
    $$("[data-lab]").forEach(labBlock);
    $$(".hk-gallery").forEach(screenGallery);
    $$("[data-tabs]").forEach(tabsBlock);
    $$("[data-car]").forEach(carBlock);
    $$("[data-cnav]").forEach(caseNav);
    // The case body was hidden until mount, so the browser may have missed the fragment.
    var section = document.getElementById(location.hash.slice(1));
    if (section && section.matches(".hk-case-body h2")) section.scrollIntoView();
    panelReveal();
    $$("[data-contact]").forEach(contact);
    $$("[data-book]").forEach(book);
    $$("[data-game]").forEach(game);
    $$("[data-jump]").forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); $("#mind-games").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); });
      // The button is only useful while the games are off screen.
      if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { a.classList.toggle("gone", es[0].isIntersecting); }, { threshold: 0.05 }).observe($("#mind-games"));
    });
  }

  // ------------------------------------------------------------ text thread
  // Bubbles arrive one at a time, with typing dots before each grey one, the
  // first time the thread scrolls into view.
  function threadBlock(el) {
    var bubbles = $$(".hk-b", el), typing = $(".hk-typing", el);
    if (reduce || !("IntersectionObserver" in window)) return;
    el.classList.add("play");
    function show(i) {
      if (i >= bubbles.length) { el.classList.remove("typing"); return; }
      var b = bubbles[i], incoming = b.classList.contains("in");
      el.insertBefore(typing, b);
      el.classList.toggle("typing", incoming);
      setTimeout(function () {
        el.classList.remove("typing"); b.classList.add("shown");
        setTimeout(function () { show(i + 1); }, incoming ? 380 : 620);
      }, incoming ? Math.min(1500, 420 + b.textContent.length * 9) : 520);
    }
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); show(0); } }, { threshold: 0.35 });
    io.observe(el);
  }

  // -------------------------------------------------------------------- tabs
  // Without JS every panel shows, one after another. With JS only the chosen
  // one does; arrow keys, Home and End move between tabs (WAI-ARIA pattern).
  // Case-study section nav: moved to <body> (Framer wrappers can be transformed,
  // which breaks position:fixed). The black tile slides to the section in view.
  function caseNav(nav) {
    document.body.appendChild(nav);
    var links = [].slice.call(nav.querySelectorAll("a")), ind = nav.querySelector(".hk-cnav-ind"), ol = nav.querySelector("ol");
    var heads = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
    var body = document.querySelector(".hk-case-body"), cur = -1, ticking = false;
    function place() {
      var a = links[cur]; if (!a) { ind.style.opacity = 0; return; }
      ind.style.opacity = 1;
      ind.style.transform = "translate(" + a.offsetLeft + "px," + a.offsetTop + "px)";
      ind.style.width = a.offsetWidth + "px"; ind.style.height = a.offsetHeight + "px";
      if (ol.scrollHeight > ol.clientHeight) ol.scrollTop = a.offsetTop - (ol.clientHeight - a.offsetHeight) / 2;
      if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: a.offsetLeft - (ol.clientWidth - a.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
    }
    function update() {
      ticking = false;
      var line = innerHeight * 0.35, idx = -1;
      heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < line) idx = i; });
      var r = body && body.getBoundingClientRect();
      nav.classList.toggle("show", !!r && r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4);
      if (idx !== cur) {
        cur = idx;
        links.forEach(function (a, i) { if (i === idx) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
        place();
      }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", function () { place(); onScroll(); });
    links.forEach(function (a, i) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var h = heads[i]; if (!h) return;
        scrollTo({ top: h.getBoundingClientRect().top + scrollY - 90, behavior: reduce ? "auto" : "smooth" });
        history.replaceState(null, "", "#" + h.id);
      });
    });
    update();
  }

  // Inside tab panels, timelines, tables and the car rise in one after another
  // when they scroll into view (or when their tab is opened).
  function panelReveal() {
    var els = $$(".hk-tab-panel .hk-flow li, .hk-tab-panel tbody tr, .hk-car");
    if (reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.2 });
    els.forEach(function (el) {
      var sib = el.parentNode ? [].indexOf.call(el.parentNode.children, el) : 0;
      el.classList.add("rv"); el.style.setProperty("--rv", sib); io.observe(el);
    });
  }

  // A car dashboard: push to start, the screen boots to the CarPlay home,
  // the app icon is tapped, Briefly loads, then its screens step by.
  function carBlock(el) {
    el.classList.add("js");
    var btn = el.querySelector(".hk-start"), tap = el.querySelector(".hk-car-tap");
    var imgs = [].slice.call(el.querySelectorAll(".hk-car-screen img"));
    var tabs = [].slice.call(el.querySelectorAll(".hk-car-tabs button"));
    var timers = [], cycle = null, on = false, cur = -1, seen = true;
    function show(key) {
      imgs.forEach(function (im) { var active = im.dataset.s === String(key); im.classList.toggle("is-on", active); im.setAttribute("aria-hidden", String(!active)); });
      tabs.forEach(function (t) { t.setAttribute("aria-pressed", String(t.getAttribute("data-i") === String(key))); });
      if (typeof key === "number") cur = key;
    }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function stop() { timers.forEach(clearTimeout); timers = []; clearInterval(cycle); cycle = null; }
    function auto() {
      clearInterval(cycle);
      if (reduce || tabs.length < 2) return;
      cycle = setInterval(function () { if (seen && !document.hidden) show((cur + 1) % tabs.length); }, 3200);
    }
    function start() {
      on = true; el.classList.add("on"); btn.setAttribute("aria-pressed", "true");
      imgs.forEach(function (im) { im.loading = "eager"; });
      if (reduce) { show(0); return; }
      show("home");
      later(function () { tap.classList.remove("go"); void tap.offsetWidth; tap.classList.add("go"); }, 1700);
      later(function () { show(imgs.some(function (im) { return im.getAttribute("data-s") === "loading"; }) ? "loading" : 0); }, 2200);
      later(function () { show(0); auto(); }, 3300);
    }
    function off() { stop(); show(-1); tap.classList.remove("go"); on = false; el.classList.remove("on", "hazard-on"); btn.setAttribute("aria-pressed", "false"); }
    show(-1);
    btn.addEventListener("click", function () { if (on) off(); else start(); });
    var hz = el.querySelector(".hk-key.hazard");
    if (hz) hz.addEventListener("click", function () { el.classList.toggle("hazard-on"); });
    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        if (!on) { on = true; el.classList.add("on"); btn.setAttribute("aria-pressed", "true"); }
        stop(); show(+t.getAttribute("data-i"));
      });
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }).observe(el);
  }

  function screenGallery(el) {
    var viewer = $("dialog", el), shots = $$(".hk-shots a", el);
    var index = 0;
    function render(step) {
      index = (index + step + shots.length) % shots.length;
      var shot = shots[index], img = $("img", viewer);
      img.src = shot.href;
      img.alt = shot.dataset.name + " in Briefly";
      $("[aria-live]", viewer).textContent = (index + 1) + " / " + shots.length + " · " + shot.dataset.name;
    }
    if (!viewer.showModal) return;
    shots.forEach(function (shot, i) {
      shot.onclick = function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        index = i;
        render(0);
        viewer.showModal();
      };
    });
    $("[data-close]", viewer).onclick = function () { viewer.close(); };
    $("[data-prev]", viewer).onclick = function () { render(-1); };
    $("[data-next]", viewer).onclick = function () { render(1); };
    viewer.onkeydown = function (e) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        render(e.key === "ArrowLeft" ? -1 : 1);
      }
    };
    viewer.onclick = function (e) { if (e.target === viewer) viewer.close(); };
  }

  function tabsBlock(el) {
    var tabs = $$("[role=tab]", el), panels = $$("[role=tabpanel]", el);
    el.classList.add("js");
    function pick(i, focus) {
      tabs.forEach(function (t, k) { var on = k === i; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on; });
      if (focus) tabs[i].focus();
      var p = panels[i]; p.classList.remove("enter"); void p.offsetWidth; if (!reduce) p.classList.add("enter");
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () {
        pick(i);
        history.replaceState(history.state, "", "#" + t.dataset.anchor);
        // Keep the tab row in view when a long panel is swapped for a short one.
        var top = el.getBoundingClientRect().top;
        if (top < 0) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length, j = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
        if (j !== undefined) { e.preventDefault(); pick(j, true); history.replaceState(history.state, "", "#" + tabs[j].dataset.anchor); }
      });
    });
    function followLink() {
      var hash = location.hash.slice(1);
      tabs.forEach(function (t, i) {
        if (hash && t.dataset.anchor === hash) {
          pick(i);
          el.scrollIntoView({ block: "start" });
        }
      });
    }
    pick(0);
    followLink();
    addEventListener("hashchange", followLink);
    // A second click on the current fragment does not fire hashchange.
    $$('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function () {
        if (link.hash === location.hash) followLink();
      });
    });
  }

  // -------------------------------------------------------- cut-and-add lab
  // A list of changes; opening one shows its screenshot in the phone.
  function labBlock(el) {
    var buttons = $$("[data-lab-open]", el), imgs = $$("[data-lab-img]", el), cap = $("[data-lab-cap]", el);
    function open(id) {
      buttons.forEach(function (b) { b.setAttribute("aria-expanded", String(b.dataset.labOpen === id)); });
      imgs.forEach(function (im) { var on = im.dataset.labImg === id; if (on) im.loading = "eager"; im.classList.toggle("on", on); });
      var b = id === "-1" ? null : buttons.filter(function (x) { return x.dataset.labOpen === id; })[0];
      cap.textContent = b ? "The tour today: " + b.querySelector("b").textContent : cap.dataset.first;
    }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () { open(b.getAttribute("aria-expanded") === "true" ? "-1" : b.dataset.labOpen); });
    });
  }

  // ----------------------------------------------------------------- contact
  // Starter chips write an opening line into the Framer form's note field, and
  // the clock shows the time in Boston with a guess at what Htoo is doing.
  function contact(el) {
    $$("[data-starter]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        var box = document.querySelector("#main textarea");
        if (!box) return;
        // The field belongs to React: set the value through the native setter
        // and fire an input event so its state follows.
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(box, b.dataset.starter);
        box.dispatchEvent(new Event("input", { bubbles: true }));
        box.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        setTimeout(function () { box.focus({ preventScroll: true }); box.setSelectionRange(box.value.length, box.value.length); }, reduce ? 0 : 450);
      });
    });
    var clock = $("[data-clock]", el);
    if (!clock) return;
    var states = JSON.parse(clock.dataset.clock), time = $("[data-time]", clock), status = $("[data-status]", clock);
    function tick() {
      var now = new Date(), text = "";
      time.textContent = now.toLocaleTimeString("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" });
      var hour = +now.toLocaleString("en-US", { timeZone: "America/New_York", hour: "numeric", hour12: false }) % 24;
      states.forEach(function (s) { if (hour >= s[0]) text = s[1]; });
      status.textContent = text;
    }
    tick(); setInterval(tick, 20000);
  }

  // ----------------------------------------------------------------- booking
  // Pick a kind of meeting, a day and a time. Open times come from
  // /api/booking/slots (Htoo's hours minus his calendar) and are shown in the
  // visitor's own time zone. Sending asks for the time; Htoo confirms by email.
  function book(el) {
    var cfg = JSON.parse($("script[type='application/json']", el).textContent);
    var grid = $("[data-grid]", el), label = $("[data-month-label]", el), hint = $("[data-hint]", el), times = $("[data-times]", el);
    var form = $("[data-form]", el), sum = $("[data-sum]", el), errBox = $("[data-err]", el), send = $(".hk-bk-send", el), done = $("[data-done]", el);
    var tz = "local time"; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch (e) {}
    var type = null, byDay = {}, days = [], day = null, slot = null, month = null, loadId = 0;
    function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function key(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
    function fmt(d, o) { return d.toLocaleString("en-US", o); }
    function step(name, on) { $("[data-step=" + name + "]", el).classList.toggle("ready", on); }

    function drawMonth() {
      grid.textContent = "";
      if (!month) { label.textContent = ""; return; }
      var y = month[0], m = month[1], first = new Date(y, m, 1), count = new Date(y, m + 1, 0).getDate();
      label.textContent = fmt(first, { month: "long", year: "numeric" });
      for (var b = 0; b < first.getDay(); b++) grid.appendChild(h("span"));
      for (var d = 1; d <= count; d++) (function (date) {
        var k = key(date), open = byDay[k], btn = h("button", open ? "open" : "", String(date.getDate()));
        btn.type = "button"; btn.disabled = !open;
        btn.setAttribute("aria-label", fmt(date, { weekday: "long", month: "long", day: "numeric" }) + (open ? ", " + open.length + " times open" : ", no times"));
        btn.setAttribute("aria-pressed", String(day === k));
        if (open) btn.addEventListener("click", function () { pickDay(k); });
        grid.appendChild(btn);
      })(new Date(y, m, d));
      var firstM = days.length ? days[0] : null, lastM = days.length ? days[days.length - 1] : null;
      $("[data-month='-1']", el).disabled = !firstM || (y === firstM.getFullYear() && m === firstM.getMonth());
      $("[data-month='1']", el).disabled = !lastM || (y === lastM.getFullYear() && m === lastM.getMonth());
    }
    function drawTimes() {
      times.textContent = "";
      var list = day ? byDay[day] : null;
      if (!list) { times.appendChild(h("p", "hk-bk-hint", type ? "Pick a day to see its times." : "Times appear here.")); return; }
      times.appendChild(h("p", "hk-bk-day", fmt(list[0], { weekday: "long", month: "long", day: "numeric" })));
      var box = h("div", "hk-bk-slots");
      list.forEach(function (d, i) {
        var b = h("button", "", fmt(d, { hour: "numeric", minute: "2-digit" })); b.type = "button"; b.style.setProperty("--i", i);
        b.setAttribute("aria-pressed", String(slot === d));
        b.addEventListener("click", function () { slot = d; drawTimes(); showForm(true); });
        box.appendChild(b);
      });
      times.appendChild(box);
      times.appendChild(h("p", "hk-bk-tz", "Times are in your time zone: " + tz.replace(/_/g, " ")));
    }
    function summary() {
      return type.name + " · " + type.minutes + " min · " + fmt(slot, { weekday: "short", month: "short", day: "numeric" }) + ", " + fmt(slot, { hour: "numeric", minute: "2-digit" });
    }
    function showForm(focus) {
      form.hidden = !slot; errBox.textContent = "";
      if (!slot) return;
      sum.textContent = summary();
      if (focus) { var f = form.elements.name; if (!f.value) setTimeout(function () { f.focus({ preventScroll: true }); form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }); }, 60); }
    }
    function pickDay(k) { day = k; slot = null; drawMonth(); drawTimes(); showForm(); step("time", true); }

    function load(keep) {
      var id = ++loadId;
      byDay = {}; days = []; if (!keep) { day = null; month = null; } slot = null;
      el.classList.add("loading"); hint.textContent = "Checking my calendar…"; drawMonth(); drawTimes(); showForm();
      fetch("/api/booking/slots?type=" + encodeURIComponent(type.id))
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (id !== loadId) return;
          if (!j.success) throw new Error("failed");
          j.slots.forEach(function (iso) { var d = new Date(iso), k = key(d); if (!byDay[k]) { byDay[k] = []; days.push(new Date(d.getFullYear(), d.getMonth(), 1)); } byDay[k].push(d); });
          el.classList.remove("loading");
          if (!days.length) { hint.textContent = "No open times in the next few weeks. Please use the form above."; step("day", false); return; }
          var firstKey = Object.keys(byDay)[0];
          if (!day || !byDay[day]) day = firstKey;
          var dd = byDay[day][0]; month = [dd.getFullYear(), dd.getMonth()];
          hint.textContent = j.calendar ? "Highlighted days are open on my calendar." : "Highlighted days have open times.";
          step("day", true); step("time", true); drawMonth(); drawTimes();
        })
        .catch(function () { if (id !== loadId) return; el.classList.remove("loading"); hint.textContent = "I couldn't load the open times. Please use the form above, or try again in a minute."; });
    }

    $$("[data-type]", el).forEach(function (b) {
      b.addEventListener("click", function () {
        type = cfg.types.filter(function (t) { return t.id === b.dataset.type; })[0];
        $$("[data-type]", el).forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        load(true);
      });
    });
    $$("[data-month]", el).forEach(function (b) {
      b.addEventListener("click", function () { if (!month) return; var d = new Date(month[0], month[1] + +b.dataset.month, 1); month = [d.getFullYear(), d.getMonth()]; drawMonth(); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim(), email = form.elements.email.value.trim();
      if (!name) { errBox.textContent = "Please add your name."; form.elements.name.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { errBox.textContent = "That email doesn't look right."; form.elements.email.focus(); return; }
      errBox.textContent = ""; send.disabled = true; send.textContent = "Sending";
      var text = summary();
      fetch("/api/booking/request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: type.id, start: slot.toISOString(), name: name, email: email, note: form.elements.note.value, website: form.elements.website.value, timezone: tz }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.success, j: j }; }); })
        .then(function (res) {
          if (!res.ok) { errBox.textContent = res.j.error || "That didn't send. Please try again."; if (res.j.taken) load(true); return; }
          $("[data-done-sum]", el).textContent = text;
          el.classList.add("sent"); done.hidden = false;
          done.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        })
        .catch(function () { errBox.textContent = "That didn't send. Please check your connection and try again."; })
        .then(function () { send.disabled = false; send.textContent = "Request this time"; });
    });
    drawTimes();
  }

  // ------------------------------------------------------------------- games
  // One-minute experiments on the Playground page.
  function game(card) {
    var stage = $("[data-stage]", card), lesson = $("[data-lesson]", card), kind = card.dataset.game, timers = [];
    function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function clear() { timers.forEach(clearTimeout); timers = []; stage.textContent = ""; }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function finish(big, small) {
      clear();
      stage.appendChild(h("strong", "hk-game-score", big)); stage.appendChild(h("span", "hk-game-note", small));
      var again = h("button", "hk-game-go ghost", "Play again"); again.type = "button"; again.addEventListener("click", start);
      stage.appendChild(again); lesson.hidden = false;
      if (!reduce && stage.animate) stage.firstChild.animate([{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.34,1.56,.64,1)" });
    }
    function avg(a) { return a.length ? Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length) : 0; }

    function stroop() {
      var names = ["PINK", "BLUE", "GREEN", "YELLOW"], inks = ["var(--hk-pink)", "var(--hk-cyan)", "var(--hk-green)", "var(--hk-yellow)"];
      var trial = 0, total = 10, same = [], diff = [], wrong = 0;
      function next() {
        clear();
        var gap = avg(diff) - avg(same);
        if (trial === total) return finish((gap > 0 ? "+" : "") + Math.abs(gap) + " ms", (gap > 0 ? "slower when the word and the ink disagreed" : "no slowdown when they disagreed. That is rare.") + (wrong ? " · " + wrong + " wrong" : ""));
        var w = Math.floor(Math.random() * 4), match = trial % 2 === 0, c = match ? w : (w + 1 + Math.floor(Math.random() * 3)) % 4, t0 = performance.now();
        trial++;
        stage.appendChild(h("span", "hk-game-note", trial + " / " + total));
        var word = h("strong", "hk-game-word", names[w]); word.style.color = inks[c]; stage.appendChild(word);
        var row = h("div", "hk-game-keys");
        names.forEach(function (n, i) {
          var b = h("button", "", n.charAt(0) + n.slice(1).toLowerCase()); b.type = "button"; b.style.setProperty("--k", inks[i]);
          b.addEventListener("click", function () { if (i === c) (match ? same : diff).push(performance.now() - t0); else wrong++; next(); });
          row.appendChild(b);
        });
        stage.appendChild(row);
      }
      next();
    }

    function span() {
      var len = 3;
      function round() {
        clear();
        var digits = []; for (var i = 0; i < len; i++) digits.push(Math.floor(Math.random() * 10));
        var show = h("strong", "hk-game-word", ""); stage.appendChild(h("span", "hk-game-note", len + " digits")); stage.appendChild(show);
        digits.forEach(function (d, i) {
          later(function () { show.textContent = d; if (!reduce && show.animate) show.animate([{ transform: "scale(1.5)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 220 }); }, 500 + i * 850);
          later(function () { show.textContent = ""; }, 500 + i * 850 + 650);
        });
        later(function () {
          clear();
          var form = h("form", "hk-game-form"), input = h("input"); input.inputMode = "numeric"; input.autocomplete = "off"; input.setAttribute("aria-label", "Type the digits"); input.placeholder = "Type them back";
          var ok = h("button", "hk-game-go", "Check"); form.appendChild(input); form.appendChild(ok); stage.appendChild(form); input.focus({ preventScroll: true });
          form.addEventListener("submit", function (e) {
            e.preventDefault();
            if (input.value.replace(/\D/g, "") === digits.join("")) { len++; round(); }
            else finish((len - 1) + " digits", len - 1 < 3 ? "it was " + digits.join("") + ". Try once more." : "is your span today. The one you missed was " + digits.join(""));
          });
        }, 500 + len * 850 + 200);
      }
      round();
    }

    function react() {
      var times = [], tries = 5;
      function round() {
        clear();
        var pad = h("button", "hk-game-pad", "Wait for green…"); pad.type = "button"; stage.appendChild(pad);
        var t0 = 0;
        later(function () { pad.classList.add("go"); pad.textContent = "Tap!"; t0 = performance.now(); }, 1200 + Math.random() * 2600);
        pad.addEventListener("pointerdown", function () {
          if (!t0) { clear(); var early = h("button", "hk-game-pad", "Too soon. Tap to try again."); early.type = "button"; early.addEventListener("click", round); stage.appendChild(early); return; }
          times.push(performance.now() - t0);
          if (times.length === tries) return finish(avg(times) + " ms", "average over " + tries + " tries · best " + Math.round(Math.min.apply(null, times)) + " ms");
          round();
        });
      }
      round();
    }
    // Eriksen flanker: answer for the middle arrow while its neighbours agree or disagree.
    function flanker() {
      var trial = 0, total = 12, same = [], diff = [], wrong = 0;
      function next() {
        clear();
        var gap = avg(diff) - avg(same);
        if (trial === total) return finish((gap > 0 ? "+" : "-") + Math.abs(gap) + " ms", (gap > 0 ? "slower when the neighbours pointed the other way" : "no slowdown from the neighbours. That is rare.") + (wrong ? " · " + wrong + " wrong" : ""));
        var right = Math.random() < 0.5, match = trial % 2 === 0, t0 = performance.now();
        if (Math.random() < 0.5 && trial < total - 1) match = !match;
        trial++;
        var mid = right ? "›" : "‹", side = (match ? right : !right) ? "›" : "‹";
        stage.appendChild(h("span", "hk-game-note", trial + " / " + total));
        var row = h("strong", "hk-game-arrows", side + side + mid + side + side); row.setAttribute("aria-label", "Middle arrow points " + (right ? "right" : "left")); stage.appendChild(row);
        var keys = h("div", "hk-game-keys");
        [["‹ Left", false], ["Right ›", true]].forEach(function (k) {
          var b = h("button", "", k[0]); b.type = "button"; b.style.setProperty("--k", "var(--hk-ink)");
          b.addEventListener("click", function () { if (k[1] === right) (match ? same : diff).push(performance.now() - t0); else wrong++; next(); });
          keys.appendChild(b);
        });
        stage.appendChild(keys);
      }
      next();
    }

    // 2-back: say when the letter matches the one two steps earlier.
    function nback() {
      var letters = "BCDFGHKL", seq = [], total = 16, i = -1, pressed = false, hits = 0, targets = 0, falseAlarms = 0;
      for (var n = 0; n < total; n++) {
        var same = n >= 2 && Math.random() < 0.34, c;
        if (same) c = seq[n - 2]; else do { c = letters.charAt(Math.floor(Math.random() * letters.length)); } while (n >= 2 && c === seq[n - 2]);
        seq.push(c);
      }
      clear();
      var note = h("span", "hk-game-note", "Get ready"), word = h("strong", "hk-game-word", ""), btn = h("button", "hk-game-go", "Match"); btn.type = "button";
      stage.appendChild(note); stage.appendChild(word); stage.appendChild(btn);
      function isTarget(k) { return k >= 2 && seq[k] === seq[k - 2]; }
      btn.addEventListener("click", function () {
        if (i < 0 || pressed) return;
        pressed = true; btn.classList.add(isTarget(i) ? "right" : "wrong");
        if (isTarget(i)) hits++; else falseAlarms++;
      });
      function step() {
        i++;
        if (i === total) return finish(hits + " / " + targets, "matches caught" + (falseAlarms ? " · " + falseAlarms + " false alarm" + (falseAlarms > 1 ? "s" : "") : " · no false alarms"));
        pressed = false; btn.classList.remove("right", "wrong");
        if (isTarget(i)) targets++;
        note.textContent = (i + 1) + " / " + total; word.textContent = seq[i];
        if (!reduce && word.animate) word.animate([{ transform: "scale(1.4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 200 });
        later(function () { word.textContent = ""; }, 1300);
        later(step, 1900);
      }
      later(step, 900);
    }

    // Go / no-go: tap on green, hold back on pink.
    function gonogo() {
      var total = 16, plan = [], i = 0, times = [], slips = 0, misses = 0, stops = 0;
      for (var n = 0; n < total; n++) plan.push(n % 4 === 3 ? "stop" : "go");
      for (var k = plan.length - 1; k > 2; k--) { var j = 2 + Math.floor(Math.random() * (k - 1)), tmp = plan[k]; plan[k] = plan[j]; plan[j] = tmp; }
      clear();
      var note = h("span", "hk-game-note", "Get ready"), pad = h("button", "hk-game-pad idle", "…"); pad.type = "button";
      stage.appendChild(note); stage.appendChild(pad);
      var state = "", t0 = 0, answered = false;
      pad.addEventListener("pointerdown", function () {
        if (!state || answered) return;
        answered = true;
        if (state === "go") { times.push(performance.now() - t0); pad.textContent = "✓"; }
        else { slips++; pad.textContent = "Oops"; }
      });
      function round() {
        if (i === total) return finish(avg(times) + " ms", (stops - slips) + " of " + stops + " stops held" + (misses ? " · " + misses + " missed" : ""));
        state = ""; pad.className = "hk-game-pad idle"; pad.textContent = "…"; note.textContent = (i + 1) + " / " + total;
        later(function () {
          state = plan[i]; answered = false; t0 = performance.now();
          if (state === "stop") stops++;
          pad.className = "hk-game-pad " + (state === "go" ? "go" : "stop"); pad.textContent = state === "go" ? "GO" : "STOP";
          later(function () { if (state === "go" && !answered) misses++; i++; round(); }, 850);
        }, 500 + Math.random() * 700);
      }
      round();
    }
    function start() { lesson.hidden = true; ({ stroop: stroop, span: span, react: react, flanker: flanker, nback: nback, gonogo: gonogo })[kind](); }
    $("[data-go]", card).addEventListener("click", start);
  }

  // ------------------------------------------------------------- announcement
  // A note that slides up when the page opens (a case study's "announce:"),
  // until the visitor closes it.
  function announce(el) {
    document.body.appendChild(el);
    var btn = el.querySelector("[data-announce-close]");
    var esc = function (e) { if (e.key === "Escape") close(); };
    var close = function () {
      el.classList.remove("is-on");
      el.setAttribute("aria-hidden", "true");
      setTimeout(function () { el.hidden = true; }, reduce ? 0 : 400);
      document.removeEventListener("keydown", esc);
    };
    btn.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    setTimeout(function () { el.classList.add("is-on"); }, reduce ? 0 : 700);
  }

  // ------------------------------------------------------------ scroll reveal
  function reveal() {
    var items = $$("[data-rise]");
    if (reduce || !("IntersectionObserver" in window)) { items.forEach(function (el) { el.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  // ---------------------------------------------------------- journal filters
  function filters(bar) {
    var list = $("[data-posts]"), empty = $("[data-empty]");
    var buttons = $$("button", bar), items = $$("li", list);
    function apply(cat, push) {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === cat)); });
      // FLIP: remember where each card is, change the set, then animate the move.
      var first = items.map(function (li) { return li.getBoundingClientRect(); });
      var shown = 0;
      items.forEach(function (li) {
        var on = cat === "all" || li.dataset.cat === cat;
        li.classList.toggle("out", !on);
        if (on) shown++;
      });
      if (empty) empty.hidden = shown > 0;
      if (!reduce) items.forEach(function (li, i) {
        if (li.classList.contains("out") || !li.animate) return;
        var last = li.getBoundingClientRect(), dx = first[i].left - last.left, dy = first[i].top - last.top;
        var was = first[i].width > 0;
        li.animate(was ? [{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }]
          : [{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }],
          { duration: 520, easing: "cubic-bezier(.22,1,.36,1)" });
      });
      if (push) try { history.replaceState(null, "", cat === "all" ? location.pathname : "#" + cat); } catch (e) {}
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { apply(b.dataset.cat, true); }); });
    var start = location.hash.slice(1);
    if (start && buttons.some(function (b) { return b.dataset.cat === start; })) apply(start);
  }

  // --------------------------------------------------------- reading progress
  function progress(bar) {
    var article = $("[data-article]");
    document.body.appendChild(bar);
    function update() {
      var r = article.getBoundingClientRect(), total = r.height - innerHeight * 0.6;
      var done = Math.min(1, Math.max(0, (innerHeight * 0.4 - r.top) / Math.max(1, total)));
      bar.style.transform = "scaleX(" + done + ")";
      bar.style.display = document.body.contains(node) ? "" : "none";
    }
    var tick = 0;
    function queue() { if (tick) return; tick = requestAnimationFrame(function () { tick = 0; update(); }); }
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    update();
  }

  // ------------------------------------------------------------------ canvas
  // The board's layout (frames, sticky notes, pins) is absolute-positioned
  // HTML written at build time. This adds the camera: drag to pan, pinch or
  // ctrl+scroll to zoom, and a tour that flies from one frame to the next.
  function canvas(fig) {
    var view = $(".hk-cv-view", fig), world = $(".hk-cv-world", fig), cursor = $(".hk-cv-cursor", fig);
    var frames = $$(".hk-cv-frame", fig), stops = $$(".hk-cv-stop", fig), count = $("[data-cv=count]", fig), zoomLabel = $("[data-cv=zoom]", fig);
    var W = +world.dataset.w, H = +world.dataset.h;
    var cam = { x: 0, y: 0, k: 1 }, at = -1;
    function paint(fly) {
      view.classList.toggle("fly", !!fly && !reduce);
      world.style.transform = "translate(" + cam.x + "px," + cam.y + "px) scale(" + cam.k + ")";
      zoomLabel.textContent = Math.round(cam.k * 100) + "%";
    }
    function fit(x, y, w, h, fly) {
      var vw = view.clientWidth, vh = view.clientHeight, pad = vw < 600 ? 28 : 64;
      cam.k = Math.min(1.25, (vw - pad * 2) / w, (vh - pad * 2) / h);
      cam.x = (vw - w * cam.k) / 2 - x * cam.k;
      cam.y = (vh - h * cam.k) / 2 - y * cam.k;
      paint(fly);
    }
    function overview(fly) { go(-1); fit(0, 0, W, H, fly); }
    function go(i, fly) {
      at = i;
      frames.forEach(function (f, n) {
        f.classList.toggle("is-active", n === i);
        var v = f.querySelector("video");
        if (v) { if (n === i) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
      });
      stops.forEach(function (s, n) { s.classList.toggle("on", n === (i < 0 ? 0 : i + 1)); });
      count.textContent = i < 0 ? "ALL" : (i + 1) + " / " + frames.length;
      cursor.classList.toggle("on", i >= 0);
      if (i < 0) return;
      var f = frames[i], b = (view.clientWidth < 600 ? f.dataset.tight : f.dataset.box).split(",").map(Number);
      fit(b[0], b[1], b[2], b[3], fly);
      var pin = f.querySelector(".hk-cv-pin");
      var cx = f.offsetLeft + (pin ? pin.offsetLeft + 20 : f.offsetWidth * 0.84);
      var cy = f.offsetTop + (pin ? pin.offsetTop + 22 : f.offsetHeight * 0.16);
      cursor.style.transform = "translate(" + cx + "px," + cy + "px) scale(" + 1 / cam.k + ")";
    }
    function step(d) { view.classList.add("used"); go((at + d + frames.length + (at < 0 && d < 0 ? 1 : 0)) % frames.length, true); }
    function zoom(factor, px, py) {
      var k = Math.min(3, Math.max(0.15, cam.k * factor));
      px = px == null ? view.clientWidth / 2 : px; py = py == null ? view.clientHeight / 2 : py;
      cam.x = px - (px - cam.x) * (k / cam.k); cam.y = py - (py - cam.y) * (k / cam.k); cam.k = k;
    }
    $$("[data-cv]", fig).forEach(function (b) {
      if (b.tagName !== "BUTTON") return;
      b.addEventListener("click", function () {
        var a = b.dataset.cv;
        if (a === "next" || a === "tour") step(1); else if (a === "prev") step(-1);
        else if (a === "fit") overview(true);
        else { zoom(a === "in" ? 1.3 : 1 / 1.3); paint(true); }
      });
    });

    // Pan with one pointer, pinch with two. A press that does not move is a click.
    var pts = {}, moved = 0, last = null, pinch = 0;
    function ids() { return Object.keys(pts); }
    view.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".hk-cv-pin")) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY }; moved = 0;
      if (ids().length === 1) last = { x: e.clientX, y: e.clientY };
      if (ids().length === 2) pinch = dist();
    });
    function dist() { var a = pts[ids()[0]], b = pts[ids()[1]]; return Math.hypot(a.x - b.x, a.y - b.y); }
    view.addEventListener("pointermove", function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = ids().length, r = view.getBoundingClientRect();
      if (n === 2) {
        var d = dist(), a = pts[ids()[0]], b = pts[ids()[1]];
        zoom(d / (pinch || d), (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); pinch = d; moved = 9; paint();
      } else if (n === 1 && last) {
        var dx = e.clientX - last.x, dy = e.clientY - last.y;
        // On touch, a mostly vertical drag scrolls the page instead of the board.
        if (e.pointerType === "touch" && !moved && Math.abs(dy) > Math.abs(dx)) { delete pts[e.pointerId]; return; }
        moved += Math.abs(dx) + Math.abs(dy);
        if (moved > 4) {
          if (!view.classList.contains("drag")) { view.classList.add("drag", "used"); try { view.setPointerCapture(e.pointerId); } catch (err) {} }
          cam.x += dx; cam.y += dy; paint();
        }
        last = { x: e.clientX, y: e.clientY };
      }
    });
    function up(e) {
      var wasClick = pts[e.pointerId] && moved <= 4;
      delete pts[e.pointerId]; view.classList.remove("drag");
      if (wasClick && e.type === "pointerup") {
        var f = e.target.closest(".hk-cv-frame");
        if (f) { view.classList.add("used"); go(frames.indexOf(f), true); }
      }
    }
    view.addEventListener("pointerup", up); view.addEventListener("pointercancel", up);
    view.addEventListener("wheel", function (e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault(); view.classList.add("used");
      var r = view.getBoundingClientRect();
      zoom(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top); paint();
    }, { passive: false });
    view.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
      else if (e.key === "0" || e.key === "Escape") overview(true);
    });

    // A pin and its line in the panel light up together.
    $$(".hk-cv-pin", fig).forEach(function (pin) {
      var item = $('[data-pin-text="' + pin.dataset.pin + '"]', fig);
      function set(on) { pin.classList.toggle("on", on); if (item) item.classList.toggle("on", on); }
      pin.addEventListener("pointerenter", function () { set(true); });
      pin.addEventListener("pointerleave", function () { set(false); });
      pin.addEventListener("focus", function () { set(true); });
      pin.addEventListener("blur", function () { set(false); });
      pin.addEventListener("click", function () { var f = pin.closest(".hk-cv-frame"); if (frames.indexOf(f) !== at) go(frames.indexOf(f), true); });
      if (item) { item.addEventListener("pointerenter", function () { set(true); }); item.addEventListener("pointerleave", function () { set(false); }); }
    });

    overview(false);
    var lastW = innerWidth;
    addEventListener("resize", function () { if (innerWidth === lastW) return; lastW = innerWidth; if (at < 0) overview(false); else go(at, false); });
    // First time the board scrolls into view, fly to the first frame.
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        io.disconnect();
        setTimeout(function () { if (at < 0 && !view.classList.contains("used")) go(0, true); }, 500);
      }, { threshold: 0.55 });
      io.observe(view);
    }
  }

  // ------------------------------------------------------------------ survey
  // One question at a time. Enter moves on, letter keys pick an option, and
  // the answers are emailed through the site's /api/contact endpoint.
  function survey(el) {
    var cfg = JSON.parse($("script[type='application/json']", el).textContent);
    var qs = cfg.questions, KEY = "hk-survey-" + cfg.id, answers = {};
    try { answers = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) {}
    var stage = $(".hk-sv-stage", el), bar = $(".hk-sv-bar i", el), counter = $("[data-sv=count]", el);
    var nextBtn = $("[data-sv=next]", el), backBtn = $("[data-sv=back]", el), hint = $("[data-sv=hint]", el);
    var at = 0, sending = false, steps = [];
    function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function pad(n) { return (n < 10 ? "0" : "") + n; }

    qs.forEach(function (q, i) {
      var step = h("div", "hk-sv-step");
      var title = h("h3", "hk-sv-q"); title.id = "hk-q-" + i;
      title.appendChild(h("small", "", pad(i + 1) + " →" + (q.required ? "" : "  optional")));
      title.appendChild(document.createTextNode(q.label));
      step.appendChild(title);
      if (q.help) step.appendChild(h("p", "hk-sv-help", q.help));
      if (q.type === "choice" || q.type === "multi") {
        var box = h("div", "hk-sv-opts"); box.setAttribute("role", "group"); box.setAttribute("aria-labelledby", title.id);
        q.options.forEach(function (opt, n) {
          var b = h("button", "hk-sv-opt"); b.type = "button";
          b.appendChild(h("kbd", "", String.fromCharCode(65 + n))); b.appendChild(h("span", "", opt));
          var cur = answers[q.id];
          b.setAttribute("aria-pressed", String(q.type === "multi" ? (cur || []).indexOf(opt) >= 0 : cur === opt));
          b.addEventListener("click", function () {
            if (q.type === "multi") {
              var list = (answers[q.id] || []).slice(), p = list.indexOf(opt);
              if (p >= 0) list.splice(p, 1); else list.push(opt);
              answers[q.id] = list; b.setAttribute("aria-pressed", String(p < 0));
            } else {
              answers[q.id] = opt;
              $$(".hk-sv-opt", box).forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
              setTimeout(next, 260);
            }
            save();
          });
          box.appendChild(b);
        });
        step.appendChild(box);
      } else {
        var input = h(q.type === "long" ? "textarea" : "input");
        if (q.type !== "long") input.type = q.type === "email" ? "email" : "text";
        input.placeholder = q.placeholder || "Type your answer"; input.value = answers[q.id] || "";
        input.setAttribute("aria-labelledby", title.id); input.maxLength = q.type === "long" ? 3000 : 200;
        if (q.autocomplete) input.autocomplete = q.autocomplete;
        input.addEventListener("input", function () { answers[q.id] = input.value; save(); err(step, ""); });
        step.appendChild(input);
      }
      step.appendChild(h("p", "hk-sv-err")); step.lastChild.setAttribute("role", "alert");
      stage.appendChild(step); steps.push(step);
    });
    var done = h("div", "hk-sv-step hk-sv-done");
    done.appendChild(h("span", "hk-hand", cfg.doneTitle)); done.appendChild(h("p", "", cfg.doneText));
    stage.appendChild(done); steps.push(done);

    function save() { try { localStorage.setItem(KEY, JSON.stringify(answers)); } catch (e) {} }
    function err(step, msg) { $(".hk-sv-err", step).textContent = msg; }
    function valid(q) {
      var v = answers[q.id], blank = v == null || (typeof v === "string" ? !v.trim() : !v.length);
      if (blank) return q.required ? "This one is needed so I can help." : "";
      if (q.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())) return "That email doesn't look right.";
      return "";
    }
    function show(i, focus) {
      at = i;
      steps.forEach(function (s, n) { s.classList.toggle("on", n === i); s.classList.toggle("past", n < i); s.inert = n !== i; });
      var finished = i >= qs.length;
      bar.style.transform = "scaleX(" + (finished ? 1 : i / qs.length) + ")";
      counter.textContent = finished ? "DONE" : pad(i + 1) + " / " + pad(qs.length);
      backBtn.hidden = i === 0 || finished; nextBtn.hidden = finished; hint.hidden = finished;
      if (finished) return;
      nextBtn.textContent = i === qs.length - 1 ? "Send" : "OK";
      hint.textContent = qs[i].type === "long" ? "Shift + Enter for a new line" : qs[i].type === "multi" ? "Pick any, then Enter" : "Press Enter";
      if (focus) setTimeout(function () { var f = steps[i].querySelector("input,textarea,button"); if (f) f.focus({ preventScroll: true }); }, 380);
    }
    function next() {
      if (sending || at >= qs.length) return;
      var msg = valid(qs[at]); err(steps[at], msg);
      if (msg) { if (!reduce && steps[at].animate) steps[at].animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(0)" }], { duration: 280 }); return; }
      if (at < qs.length - 1) return show(at + 1, true);
      send();
    }
    function send() {
      sending = true; nextBtn.disabled = true; nextBtn.textContent = "Sending";
      var body = { Form: cfg.subject };
      qs.forEach(function (q) { var v = answers[q.id]; if (v && v.length) body[q.short || q.label] = Array.isArray(v) ? v.join(", ") : v.trim(); });
      fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(j.error || "failed"); }); })
        .then(function () { try { localStorage.removeItem(KEY); } catch (e) {} show(qs.length); confetti(); })
        .catch(function () { err(steps[at], cfg.errorText); nextBtn.textContent = "Try again"; })
        .then(function () { sending = false; nextBtn.disabled = false; });
    }
    function confetti() {
      if (reduce) return;
      var box = h("div", "hk-confetti"), colors = ["var(--hk-cyan)", "var(--hk-yellow)", "var(--hk-pink)", "var(--hk-green)"];
      for (var i = 0; i < 36; i++) {
        var p = h("i"); p.style.left = Math.random() * 100 + "%"; p.style.background = colors[i % 4];
        p.style.setProperty("--d", Math.random() * 0.5 + "s"); p.style.setProperty("--x", (Math.random() * 160 - 80) + "px");
        p.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg"); if (i % 3 === 0) p.style.borderRadius = "50%";
        box.appendChild(p);
      }
      el.appendChild(box); setTimeout(function () { box.remove(); }, 2600);
    }
    nextBtn.addEventListener("click", next);
    backBtn.addEventListener("click", function () { if (at > 0) show(at - 1, true); });
    el.addEventListener("keydown", function (e) {
      if (at >= qs.length) return;
      var q = qs[at], typing = /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
      if (e.key === "Enter" && !(q.type === "long" && e.shiftKey) && !e.isComposing) {
        // Enter on a focused option button should press it, not skip ahead.
        if (e.target.classList.contains("hk-sv-opt") && q.type === "choice") return;
        if (e.target === nextBtn || e.target === backBtn) return;
        e.preventDefault(); next();
      } else if (!typing && q.options && /^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        var b = $$(".hk-sv-opt", steps[at])[e.key.toUpperCase().charCodeAt(0) - 65];
        if (b) { e.preventDefault(); b.click(); }
      }
    });
    // Resume where a returning visitor left off.
    var resume = 0; while (resume < qs.length - 1 && !valid(qs[resume]) && answers[qs[resume].id] != null && String(answers[qs[resume].id]).length) resume++;
    show(resume, false);
  }
})();

/* Contact: copy an email address */
(function () {
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-copy]");
    if (!b) return;
    var v = b.getAttribute("data-copy");
    var done = function () { var t = b.textContent; b.textContent = "Copied"; setTimeout(function () { b.textContent = t; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, function () { fallback(); });
    else fallback();
    function fallback() { var a = document.createElement("textarea"); a.value = v; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); done(); } finally { a.remove(); } }
  });
})();

// Screens with placeholder podcast covers get a small label.
(function () {
  document.querySelectorAll("img[data-ph]").forEach(function (img) {
    var box = img.parentElement;
    if (!box || box.querySelector(".hk-ph-note")) return;
    if (getComputedStyle(box).position === "static") box.style.position = "relative";
    var n = document.createElement("span");
    n.className = "hk-ph-note";
    n.textContent = "Placeholder show covers and text. Not real in-app content.";
    box.appendChild(n);
  });
})();
