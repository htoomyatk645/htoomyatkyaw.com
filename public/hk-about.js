// Home "about me". Draws the numbered fixation points behind the marked
// phrases, links them with a dashed scan path, and shows each phrase's card on
// tap, hover or focus. It steps through them on its own until someone takes
// over, and never under reduced motion. hk.js calls this once it has mounted.
window.hkAbout = function (root) {
  var COLORS = ["var(--hk-yellow)", "var(--hk-cyan)", "#f28bab", "var(--hk-green)", "var(--hk-cyan)"];
  var SIZES = [150, 140, 164, 172, 170], SMALL = [74, 70, 86, 92, 90], STEP = 3200;
  var say = root.querySelector("[data-say]"), wrap = root.querySelector("[data-cards]");
  var keys = [].slice.call(root.querySelectorAll("[data-look-at]"));
  var cards = [].slice.call(root.querySelectorAll("[data-card]"));
  var motion = matchMedia("(prefers-reduced-motion: reduce)");
  var at = 0, timer = null, used = false, seen = false;

  var NS = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(NS, "svg"), path = document.createElementNS(NS, "path");
  svg.setAttribute("class", "hka-path");
  svg.setAttribute("aria-hidden", "true");
  svg.appendChild(path);
  say.appendChild(svg);
  function mark(cls, i) {
    var el = document.createElement("span");
    el.className = cls;
    el.setAttribute("aria-hidden", "true");
    if (cls === "hka-num") el.textContent = i + 1; else el.style.background = COLORS[i % COLORS.length];
    return say.appendChild(el);
  }
  var spots = keys.map(function (_, i) { return mark("hka-fix", i); });
  var nums = keys.map(function (_, i) { return mark("hka-num", i); });

  function draw() {
    var small = say.offsetWidth < 500, d = "", px, py;
    keys.forEach(function (k, i) {
      var x = k.offsetLeft + k.offsetWidth / 2, y = k.offsetTop + k.offsetHeight / 2;
      var size = (small ? SMALL : SIZES)[i % SIZES.length];
      spots[i].style.cssText += ";left:" + x + "px;top:" + y + "px;width:" + size + "px;height:" + size + "px";
      nums[i].style.left = k.offsetLeft + k.offsetWidth + (small ? 2 : 4) + "px";
      nums[i].style.top = k.offsetTop - (small ? 5 : 2) + "px";
      d += i ? " Q" + ((x + px) / 2 + (i % 2 ? 26 : -26)) + " " + (y + py) / 2 + " " + x + " " + y : "M" + x + " " + y;
      px = x; py = y;
    });
    path.setAttribute("d", d);
  }
  function show(i) {
    at = i;
    keys.forEach(function (k, n) { k.setAttribute("aria-pressed", n === i); });
    [cards, spots].forEach(function (list) { list.forEach(function (el, n) { el.classList.toggle("on", n === i); }); });
  }
  function run() {
    clearInterval(timer);
    timer = null;
    if (seen && !used && !motion.matches) timer = setInterval(function () { show((at + 1) % keys.length); }, STEP);
  }
  function take(i) {
    if (!used) { used = true; run(); wrap.setAttribute("aria-live", "polite"); }
    if (i !== at) show(i);
  }

  keys.forEach(function (k, i) {
    ["click", "mouseenter", "focus"].forEach(function (type) { k.addEventListener(type, function () { take(i); }); });
  });
  motion.addEventListener("change", run);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; run(); }, { threshold: 0.35 }).observe(say);
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(say); else addEventListener("resize", draw);
  if (document.fonts) document.fonts.ready.then(draw);
  draw();
  show(0);
};
