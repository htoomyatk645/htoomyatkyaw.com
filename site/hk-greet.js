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

/* Case-study cards: add role, team, timeframe and outcome under each tagline,
   and drop the template's "Image.jpg" label from the card images. */
(() => {
  const IG = "https://www.instagram.com/brieflyhq_/";
  const IG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 2C8.9 4.2 8.5 4.2 7.3 4.3c-1.1.1-1.7.2-2 .4-.5.2-.9.4-1.2.8-.4.4-.6.7-.8 1.2-.2.4-.3.9-.4 2-.1 1.2-.1 1.6-.1 4.7s0 3.5.1 4.7c.1 1.1.2 1.7.4 2 .2.5.4.9.8 1.2.4.4.7.6 1.2.8.4.2.9.3 2 .4 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c1.1-.1 1.7-.2 2-.4.5-.2.9-.4 1.2-.8.4-.4.6-.7.8-1.2.2-.4.3-.9.4-2 .1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c-.1-1.1-.2-1.7-.4-2-.2-.5-.4-.9-.8-1.2-.4-.4-.7-.6-1.2-.8-.4-.2-.9-.3-2-.4-1.2-.1-1.6-.1-4.7-.1zm0 3.2a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2zm0 7.6a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm5.8-7.8a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0z"/></svg>';
  const SOCIAL = { "meridian-health": `<a class="hk-ig" href="${IG}" target="_blank" rel="noopener" aria-label="Briefly on Instagram">${IG_SVG}<span>@brieflyhq_</span></a>` };
  const META = {
    "meridian-health": [["Role", "Co-founder, product + UI/UX lead"], ["Team", "3 co-founders + AI agents"], ["When", "Mar 2026 to now"], ["Outcome", "Live on the App Store. 140 downloads, 50 beta users"]],
    stylebook: [["Role", "Product + brand designer"], ["Team", "Solo, with Claude"], ["When", "2026, in progress"], ["Outcome", "Brand system, v1 and v2 for iPhone, iPad and Mac"]],
    homestead: [["Role", "Founder"], ["Industry", "Healthcare operations"], ["Status", "In progress. More info coming soon"]],
    "north-light": [["Role", "Design + build"], ["Team", "Solo"], ["When", "2026"], ["Outcome", "v0.3, open source, used by friends and family"]],
  };
  const css = document.createElement("style");
  css.textContent = ".framer-4g5dgx,.framer-nzuz47{display:none!important}"
    + ".hk-card-meta{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:12px 0 0;font:400 13px/1.35 'DM Mono',ui-monospace,monospace;letter-spacing:-.01em;color:inherit;opacity:.85}"
    + ".hk-card-meta dt{text-transform:uppercase;opacity:.6}.hk-card-meta dd{margin:0}"
    + ".hk-ig{display:inline-flex;align-items:center;gap:6px;color:inherit;text-decoration:none;transition:transform .18s cubic-bezier(.2,.9,.3,1.4)}.hk-ig svg{width:16px;height:16px}.hk-ig:hover span{text-decoration:underline}.hk-ig:active{transform:scale(.92)}"
    + ".hk-soon{display:inline-block;padding:3px 8px;background:#D5F5A3;color:#101310;border:1px solid #101310;text-transform:uppercase;font-size:12px}";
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
        dl.innerHTML = rows.map(([k, v]) => k === "Status" ? `<dt>${k}</dt><dd><span class="hk-soon">${v}</span></dd>` : `<dt>${k}</dt><dd>${v}</dd>`).join("");
        if (SOCIAL[slug]) dl.insertAdjacentHTML("beforeend", `<dt>Social</dt><dd>${SOCIAL[slug]}</dd>`);
        // The tagline's own colour, so the rows read on dark cards too.
        const txt = tag.querySelector("p") || tag;
        dl.style.color = getComputedStyle(txt).color;
        tag.after(dl);
      });
    }
  };
  add();
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
})();

/* Footer comment card: swap the template's "⚡ 1" reaction chip for Briefly's
   download buttons (square corners, press motion). */
(() => {
  const IOS = "https://apps.apple.com/us/app/briefly-all-things-podcasts/id6801266106";
  const ANDROID = "https://play.google.com/store/apps/details?id=net.briefly.app";
  const APPLE_SVG = '<svg viewBox="0 0 384 512" aria-hidden="true"><path fill="currentColor" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>';
  const ANDROID_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.6 9.48l1.84-3.18a.38.38 0 0 0-.66-.38l-1.86 3.22a11.4 11.4 0 0 0-9.84 0L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/></svg>';
  const css = document.createElement("style");
  css.textContent = "[data-framer-name=Comment] .framer-1ppqlg2{display:none!important}"
    + ".hk-dl{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}"
    + ".hk-dl a{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:0;color:#fff;text-decoration:none;font:500 14px/1 Inter,system-ui,sans-serif;letter-spacing:-.01em;"
    + "transition:transform .18s cubic-bezier(.2,.9,.3,1.4),box-shadow .18s ease,filter .18s ease;box-shadow:0 1px 0 rgba(0,0,0,.08)}"
    + ".hk-dl a svg{width:15px;height:15px;flex:none}"
    + ".hk-dl .ios{background:#0b0b0b}.hk-dl .android{background:#1a8a47}"
    + ".hk-dl a:hover{transform:translateY(-1px);box-shadow:0 6px 14px -6px rgba(0,0,0,.45)}"
    + ".hk-dl a:active{transform:scale(.94);filter:brightness(1.15);box-shadow:none;transition-duration:.08s}"
    + ".hk-dl a.hk-pop{animation:hk-pop .42s cubic-bezier(.2,.9,.3,1.4)}"
    + "@keyframes hk-pop{0%{transform:scale(.92)}55%{transform:scale(1.05)}100%{transform:scale(1)}}"
    + "@media (prefers-reduced-motion:reduce){.hk-dl a,.hk-dl a:hover,.hk-dl a:active{transition:none;transform:none;animation:none}}";
  document.head.appendChild(css);
  const add = () => {
    document.querySelectorAll("[data-framer-name=Comment] .framer-1ppqlg2").forEach((chip) => {
      if (chip.nextElementSibling && chip.nextElementSibling.classList.contains("hk-dl")) return;
      const row = document.createElement("div");
      row.className = "hk-dl";
      row.innerHTML = `<a class="ios" href="${IOS}" target="_blank" rel="noopener">${APPLE_SVG}Download for iPhone</a>`
        + `<a class="android" href="${ANDROID}" target="_blank" rel="noopener">${ANDROID_SVG}Download for Android</a>`;
      row.addEventListener("pointerdown", (e) => {
        const a = e.target.closest("a");
        if (!a) return;
        a.classList.remove("hk-pop"); void a.offsetWidth; a.classList.add("hk-pop");
      });
      chip.after(row);
    });
  };
  add();
  new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
})();
