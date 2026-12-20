/* Right-to-left typewriter for the Arabic greeting on the avatar hover card.
   The card is rendered by the page bundle, so watch for it and replay on every show.
   The link's own layout is left alone: the reveal is a clip on its block parent,
   measured in pixels from the link's box. */
(() => {
  const TEXT = "السلام عليكم";
  const STEP = 90; // ms per letter
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter("ar", { granularity: "grapheme" }) : null;
  const count = [...(seg ? seg.segment(TEXT) : TEXT)].length;
  const shown = new WeakMap();
  const find = () => [...document.querySelectorAll("a")].find(a => a.textContent.trim() === TEXT);
  const visible = a => {
    const r = a.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    for (let e = a; e && e !== document.body; e = e.parentElement) {
      const c = getComputedStyle(e);
      if (c.visibility === "hidden" || c.display === "none" || parseFloat(c.opacity) < 0.05) return false;
    }
    return true;
  };
  const play = a => {
    const box = a.closest("p") || a.parentElement;
    if (!box || !box.animate) return;
    if (box._hkAnim) box._hkAnim.cancel();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const b = box.getBoundingClientRect(), t = a.getBoundingClientRect();
    const from = Math.max(0, t.right - b.left), to = Math.max(0, t.left - b.left);
    // hide everything left of the text's right edge, then uncover leftwards letter by letter
    box._hkAnim = box.animate(
      [{ clipPath: `inset(0 0 0 ${from}px)` }, { clipPath: `inset(0 0 0 ${to}px)` }],
      { duration: STEP * count, easing: `steps(${count}, end)` }
    );
  };
  setInterval(() => {
    const a = find();
    if (!a) return;
    const v = visible(a);
    if (v && !shown.get(a)) play(a);
    shown.set(a, v);
  }, 80);
})();

/* The "Seven Slides a Day" case study was removed. Its card is still part of the
   Framer CMS data, so drop it from the page as soon as it is rendered. */
(() => {
  const SEL = 'a[href$="case-study/homestead"]';
  const hidden = new Set();
  const drop = () => {
    // Framer reuses DOM nodes when it re-renders a list; never leave a node hidden
    // once it no longer holds the removed card.
    hidden.forEach((el) => {
      if (!el.isConnected || !el.querySelector(SEL)) {
        el.style.removeProperty("display");
        hidden.delete(el);
      }
    });
    document.querySelectorAll(SEL).forEach((a) => {
      let item = a;
      while (item.parentElement && item.parentElement !== document.body) {
        const p = item.parentElement;
        const others = [...p.querySelectorAll('a[href*="case-study/"]')].some((x) => !x.matches(SEL));
        if (others) break;
        item = p;
      }
      item.style.setProperty("display", "none", "important");
      hidden.add(item);
    });
  };
  drop();
  new MutationObserver(drop).observe(document.documentElement, { childList: true, subtree: true });
})();

/* Case-study cards: add role, team, timeframe and outcome under each tagline,
   and drop the template's "Image.jpg" label from the card images. */
(() => {
  const META = {
    "meridian-health": [["Role", "Co-founder, product + UI/UX lead"], ["Team", "3 co-founders + AI agents"], ["When", "Mar 2026 to now"], ["Outcome", "Live on the App Store. 140 downloads, 50 beta users"]],
    stylebook: [["Role", "Product + brand designer"], ["Team", "Solo, with Claude"], ["When", "2026, in progress"], ["Outcome", "Brand system, v1 and v2 for iPhone, iPad and Mac"]],
    "north-light": [["Role", "Design + build"], ["Team", "Solo"], ["When", "2026"], ["Outcome", "v0.3, open source, used by friends and family"]],
  };
  const css = document.createElement("style");
  css.textContent = ".framer-4g5dgx,.framer-nzuz47{display:none!important}"
    + ".hk-card-meta{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:12px 0 0;font:400 13px/1.35 'DM Mono',ui-monospace,monospace;letter-spacing:-.01em;color:inherit;opacity:.85}"
    + ".hk-card-meta dt{text-transform:uppercase;opacity:.6}.hk-card-meta dd{margin:0}";
  document.head.appendChild(css);
  const add = () => {
    for (const [slug, rows] of Object.entries(META)) {
      document.querySelectorAll(`a[href$="case-study/${slug}"]`).forEach((a) => {
        const card = a.closest(".framer-zqpo5p");
        if (!card || card.querySelector(".hk-card-meta")) return;
        const tag = card.querySelector(".framer-4rnzul");
        if (!tag) return;
        const dl = document.createElement("dl");
        dl.className = "hk-card-meta";
        dl.innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
        tag.after(dl);
      });
    }
  };
  add();
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
})();
