#!/usr/bin/env node
// Build the Journal, the case-study write-ups and the Services survey from the
// files in ./content.
//
//   node tools/build-content.mjs            published entries only
//   node tools/build-content.mjs --drafts   also build entries marked draft: true
//                                           (for local preview; do not deploy)
//
// How it fits the Framer mirror: site/blog.html, site/case-study.html and
// site/services.html are Framer pages. Each keeps its nav, heading and footer,
// and this script adds one #hk-content block to the HTML, outside Framer's
// React root. public/hk.js moves the block into the layout after the page
// hydrates. A post or case study is a copy of its index page served at
// /blog/<slug> or /case-study/<slug> with its own block, title and meta tags.
// Re-running is safe: earlier output is stripped first.
//
// Run it after `npm run rebrand` (which rewrites the Framer pages).

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const SITE = path.resolve(process.env.SITE_DIR || "site");
const CONTENT = path.resolve("content");
const DRAFTS = process.argv.includes("--drafts");
const ORIGIN = "https://htoomyatkyaw.com";
const config = JSON.parse(fs.readFileSync(path.join(CONTENT, "site.json"), "utf8"));

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const read = (file) => fs.readFileSync(file, "utf8");

// Copy the shared stylesheet, script and media into the site.
for (const f of ["hk.css", "hk.js", "contact-bridge.js", "hk-greet.js", "hk-look.css", "hk-look.js", "hk-about.css", "hk-about.js"]) fs.copyFileSync(path.join("public", f), path.join(SITE, f));
if (fs.existsSync(path.join(CONTENT, "media"))) fs.cpSync(path.join(CONTENT, "media"), path.join(SITE, "media"), { recursive: true });
const version = crypto.createHash("sha1").update(read("public/hk.css") + read("public/hk.js") + read("public/hk-look.css") + read("public/hk-look.js") + read("public/hk-about.css") + read("public/hk-about.js")).digest("hex").slice(0, 8);

// ---------------------------------------------------------------- content files
// A content file is "key: value" front matter between --- lines, then Markdown.
function load(dir) {
  const full = path.join(CONTENT, dir);
  return fs.readdirSync(full).filter((f) => f.endsWith(".md")).map((file) => {
    const m = read(path.join(full, file)).match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
    if (!m) throw new Error(`${dir}/${file}: missing front matter`);
    const meta = Object.fromEntries(m[1].split("\n").filter((l) => /^\w+:/.test(l)).map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
    return { ...meta, slug: file.replace(/\.md$/, ""), draft: meta.draft === "true", body: m[2] };
  }).filter((e) => DRAFTS || !e.draft);
}

// ---------------------------------------------------------------- Markdown
function inline(s) {
  return esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[TODO:([^\]]*)\]/g, '<mark class="hk-todo">TODO:$1</mark>')
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img src="$2" alt="$1" loading="lazy">')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
}

// Returns a list of parts: { html } for prose, or { block } for a full-width
// block (canvas, video) that a case study places outside the text column.
// Screens with placeholder podcast covers (Briefly builds and the app tour):
// mark them so hk.js can label them as placeholder content.
const ph = (html) => html.replace(/<img\b[^>]*>/g, (tag) => /src="\/media\/(?:briefly|tour)\/(?!mobbin-)/.test(tag) ? tag.replace("<img", "<img data-ph") : tag);

function markdown(src) {
  const lines = src.replace(/\r/g, "").split("\n");
  const parts = [];
  let html = "", h2 = 0;
  const flush = () => { if (html.trim()) parts.push({ html }); html = ""; };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const fence = line.match(/^:::(\w+)\s*(.*)$/);
    if (fence) {
      const inner = [];
      // Fences can nest (a :::tabs panel can hold :::phones), so count depth.
      for (let depth = 0; ++i < lines.length;) {
        if (lines[i].trim() === ":::") { if (!depth--) break; }
        else if (/^:::\w/.test(lines[i])) depth++;
        inner.push(lines[i]);
      }
      const [, name, arg] = fence;
      if (name === "car") { flush(); parts.push({ block: car(inner, arg) }); }
      else if (name === "solutions") { flush(); parts.push({ block: solutions(inner) }); }
      else if (name === "quotes") { flush(); parts.push({ block: quotes(inner, arg) }); }
      else if (name === "tabs") { flush(); parts.push({ block: tabs(arg, inner) }); }
      else if (name === "canvas") { flush(); parts.push({ block: canvas(arg, inner) }); }
      else if (name === "thread") { flush(); parts.push({ block: thread(inner) }); }
      else if (name === "screens") { flush(); parts.push({ block: screenGallery(inner) }); }
      else if (name === "phones") { flush(); parts.push({ block: phones(inner, arg) }); }
      else if (name === "flow") { flush(); parts.push({ block: flow(inner, arg) }); }
      else if (name === "lab") { flush(); parts.push({ block: lab(inner, arg) }); }
      else if (name === "book") { flush(); parts.push({ block: book(arg, inner) }); }
      else if (name === "anim") { flush(); parts.push({ block: anim(arg, inner) }); }
      else if (name === "video" || name === "image") { flush(); parts.push({ block: framed(name, arg, inner) }); }
      else html += `<div class="hk-note c-${{ note: "yellow", decision: "cyan", learned: "green" }[name] || "yellow"}" data-label="${esc(arg || name)}">${markdown(inner.join("\n")).map((p) => p.html).join("")}</div>`;
      continue;
    }
    const head = line.match(/^(#{2,3})\s+(.*)$/);
    if (head) {
      html += head[1].length === 2 ? `<h2 data-n="${String(++h2).padStart(2, "0")}" id="${head[2] === "CarPlay" ? "carplay" : "s-" + slugify(head[2])}">${inline(head[2])}</h2>` : `<h3>${inline(head[2])}</h3>`;
      continue;
    }
    if (/^---+$/.test(line.trim())) { html += "<hr>"; continue; }
    const list = line.match(/^(\s*)([-*]|\d+\.)\s+/);
    if (list) {
      const tag = /\d/.test(list[2]) ? "ol" : "ul", items = [];
      for (; i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i]); i++) items.push(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ""));
      i--;
      html += `<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${tag}>`;
      continue;
    }
    if (line.trim().startsWith("|")) {
      const rows = [];
      for (; i < lines.length && lines[i].trim().startsWith("|"); i++) rows.push(lines[i].trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      i--;
      const [headRow, ...rest] = rows, bodyRows = rest.filter((r) => !r.every((c) => /^:?-+:?$/.test(c)));
      html += `<table><thead><tr>${headRow.map((c) => `<th scope="col">${inline(c)}</th>`).join("")}</tr></thead><tbody>${bodyRows.map((r) => `<tr>${r.map((c, k) => `<td data-th="${esc(headRow[k] || "")}">${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
      continue;
    }
    if (line.startsWith(">")) {
      const quote = [];
      for (; i < lines.length && lines[i].startsWith(">"); i++) quote.push(lines[i].replace(/^>\s?/, ""));
      i--;
      html += `<blockquote><p>${inline(quote.join(" "))}</p></blockquote>`;
      continue;
    }
    const para = [];
    for (; i < lines.length && lines[i].trim() && !/^(#{2,3}\s|:::|>|\s*\||\s*([-*]|\d+\.)\s)/.test(lines[i]); i++) para.push(lines[i].trim());
    i--;
    html += `<p>${inline(para.join(" "))}</p>`;
  }
  flush();
  return parts;
}

const HANDLES = '<i class="hk-h"></i><i class="hk-h"></i><i class="hk-h"></i><i class="hk-h"></i>';
// A .html src is a coded animation, shown in a frame that ignores the pointer so
// the board still pans and zooms over it.
const media = (src, alt) => /\.html$/i.test(src)
  ? `<iframe class="hk-anim" src="${esc(src.replace(/\.html$/i, ""))}" title="${esc(alt)}" loading="lazy" tabindex="-1" scrolling="no"></iframe>`
  : /\.(mp4|webm|mov)$/i.test(src)
  ? `<video src="${esc(src)}" muted loop playsinline preload="metadata" aria-label="${esc(alt)}"></video>`
  : `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" draggable="false">`;

// OnHand: one sealed box per line, with no hidden solution details.
function solutions(lines) {
  return `<link rel="stylesheet" href="/media/onhand/solutions.css">
<div class="rk-solutions">${lines.filter(line => line.trim()).map((label, i) => `
  <div class="rk-box" data-rise style="--i:${i * 2}">
    <h3>${esc(label)}</h3>
    <svg aria-hidden="true" viewBox="0 0 200 160" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <ellipse cx="100" cy="136" rx="86" ry="18" stroke-dasharray="3 4" opacity=".4"/>
      <g class="rk-parcel">
        <path d="M36 43 100 11 164 43 164 111 100 143 36 111Z" fill="var(--surface)"/>
        <path d="M36 43 100 75 100 143 36 111Z" fill="currentColor"/>
        <path d="M100 75 164 43M68 27 132 59V79L139 71 146 72V52L82 20Z" fill="currentColor"/>
        <path d="M54 67V60H61V54H76V60H82V76H76V82H71V87H63V77H69V71H74V62H62V67ZM63 92H71V100H63Z" transform="matrix(1 .5 0 1 0 -18)" fill="var(--surface)" stroke="none"/>
        <path d="M114 112V124M118 110V122M124 107V119M127 105.5V117.5M133 102.5V114.5M141 98.5V110.5M145 96.5V108.5M150 94V106"/>
      </g>
    </svg>
    <span>Coming soon</span>
  </div>`).join("")}</div>`;
}

// :::video /media/x.mp4          A single framed video or image with a caption.
// Caption text
// :::
function framed(kind, src, inner) {
  const caption = inner.join(" ").trim();
  const tag = kind === "video" ? `<video src="${esc(src)}" controls muted loop playsinline preload="metadata"></video>` : `<img src="${esc(src)}" alt="${esc(caption)}" loading="lazy">`;
  return `<figure class="hk-framed" data-rise>${HANDLES}${tag}${caption ? `<figcaption>${inline(caption)}</figcaption>` : ""}</figure>`;
}

// :::book /the-briefly-look | /media/looks/briefly.jpg | The Briefly Look
// One line on what's inside.    A single link card to a project's full brand book.
// :::
function book(arg, inner) {
  const [href, img, name] = arg.split("|").map((x) => x.trim());
  return `<a class="hk-bbook" href="${esc(href)}" data-rise><span class="hk-bbook-shot">${HANDLES}<img src="${esc(img)}" width="1600" height="940" alt="" loading="lazy"></span><span class="hk-bbook-copy"><small>Brand book</small><strong>${esc(name)}</strong><span>${inline(inner.join(" ").trim())}</span><b>Open the brand book <i aria-hidden="true">→</i></b></span></a>`;
}

// :::anim /media/journal/x.html 16:9 [interactive]   A coded animation (its own small HTML
// Caption text                               page) in a frame of that shape.
// :::
// Add "interactive" after the ratio for a page the visitor can use (a 3D model
// they can spin): the frame then takes the pointer and keyboard focus.
function anim(arg, inner) {
  const [src, ratio = "16:9", mode] = arg.trim().split(/\s+/);
  const live = mode === "interactive";
  const caption = inner.join(" ").trim();
  return `<figure class="hk-framed hk-anim-fig${live ? " hk-anim-live" : ""}" data-rise style="--ar:${ratio.replace(":", "/")}">${HANDLES}<iframe class="hk-anim" src="${esc(src.replace(/\.html$/i, ""))}" title="${esc(caption || "Animation")}" loading="lazy"${live ? "" : ' tabindex="-1"'} scrolling="no"></iframe>${caption ? `<figcaption>${inline(caption)}</figcaption>` : ""}</figure>`;
}

// :::thread            A text-message thread that plays as it scrolls into view.
// > a grey bubble from the other side
// < a blue bubble from the reader
// :::
function thread(inner) {
  const lines = inner.map((l) => l.match(/^\s*([<>])\s*(.*)$/)).filter(Boolean);
  return `<div class="hk-thread" data-thread role="group" aria-label="Text thread"><span class="hk-thread-top">Text thread</span>${lines.map((m) => `<p class="hk-b ${m[1] === ">" ? "in" : "out"}">${inline(m[2])}</p>`).join("")}<span class="hk-typing" aria-hidden="true"><i></i><i></i><i></i></span></div>`;
}

// :::car Caption under the dashboard (optional)
// home: /media/carplay-home.jpg       the car's home screen, shown right after start
// tap: 6% 50%                         where the app icon sits on that screen
// loading: /media/loading.jpg         the app's launch screen
// For You | /media/for-you.jpg        then one line per screen; each gets a button
// :::
// A car dashboard with a push-to-start button. Pressing it powers the screen on,
// shows the car's home screen, taps the app and steps through its screens (hk.js).
// Cosmetic controls around the car screen. aria-hidden: they only dress the dash.
const knob = (cls, label) => `<span class="hk-knob ${cls}"><i></i></span><span class="hk-ctl-l">${label}</span>`;
const hkey = (inner, cls = "") => `<span class="hk-key${cls ? " " + cls : ""}" role="presentation">${inner}</span>`;
const ICON = {
  hazard: '<svg viewBox="0 0 24 24"><path d="M12 3 22 20H2z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 9.5 16.4 17H7.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  fan: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 10c-1-4 1-7 3-6s1 4-1 6m-2 4c1 4-1 7-3 6s-1-4 1-6m2-2c4-1 7 1 6 3s-4 1-6-1m-2-2c-4 1-7-1-6-3s4-1 6 1" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
  front: '<svg viewBox="0 0 24 24"><path d="M3 17c2-7 16-7 18 0z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 6c-1 1 1 2 0 3m3-4c-1 1 1 2 0 3m3-2c-1 1 1 2 0 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  rear: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 9c-1 1 1 2 0 3s1 2 0 3m3-6c-1 1 1 2 0 3s1 2 0 3m3-6c-1 1 1 2 0 3s1 2 0 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  recirc: '<svg viewBox="0 0 24 24"><path d="M3 16h14a4 4 0 0 0 0-8H8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m10 5-3 3 3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const CAR_LEFT = `<div class="hk-car-side" aria-hidden="true">${knob("vol", "Vol")}<span class="hk-side-keys">${hkey("Home")}${hkey("Back")}${hkey("&#9654;&#10074;&#10074;")}</span></div>`;
const CAR_CLIMATE = `<div class="hk-climate" aria-hidden="true"><span class="hk-zone">${knob("temp", "Driver")}<span class="hk-lcd"><b>72</b>°</span></span><span class="hk-keys">${hkey("A/C", "led")}${hkey("Auto", "led")}${hkey(ICON.fan)}${hkey(ICON.hazard, "hazard")}${hkey(ICON.front)}${hkey(ICON.rear)}${hkey(ICON.recirc)}</span><span class="hk-zone r"><span class="hk-lcd"><b>70</b>°</span>${knob("temp", "Pass.")}</span></div>`;

function car(inner, caption) {
  const opt = {}, screens = [];
  for (const l of inner.filter((x) => x.trim())) {
    const kv = l.match(/^(home|tap|loading):\s*(.+)$/);
    if (kv) opt[kv[1]] = kv[2].trim();
    else { const [label, src] = l.split("|").map((x) => x.trim()); screens.push({ label, src }); }
  }
  const [tx, ty] = (opt.tap || "50% 50%").split(/\s+/);
  const img = (src, key, alt, on) => `<img src="${esc(src)}" alt="${esc(alt)}" data-s="${key}" loading="lazy" width="800" height="480"${on ? ' class="is-on"' : ""}>`;
  const shots = [
    opt.home ? img(opt.home, "home", "CarPlay home screen") : "",
    opt.loading ? img(opt.loading, "loading", "Briefly loading in CarPlay") : "",
    ...screens.map((sc, i) => img(sc.src, i, `Briefly in CarPlay: ${sc.label}`, i === 0)),
  ].join("");
  return `<figure class="hk-car" data-car data-rise><div class="hk-dash"><span class="hk-gloss" aria-hidden="true"></span><span class="hk-vent l" aria-hidden="true"></span><span class="hk-vent r" aria-hidden="true"></span><div class="hk-car-bezel"><div class="hk-car-screen">${shots}<span class="hk-car-tap" style="left:${esc(tx)};top:${esc(ty)}" aria-hidden="true"></span><div class="hk-car-off" aria-hidden="true"><span>Press start</span></div></div></div><div class="hk-console">${CAR_LEFT}${CAR_CLIMATE}<div class="hk-car-ctl"><button type="button" class="hk-start" aria-pressed="false" aria-label="Start the car and open Briefly in CarPlay"><span class="hk-start-face"><span>Engine</span><b>Start</b><span>Stop</span></span></button><span class="hk-start-hint" aria-hidden="true">Push to start</span></div></div></div><div class="hk-car-tabs" role="group" aria-label="CarPlay screens">${screens.map((sc, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${esc(sc.label)}</button>`).join("")}</div>${caption ? `<figcaption>${inline(caption)}</figcaption>` : ""}</figure>`;
}

// :::quotes Caption under the cards (optional)
// Name | Who they are | The quote, word for word
// Name | Who they are | 4.5 | /media/photo.jpg | The quote   (stars out of 5, halves allowed)
// :::
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z"/></svg>';
function stars(r) {
  const n = Math.max(0, Math.min(5, Number(r)));
  let out = "";
  for (let i = 0; i < 5; i++) {
    const fill = Math.max(0, Math.min(1, n - i));
    out += `<span class="hk-star" style="--f:${fill * 100}%">${STAR}${STAR}</span>`;
  }
  return `<span class="hk-stars" role="img" aria-label="${n} out of 5 stars">${out}</span>`;
}
function quotes(inner, caption) {
  const items = inner.filter((l) => l.trim()).map((l) => l.split("|").map((x) => x.trim()));
  const tones = ["yellow", "cyan", "pink", "green", "violet"];
  const card = (f, i) => {
    let [name, who, ...q] = f;
    let rating = "", photo = "";
    if (/^\d(\.5)?$/.test(q[0] || "")) { rating = q.shift(); if (/^\/media\//.test(q[0] || "")) photo = q.shift(); }
    return `<blockquote class="hk-quote c-${tones[i % tones.length]}" style="--i:${i}">${rating ? stars(rating) : ""}<p>${inline(q.join(" | "))}</p><footer>${photo ? `<img src="${esc(photo)}" alt="" width="40" height="40" loading="lazy">` : ""}<span class="hk-quote-who"><b>${esc(name)}</b>${who ? `<span>${esc(who)}</span>` : ""}</span></footer></blockquote>`;
  };
  return `<figure class="hk-quotes" data-rise><div class="hk-quotes-row">${items.map(card).join("")}</div>${caption ? `<figcaption>${inline(caption)}</figcaption>` : ""}</figure>`;
}

// :::tabs Label for screen readers
// == Tab name | color        starts a panel (color: yellow, pink, cyan, green, violet)
// Markdown for the panel, including other blocks such as :::phones.
// :::
// Panels are all visible without JavaScript; hk.js turns them into tabs.
let tabsN = 0;
function tabs(label, inner) {
  const panels = [];
  for (const l of inner) {
    const m = l.match(/^==\s*(.*)$/);
    if (m) { const [name, color] = m[1].split("|").map((x) => x.trim()); panels.push({ name, color: color || "yellow", lines: [] }); }
    else if (panels.length) panels[panels.length - 1].lines.push(l);
  }
  const id = `hk-tabs-${++tabsN}`;
  const body = (p) => markdown(p.lines.join("\n")).map((x) => x.html ? `<div class="hk-prose">${x.html}</div>` : x.block).join("");
  return `<section class="hk-tabs" data-tabs data-rise aria-label="${esc(label || "Tabs")}">
<div class="hk-tabs-list" role="tablist" aria-label="${esc(label || "Tabs")}">${panels.map((p, i) => `<button type="button" role="tab" data-anchor="${slugify(p.name)}" class="c-${esc(p.color)}" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><small>${String(i + 1).padStart(2, "0")}</small>${esc(p.name)}</button>`).join("")}</div>
${panels.map((p, i) => `<div class="hk-tab-panel c-${esc(p.color)}" role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}" tabindex="0"><h3 class="hk-tab-h">${esc(p.name)}</h3>${body(p)}</div>`).join("\n")}
</section>`;
}

// :::screens — light screenshots from the Briefly launch build.
function screenGallery(lines) {
  const cards = lines.filter(l => l.trim()).map(line => {
    const [name, note] = line.split("|").map(x => x.trim());
    const src = `/media/briefly-final/light-${slugify(name)}.jpg`;
    return `<figure>
      <a href="${src}" data-name="${esc(name)}">
        <img width="660" height="1435" src="${src}" alt="Enlarge ${esc(name)} screen">
      </a>
      <figcaption><strong>${esc(name)}</strong>${esc(note)}</figcaption>
    </figure>`;
  });
  return `<section class="hk-gallery" aria-label="Briefly screenshots">
    <div class="hk-gallery-bar"><span>iOS / December 2026</span><span>Tap to enlarge ↗</span></div>
    <div class="hk-shots">${cards.join("")}</div>
    <dialog aria-label="Briefly screen viewer">
      <div class="hk-gallery-bar"><span>Briefly / iOS</span><button type="button" data-close aria-label="Close viewer">✕</button></div>
      <img alt="">
      <div class="hk-gallery-bar"><button type="button" data-prev aria-label="Previous screen">←</button>
      <span aria-live="polite"></span><button type="button" data-next aria-label="Next screen">→</button></div>
    </dialog>
  </section>`;
}

// :::phones            Phone screenshots side by side, each with a caption.
// /media/file.jpg | Caption
// :::
function phones(inner, credit) {
  const items = inner.filter((l) => l.trim()).map((l) => l.split("|").map((s) => s.trim()));
  return `<div class="hk-phones" data-rise>${items.map(([src, cap]) => `<figure><span class="hk-phone-shot">${HANDLES}${/\.(mp4|webm)$/i.test(src) ? `<video src="${esc(src)}" poster="${esc(src.replace(/\.\w+$/, "-poster.jpg"))}" muted loop playsinline controls preload="none" data-autoplay aria-label="${esc(cap || "")}"></video>` : `<img src="${esc(src)}" alt="${esc(cap || "")}" loading="lazy">`}</span>${cap ? `<figcaption>${inline(cap)}</figcaption>` : ""}</figure>`).join("")}${credit ? `<p class="hk-credit">${inline(credit)}</p>` : ""}</div>`;
}

// :::flow Text for the way back to the start (optional)
// One step per line; start a line with * to highlight it.
// :::
function flow(inner, loop) {
  const steps = inner.filter((l) => l.trim()).map((l) => l.trim());
  return `<div class="hk-flow" data-rise><ol>${steps.map((s, i) => `<li${s.startsWith("*") ? ' class="key"' : ""} style="--i:${i}" data-rise><b>${String(i + 1).padStart(2, "0")}</b>${inline(s.replace(/^\*\s*/, ""))}</li>`).join("")}</ol>${loop ? `<p class="hk-flow-loop"><i>↺</i> ${inline(loop)}</p>` : ""}</div>`;
}

// :::lab /media/first.jpg | Caption for the starting screenshot
// cut: /media/shot.jpg | Title | Why
// add: /media/shot.jpg | Title | Why
// :::
// A list of changes. Opening one shows its screenshot in the phone beside the
// list (inside the item on a phone) with the reason under the title.
function lab(inner, arg) {
  const [first, firstCap] = (arg || "").split("|").map((x) => x.trim());
  const rows = inner.map((l) => l.match(/^\s*(cut|add):\s*(.*)$/)).filter(Boolean).map((m, i) => { const f = m[2].split("|").map((x) => x.trim()); return { i, kind: m[1], src: f[0], title: f[1], why: f.slice(2).join(" | ") }; });
  const group = (kind, label) => `<div class="hk-lab-group"><h4>${label}</h4>${rows.filter((r) => r.kind === kind).map((r) => `<div class="hk-lab-item ${r.kind}"><button type="button" data-lab-open="${r.i}" aria-expanded="false"><i>${kind === "cut" ? "✂" : "+"}</i><b>${inline(r.title)}</b></button><div class="hk-lab-panel"><div><img class="hk-lab-shot" src="${esc(r.src)}" alt="Screenshot of the current tour: ${esc(r.title)}" loading="lazy" width="600" height="1304"><p>${inline(r.why)}</p></div></div></div>`).join("")}</div>`;
  return `<div class="hk-lab" data-lab data-rise>
<div class="hk-lab-stage"><div class="hk-lab-phone">${HANDLES}<img class="on" data-lab-img="-1" src="${esc(first)}" alt="${esc(firstCap || "")}" width="600" height="1304">${rows.map((r) => `<img data-lab-img="${r.i}" src="${esc(r.src)}" alt="" loading="lazy" width="600" height="1304">`).join("")}</div>
<p class="hk-lab-cap" data-lab-cap data-first="${esc(firstCap || "")}">${esc(firstCap || "")}</p></div>
<div class="hk-lab-side">${group("cut", "What I cut")}${group("add", "What I added")}</div>
</div>`;
}

// :::canvas Board title
// frame: Label | /media/file.mp4 | 9:16      a frame (video or image) and its shape
// text: What this frame shows and why.       shown under the board on this stop
// note: yellow | A sticky note beside the frame (yellow, pink, cyan or green)
// pin: 50,20 | A numbered pin at 50% across, 20% down the frame
// :::
// Frames are laid out left to right; each frame is one stop on the tour.
function canvas(title, inner) {
  const frames = [];
  for (const raw of inner) {
    const m = raw.match(/^\s*(frame|text|note|pin):\s*(.*)$/);
    if (!m) continue;
    const f = m[2].split("|").map((s) => s.trim());
    if (m[1] === "frame") { frames.push({ label: f[0], src: f[1], ratio: f[2] || "16:9", text: [], notes: [], pins: [] }); continue; }
    const cur = frames[frames.length - 1];
    if (!cur) throw new Error("canvas: put a frame: line first");
    if (m[1] === "text") cur.text.push(m[2]);
    if (m[1] === "note") cur.notes.push(f.length > 1 ? { color: f[0], text: f.slice(1).join(" | ") } : { color: "yellow", text: f[0] });
    if (m[1] === "pin") { const [x, y] = f[0].split(",").map(Number); cur.pins.push({ x, y, text: f.slice(1).join(" | ") }); }
  }
  const FH = 560, TOP = 150, GAP = 170, NOTE_W = 220;
  let x = 110, pinNo = 0, world = "", panel = "";
  const tilt = [-2.2, 1.6, -1.1, 2.4];
  frames.forEach((fr, i) => {
    const [rw, rh] = fr.ratio.split(":").map(Number);
    const w = Math.round(FH * rw / rh);
    let right = x + w, ny = TOP + 10, notes = "";
    fr.notes.forEach((n, k) => {
      const h = 46 + Math.ceil(n.text.length / 25) * 19;
      notes += `<div class="hk-cv-sticky c-${esc(n.color)}" style="left:${x + w + 44}px;top:${ny}px;--r:${tilt[(i + k) % 4]}deg">${inline(n.text)}</div>`;
      ny += h + 22; right = x + w + 44 + NOTE_W;
    });
    const pins = fr.pins.map((p, k) => { pinNo++; p.no = pinNo; return `<button type="button" class="hk-cv-pin" data-pin="${pinNo}" style="left:${p.x}%;top:${p.y}%;--i:${k}" aria-label="Pin ${pinNo}: ${esc(p.text)}">${pinNo}</button>`; }).join("");
    world += `<section class="hk-cv-frame" style="left:${x}px;top:${TOP}px;width:${w}px;height:${FH}px" data-box="${x - 30},${TOP - 50},${right - x + 60},${FH + 90}" data-tight="${x - 10},${TOP - 40},${w + 20},${FH + 60}" aria-label="${esc(fr.label)}"><span class="hk-cv-label">${String(i + 1).padStart(2, "0")} ${esc(fr.label)}</span><div class="hk-cv-media">${media(fr.src, fr.label)}</div>${pins}${HANDLES}</section>${notes}`;
    if (i < frames.length - 1) world += `<span class="hk-cv-arrow" style="left:${right + 24}px;top:${TOP + FH / 2}px;width:${GAP - 48}px"></span>`;
    panel += `<div class="hk-cv-stop"><h3><small>${String(i + 1).padStart(2, "0")} / ${String(frames.length).padStart(2, "0")}</small>${esc(fr.label)}</h3>${fr.text.map((t) => `<p>${inline(t)}</p>`).join("")}${fr.notes.length ? `<ul class="hk-cv-notes">${fr.notes.map((n) => `<li class="c-${esc(n.color)}">${inline(n.text)}</li>`).join("")}</ul>` : ""}${fr.pins.length ? `<ol>${fr.pins.map((p) => `<li data-pin-text="${p.no}"><b>${p.no}</b><span>${inline(p.text)}</span></li>`).join("")}</ol>` : ""}</div>`;
    x = right + GAP;
  });
  const W = x - GAP + 110, H = TOP + FH + 110;
  const overview = `<div class="hk-cv-stop on"><h3><small>BOARD</small>${esc(title)}</h3><p>${frames.length} frames. Drag to move around, pinch or hold Ctrl and scroll to zoom, or press Tour to walk through it step by step.</p></div>`;
  return `<figure class="hk-canvas" data-canvas data-rise>
<div class="hk-cv-bar"><span class="hk-cv-title">${esc(title)}</span><span class="hk-cv-tools"><button type="button" data-cv="prev" aria-label="Previous frame">←</button><span data-cv="count">ALL</span><button type="button" data-cv="next" aria-label="Next frame">→</button><button type="button" data-cv="tour">Tour</button><i class="hk-cv-sep"></i><button type="button" data-cv="out" aria-label="Zoom out">−</button><span data-cv="zoom">100%</span><button type="button" data-cv="in" aria-label="Zoom in">+</button><button type="button" data-cv="fit">Fit</button></span></div>
<div class="hk-cv-view" tabindex="0" role="group" aria-label="${esc(title)}: design board. Arrow keys move between frames."><div class="hk-cv-world" data-w="${W}" data-h="${H}" style="width:${W}px;height:${H}px">${world}<div class="hk-cv-cursor"><svg viewBox="0 0 18 18"><path d="M1 1l5.5 15 2.3-6.2L15 7.5z" fill="rgb(54,197,240)" stroke="rgb(17,18,18)" stroke-width="1.2" stroke-linejoin="round"/></svg><span>Htoo</span></div></div><span class="hk-cv-hint"><span class="hk-mouse">Drag to pan · Ctrl + scroll to zoom</span><span class="hk-touch">Drag sideways to pan · pinch to zoom</span></span></div>
<figcaption class="hk-cv-panel">${overview}${panel}</figcaption>
</figure>`;
}

// ---------------------------------------------------------------- page shell
const STRIP = /<!--hk:(head|body)-->[\s\S]*?<!--\/hk:\1-->/g;
function shell(file) { return read(path.join(SITE, file)).replace(STRIP, ""); }

function page(base, { slot, place = "append", hide = "", block, title, description, url, noindex }) {
  let html = base;
  if (title) {
    const set = (re, value) => { html = html.replace(re, (m, a, b) => a + esc(value) + b); };
    set(/(<title>)[^<]*(<\/title>)/, title);
    set(/(<meta property="og:title" content=")[^"]*(")/, title);
    set(/(<meta name="twitter:title" content=")[^"]*(")/, title);
    for (const name of ['name="description"', 'property="og:description"', 'name="twitter:description"']) set(new RegExp(`(<meta ${name} content=")[^"]*(")`), description);
    set(/(<link rel="canonical" href=")[^"]*(")/, ORIGIN + url);
    set(/(<meta property="og:url" content=")[^"]*(")/, ORIGIN + url);
    if (noindex) html = html.replace(/<meta name="robots" content="[^"]*">/, '<meta name="robots" content="noindex">');
  }
  const head = `<!--hk:head--><link rel="stylesheet" href="/hk.css?v=${version}">${hide ? `<style>${hide}</style>` : ""}<noscript><style>#hk-content{display:block;padding:24px 16px}</style></noscript><!--/hk:head-->`;
  const body = `<!--hk:body--><div id="hk-content" data-slot="${slot}" data-place="${place}"${title ? ` data-title="${esc(title)}"` : ""}>${block}</div><script src="/hk.js?v=${version}" defer></script><!--/hk:body-->`;
  return html.replace("</head>", head + "</head>").replace("</body>", body + "</body>");
}

function write(file, html) {
  fs.mkdirSync(path.dirname(path.join(SITE, file)), { recursive: true });
  fs.writeFileSync(path.join(SITE, file), html);
}
// Remove pages in a folder that this run did not write (template posts, and
// entries that were deleted or turned back into drafts).
function prune(dir, keep) {
  const full = path.join(SITE, dir);
  if (!fs.existsSync(full)) return;
  for (const f of fs.readdirSync(full)) if (f.endsWith(".html") && !keep.includes(f.replace(/\.html$/, ""))) fs.rmSync(path.join(full, f));
}

const fmtDate = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const minutes = (text) => Math.max(1, Math.round(text.split(/\s+/).length / 220));
const draftBar = (e) => e.draft ? '<p class="hk-draft">Draft: built with --drafts for preview. Not part of the published site.</p>' : "";

// ---------------------------------------------------------------- journal
const cats = config.journal.categories;
const posts = load("journal").sort((a, b) => b.date.localeCompare(a.date));
for (const p of posts) if (!cats[p.category]) throw new Error(`journal/${p.slug}.md: unknown category "${p.category}"`);

const card = (p, i) => `<li data-cat="${p.category}" data-rise style="--i:${i % 4}"><a class="hk-card c-${cats[p.category].color}" href="/blog/${p.slug}"><span class="hk-card-top"><span class="hk-date">${fmtDate(p.date)}</span><span class="hk-tag c-${cats[p.category].color}">${esc(cats[p.category].name)}</span></span><h2>${esc(p.title)}</h2><p>${esc(p.summary)}</p><span class="hk-card-foot"><span>${minutes(p.body)} min read${p.draft ? " · draft" : ""}</span><b>Read →</b></span></a></li>`;

const blogShell = shell("blog.html");
const used = Object.keys(cats).filter((c) => posts.some((p) => p.category === c));
const journalBlock = `<div class="hk hk-journal">
<p class="hk-lede" data-rise>${esc(config.journal.intro)}</p>
${posts.length ? `<div class="hk-filters" data-filters role="group" aria-label="Filter posts by topic" data-rise><button type="button" data-cat="all" aria-pressed="true">All <sup>${posts.length}</sup></button>${used.map((c) => `<button type="button" class="c-${cats[c].color}" data-cat="${c}" aria-pressed="false">${esc(cats[c].name)} <sup>${posts.filter((p) => p.category === c).length}</sup></button>`).join("")}</div>
<ol class="hk-posts" data-posts>${posts.map(card).join("")}</ol>`
    : `<div class="hk-empty" data-rise><span class="hk-hand">${esc(config.journal.emptyTitle)}</span><p>${esc(config.journal.emptyText)}</p><p class="hk-tags" style="justify-content:center;margin-top:20px">${Object.values(cats).map((c) => `<span class="hk-tag c-${c.color}">${esc(c.name)}</span>`).join("")}</p></div>`}
</div>`;
write("blog.html", page(blogShell, { slot: ".framer-a06x9c", block: journalBlock }));

posts.forEach((p, i) => {
  const cat = cats[p.category];
  const others = posts.filter((o) => o !== p).sort((a, b) => (b.category === p.category) - (a.category === p.category)).slice(0, 3);
  const block = `<div class="hk">${draftBar(p)}<div class="hk-progress" data-progress></div>
<article class="hk-post">
<header class="hk-post-side" data-rise><a class="hk-back" href="/blog"><i>←</i> Journal</a><span class="hk-date">${fmtDate(p.date)}</span><span class="hk-tag c-${cat.color}">${esc(cat.name)}</span><h1>${esc(p.title)}</h1>${p.deck ? `<p class="hk-deck">${esc(p.deck)}</p>` : ""}<span class="hk-label">Summary</span><p class="hk-summary">${esc(p.summary)}</p><span class="hk-mono">${minutes(p.body)} min read</span></header>
<div class="hk-post-body" data-article data-rise style="--i:1"><div class="hk-prose">${ph(markdown(p.body).map((x) => x.html || x.block).join(""))}</div></div>
</article>
${others.length ? `<aside class="hk-more"><p class="hk-hand hk-more-h" data-rise><span>other articles</span></p><ol class="hk-posts">${others.map(card).join("")}</ol></aside>` : ""}</div>`;
  write(`blog/${p.slug}.html`, page(blogShell, {
    slot: ".framer-a06x9c", block, hide: ".framer-a06x9c>:not(#hk-content){display:none!important}.framer-6hr7jb{padding-top:0!important}",
    title: `${p.title} | Htoo Myat Kyaw`, description: p.summary, url: `/blog/${p.slug}`, noindex: p.draft,
  }));
});
prune("blog", posts.map((p) => p.slug));


// ---------------------------------------------------------------- case-study section nav
// A floating nav like the About page's Bio / Story / Work card: one tile per h2,
// with a short label and an icon picked from the heading. hk.js tracks the active one.
function slugify(t) { return String(t).toLowerCase().replace(/<[^>]+>|&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
const NAV_ICONS = {
  car: '<path fill-rule="evenodd" d="M5 4h14l3 8v8h-4v-2H6v2H2v-8Zm2 2-2 5h14l-2-5ZM5 13v2h4v-2Zm10 0v2h4v-2Z"/>',
  flower: '<path fill-rule="evenodd" d="M12 2.5a4 4 0 0 1 3.7 2.4 4 4 0 0 1 4.6 4.6A4 4 0 0 1 21.5 12a4 4 0 0 1-1.2 2.5 4 4 0 0 1-4.6 4.6A4 4 0 0 1 12 21.5a4 4 0 0 1-3.7-2.4 4 4 0 0 1-4.6-4.6A4 4 0 0 1 2.5 12a4 4 0 0 1 1.2-2.5 4 4 0 0 1 4.6-4.6A4 4 0 0 1 12 2.5ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/>',
  steps: '<path d="M3 5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v3a1 1 0 0 0 1 1h0a3 3 0 0 1 3 3v0a1 1 0 0 0 1 1h2a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-3a1 1 0 0 0-1-1h0a3 3 0 0 1-3-3v0a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z"/>',
  sparkle: '<path fill-rule="evenodd" d="M2 2h20v20H2Zm10 2.5c-.6 4.6-2.9 6.9-7.5 7.5 4.6.6 6.9 2.9 7.5 7.5.6-4.6 2.9-6.9 7.5-7.5-4.6-.6-6.9-2.9-7.5-7.5Z"/>',
  phone: '<path fill-rule="evenodd" d="M7 1.5h10a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 20V4A2.5 2.5 0 0 1 7 1.5Zm.5 4v12h9v-12Z"/>',
  quote: '<path d="M3 6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v5c0 4.5-2.5 7.5-6.5 8.5l-.8-2.2C6 16.4 7 14.8 7.3 13H5a2 2 0 0 1-2-2Zm10 0a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v5c0 4.5-2.5 7.5-6.5 8.5l-.8-2.2c2.3-.9 3.3-2.5 3.6-4.3H15a2 2 0 0 1-2-2Z"/>',
  people: '<circle cx="8" cy="7" r="3.5"/><circle cx="17" cy="8" r="3"/><path d="M1.5 20c0-4 2.9-7 6.5-7s6.5 3 6.5 7Zm14 0c0-2.5-.8-4.6-2.1-6.1A5.5 5.5 0 0 1 22.5 18.5V20Z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7Z"/><path d="m4.4 10.7 7.6 3.8 7.6-3.8L22 12l-10 5-10-5Z"/><path d="m4.4 15.7 7.6 3.8 7.6-3.8L22 17l-10 5-10-5Z"/>',
  swatch: '<rect x="2" y="2" width="9" height="9" rx="2.5"/><circle cx="17.5" cy="6.5" r="4.5"/><path d="M6.5 13 11 21H2Z"/><rect x="13" y="13" width="9" height="9" rx="4.5" transform="rotate(45 17.5 17.5)"/>',
  check: '<path fill-rule="evenodd" d="M12 1.5a10.5 10.5 0 1 1 0 21 10.5 10.5 0 0 1 0-21Zm4.3 6.3-5.6 5.7-2.9-2.9-1.9 1.9 4.8 4.8 7.5-7.6Z"/>',
  bulb: '<path d="M12 1.5a7.5 7.5 0 0 1 4.5 13.5c-.8.6-1.2 1.4-1.2 2.3V18H8.7v-.7c0-.9-.4-1.7-1.2-2.3A7.5 7.5 0 0 1 12 1.5ZM8.7 19.5h6.6V21a1.5 1.5 0 0 1-1.5 1.5h-3.6A1.5 1.5 0 0 1 8.7 21Z"/>',
  alert: '<path fill-rule="evenodd" d="M10.3 2.9a2 2 0 0 1 3.4 0l9 15.6a2 2 0 0 1-1.7 3H3a2 2 0 0 1-1.7-3Zm.4 5.6.4 6h1.8l.4-6Zm1.3 7.5a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/>',
  search: '<path fill-rule="evenodd" d="M10.5 2a8.5 8.5 0 0 1 6.8 13.6l4.6 4.6-2.1 2.1-4.6-4.6A8.5 8.5 0 1 1 10.5 2Zm0 3.5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z"/>',
  grid: '<rect x="2" y="2" width="9" height="9" rx="2"/><rect x="13" y="2" width="9" height="9" rx="2"/><rect x="2" y="13" width="9" height="9" rx="2"/><rect x="13" y="13" width="9" height="9" rx="4.5"/>',
  cross: '<path fill-rule="evenodd" d="M5 2h14a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Zm3.2 4.1L6.1 8.2 9.9 12l-3.8 3.8 2.1 2.1 3.8-3.8 3.8 3.8 2.1-2.1-3.8-3.8 3.8-3.8-2.1-2.1-3.8 3.8Z"/>',
  lock: '<path fill-rule="evenodd" d="M12 1.5A5.5 5.5 0 0 1 17.5 7v3H19a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2h1.5V7A5.5 5.5 0 0 1 12 1.5Zm0 3A2.5 2.5 0 0 0 9.5 7v3h5V7A2.5 2.5 0 0 0 12 4.5Z"/>',
  book: '<path fill-rule="evenodd" d="M6 1.5h14.5v21H6A2.5 2.5 0 0 1 3.5 20V4A2.5 2.5 0 0 1 6 1.5Zm.5 16a1.2 1.2 0 0 0 0 2.5H18v-2.5ZM8 5.5V9h8.5V5.5Z"/>',
  building: '<path fill-rule="evenodd" d="M3 22V8l6-4v4l6-4v4l6-4v18Zm4-9v3h3v-3Zm7 0v3h3v-3Z"/>',
};
const NAV_RULES = [
  [/^the solution$/, "Solution", "lock"],
  [/carplay/, "CarPlay", "car"],
  [/app today/, "The app", "phone"], [/in short|overview/, "Summary", "flower"], [/listener|review/, "Reviews", "quote"],
  [/how i design|how it works/, "Process", "steps"], [/decision/, "Decisions", "sparkle"], [/who did|team/, "Team", "people"],
  [/first build|evolution/, "Evolution", "layers"], [/^full brand book$/, "Brand book", "book"], [/brand/, "Brand", "swatch"], [/outcome|progress/, "Outcome", "check"],
  [/bridge/, "Bridge", "sparkle"], [/learn/, "Learned", "bulb"], [/problem/, "Problem", "alert"], [/research/, "Research", "search"],
  [/wireframe/, "Wireframes", "grid"], [/redesign/, "Redesign", "grid"], [/reject|options/, "Options", "cross"],
  [/private|privacy/, "Privacy", "lock"], [/^why/, "Why", "sparkle"], [/industry/, "Industry", "building"], [/identity/, "Identity", "swatch"],
];
function sectionNav(body) {
  const items = [...body.matchAll(/<h2 data-n="\d+" id="([^"]+)">([\s\S]*?)<\/h2>/g)].map(([, id, h]) => {
    const text = h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").toLowerCase();
    const rule = NAV_RULES.find(([re]) => re.test(text));
    const label = rule ? rule[1] : text.split(/\s+/).slice(0, 2).join(" ");
    return { id, label, icon: NAV_ICONS[rule ? rule[2] : "flower"] };
  });
  if (items.length < 2) return "";
  return `<nav class="hk-cnav" aria-label="Sections of this case study" data-cnav><ol><li class="hk-cnav-ind" aria-hidden="true"></li>${items.map((it) => `<li><a href="#${it.id}"><svg viewBox="0 0 24 24" aria-hidden="true">${it.icon}</svg><span>${esc(it.label)}</span></a></li>`).join("")}</ol></nav>`;
}

// ---------------------------------------------------------------- case studies
const caseShell = shell("case-study.html");
const cases = load("case-studies");
const metaColors = ["yellow", "pink", "green", "cyan"];
const IG_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.6" cy="6.4" r="1.3" fill="currentColor"/></svg>';
for (const c of cases) {
  const meta = ["role", "timeline", "team", "platform", "industry"].filter((k) => c[k]);
  const body = ph(markdown(c.body).map((x) => x.html ? `<div class="hk-prose" data-rise>${x.html}</div>` : x.block).join("\n"));
  const block = `<article class="hk hk-case">${draftBar(c)}
<header class="hk-case-head"><div data-rise><a class="hk-back" href="/case-study"><i>←</i> Case studies</a><h1>${esc(c.title)}</h1><p class="hk-tagline">${esc(c.tagline || "")}</p><p class="hk-tags"><span class="hk-date">${esc(c.year || "")}</span>${(c.tags || "").split(",").filter(Boolean).map((t) => `<span class="hk-tag">${esc(t.trim())}</span>`).join("")}</p>${c.instagram ? `<p class="hk-social"><a href="${esc(c.instagram)}" target="_blank" rel="noopener" aria-label="${esc(c.title)} on Instagram">${IG_SVG}<span>@${esc(c.instagram.replace(/\/$/, "").split("/").pop())}</span></a></p>` : ""}</div>
<dl class="hk-meta" data-rise style="--i:1">${meta.map((k, i) => `<div class="c-${metaColors[i % metaColors.length]}"><dt>${k}</dt><dd>${esc(c[k])}</dd></div>`).join("")}</dl></header>
<div class="hk-case-body">${body}</div>${sectionNav(body)}${c.announce ? `<div class="hk-announce" role="status" data-announce><span class="hk-announce-k">${esc(c.announceLabel || "Heads up")}</span><p>${inline(c.announce)}</p><button type="button" data-announce-close>Got it</button></div>` : ""}</article>`;
  write(`case-study/${c.slug}.html`, page(caseShell, {
    slot: ".framer-jgplzk", block, hide: ".framer-jgplzk>:not(#hk-content){display:none!important}",
    title: `${c.title} | Htoo Myat Kyaw`, description: c.tagline || "", url: `/case-study/${c.slug}`, noindex: c.draft,
  }));
}
prune("case-study", cases.map((c) => c.slug));

// ---------------------------------------------------------------- services
const adm = JSON.parse(read(path.join(CONTENT, "services", "admissions.json")));
const cli = JSON.parse(read(path.join(CONTENT, "services", "clients.json")));
const surveyBox = (sv, email) => `<div class="hk-survey" data-survey data-rise style="--i:1">${HANDLES}<script type="application/json">${JSON.stringify(sv).replace(/</g, "\\u003c")}</script>
<div class="hk-sv-top"><span>${esc(sv.title)}</span><span class="hk-sv-bar"><i></i></span><span data-sv="count"></span></div>
<div class="hk-sv-stage"></div>
<div class="hk-sv-nav"><button type="button" class="hk-sv-btn ghost" data-sv="back" hidden>← Back</button><span data-sv="hint"></span><button type="button" class="hk-sv-btn" data-sv="next">OK</button></div>
<noscript><p style="padding:24px">This form needs JavaScript. You can also email <a href="mailto:${esc(email)}">${esc(email)}</a>.</p></noscript></div>`;
const servicesBlock = `<section class="hk hk-cli" id="start-a-project"><div class="hk-adm-in">
<div class="hk-adm-copy" data-rise><span class="hk-hand">${esc(cli.kicker)}</span><h2>${cli.heading.map((l, i) => i === 0 ? `<em>${esc(l)}</em>` : esc(l)).join("<br>")}</h2>${cli.copy.map((t) => `<p>${inline(t)}</p>`).join("")}<ol class="hk-cli-next">${cli.next.map((t, i) => `<li><b>${String(i + 1).padStart(2, "0")}</b>${esc(t)}</li>`).join("")}</ol><small>${inline(cli.smallPrint)}</small></div>
${surveyBox(cli.survey, cli.email)}
</div></section>
<section class="hk hk-adm" id="admissions"><div class="hk-adm-in">
<div class="hk-adm-copy" data-rise><span class="hk-adm-no">${esc(adm.number)}</span><h2>${adm.heading.map((l, i) => i === 0 ? `<em>${esc(l)}</em>` : esc(l)).join("<br>")}</h2><span class="hk-hand">${esc(adm.kicker)}</span>${adm.copy.map((t) => `<p>${inline(t)}</p>`).join("")}<small>${inline(adm.smallPrint)}</small></div>
${surveyBox(adm.survey, adm.email)}
</div></section>`;
write("services.html", page(shell("services.html"), { slot: ".framer-3srzoz", place: "before", block: servicesBlock }));

// ---------------------------------------------------------------- contact
const ct = config.contact;
const bk = config.booking;
// The Worker reads the same hours and meeting types (src/booking.js).
fs.writeFileSync("src/booking-config.js", `// Generated by tools/build-content.mjs from content/site.json ("booking"). Do not edit.
export const booking = ${JSON.stringify({ timezone: bk.timezone, hours: bk.hours, slotMinutes: bk.slotMinutes, noticeHours: bk.noticeHours, daysAhead: bk.daysAhead, bufferMinutes: bk.bufferMinutes || 0, types: bk.types.map((t) => ({ id: t.id, name: t.name, minutes: t.minutes })) })};
`);
const bookBlock = `<div class="hk-book" id="book" data-book>
<script type="application/json">${JSON.stringify({ doneTitle: bk.doneTitle, doneText: bk.doneText, types: bk.types.map((t) => ({ id: t.id, name: t.name, minutes: t.minutes })) }).replace(/</g, "\\u003c")}</script>
<header data-rise><p class="hk-hand">${esc(bk.kicker)}</p><h2>${bk.heading.map((l, i) => i === 0 ? `<em>${esc(l)}</em>` : esc(l)).join(" ")}</h2><p>${esc(bk.intro)}</p></header>
<div class="hk-bk-card" data-rise style="--i:1">${HANDLES}
<div class="hk-bk-col"><h3><b>01</b>What kind of meeting?</h3><div class="hk-bk-types" role="group" aria-label="Kind of meeting">${bk.types.map((t) => `<button type="button" class="c-${t.color}" data-type="${esc(t.id)}" aria-pressed="false"><span><b>${esc(t.name)}</b><small>${t.minutes} min</small></span><em>${esc(t.blurb)}</em></button>`).join("")}</div></div>
<div class="hk-bk-col" data-step="day"><h3><b>02</b>Pick a day</h3><div class="hk-bk-cal"><div class="hk-bk-month"><button type="button" data-month="-1" aria-label="Earlier month">←</button><span data-month-label aria-live="polite"></span><button type="button" data-month="1" aria-label="Later month">→</button></div><div class="hk-bk-dow" aria-hidden="true"><span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span></div><div class="hk-bk-grid" data-grid></div></div><p class="hk-bk-hint" data-hint>Choose a kind of meeting to see open days.</p></div>
<div class="hk-bk-col" data-step="time"><h3><b>03</b>Pick a time</h3><div class="hk-bk-times" data-times></div>
<form class="hk-bk-form" data-form hidden novalidate><p class="hk-bk-sum" data-sum></p>
<label>Your name<input name="name" type="text" autocomplete="name" maxlength="80" required></label>
<label>Your email<input name="email" type="email" autocomplete="email" maxlength="200" required></label>
<label>Anything I should know first? <small>optional</small><textarea name="note" rows="3" maxlength="1000"></textarea></label>
<input class="hk-bk-hp" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="hk-bk-err" role="alert" data-err></p>
<button type="submit" class="hk-bk-send">Request this time</button><p class="hk-bk-small">Nothing is booked until I confirm. You'll get an email either way.</p></form></div>
<div class="hk-bk-done" data-done hidden><span class="hk-hand">${esc(bk.doneTitle)}</span><p class="hk-bk-sum" data-done-sum></p><p>${esc(bk.doneText)}</p></div>
</div><noscript><p>Booking needs JavaScript. You can use the form above instead.</p></noscript></div>`;
const contactBlock = `<section class="hk hk-contact" data-contact>
<div class="hk-ct-row" data-rise><p class="hk-hand">${esc(ct.emailTitle)}</p><div class="hk-ct-mail">${ct.emails.map((m) => `<div class="hk-mail c-${m.color}"><span class="hk-mono">${esc(m.label)}</span><a href="mailto:${esc(m.address)}">${esc(m.address)}</a><button type="button" data-copy="${esc(m.address)}" aria-label="Copy ${esc(m.address)}">Copy</button></div>`).join("")}</div></div>
<div class="hk-ct-row" data-rise><p class="hk-hand">${esc(ct.startersTitle)}</p><div class="hk-ct-chips">${ct.starters.map((c) => c.href
    ? `<a class="hk-chip c-${c.color}" href="${esc(c.href)}">${esc(c.label)} <i>→</i></a>`
    : `<button type="button" class="hk-chip c-${c.color}" data-starter="${esc(c.text)}">${esc(c.label)}</button>`).join("")}</div></div>
${bookBlock}
<div class="hk-ct-grid">
<div data-rise><p class="hk-hand">${esc(ct.nextTitle)}</p><ol class="hk-ct-next">${ct.next.map((t, i) => `<li class="c-${["yellow", "pink", "cyan"][i % 3]}" style="--r:${[-2.5, 1.8, -1.2][i % 3]}deg;--i:${i}" data-rise><b>${String(i + 1).padStart(2, "0")}</b>${esc(t)}</li>`).join("")}</ol></div>
<div class="hk-ct-clock" data-rise style="--i:2" data-clock='${esc(JSON.stringify(ct.status))}'>${HANDLES}<span class="hk-mono">${esc(ct.clockLabel)}</span><span class="hk-ct-time" data-time>--:--</span><span class="hk-ct-status" data-status></span></div>
</div></section>`;
write("contact.html", page(shell("contact.html"), { slot: ".framer-1smnmk7", place: "before", block: contactBlock }));

// ---------------------------------------------------------------- home: about me
// Each [phrase] in the intro is a button that shows the card in the same position.
// The template's own intro stays in the page and shows if this script never runs.
const ab = config.about;
const ABOUT_ART = {
  eye: `<div class="hka-pic hka-pink"><svg viewBox="0 0 200 120" aria-hidden="true"><path d="M4 60C40 8 160 8 196 60C160 112 40 112 4 60Z" fill="#fff"/><circle cx="100" cy="60" r="33" fill="#111212"/><circle cx="112" cy="48" r="8" fill="#fff"/></svg></div>`,
  bionic: `<div class="hka-pic hka-teal"><p><b>Bo</b>ld <b>wo</b>rd <b>sta</b>rts <b>gi</b>ve <b>yo</b>ur <b>ey</b>es <b>a pl</b>ace <b>to la</b>nd.</p></div>`,
};
const aboutCard = (c, i) => {
  const top = c.phones
    ? `<div class="hka-phones">${c.phones.map((p) => `<figure><img src="${esc(p.image)}" alt="${esc(p.alt)}" width="402" height="874" loading="lazy"><figcaption class="hk-hand">${esc(p.caption)}</figcaption></figure>`).join("")}</div>`
    : `<div class="hka-polaroid">${c.art ? ABOUT_ART[c.art] : `<div class="hka-pic"><img src="${esc(c.image)}" alt="${esc(c.alt)}" loading="lazy"${c.face ? ` style="object-position:${esc(c.face)}"` : ""}></div>`}<p class="hk-hand">${esc(c.caption)}</p></div>`;
  return `<div class="hka-card${i ? "" : " on"}" data-card>${top}<p class="hka-note">${esc(c.text)}</p></div>`;
};
const phraseCount = (ab.intro.match(/\[[^\]]+\]/g) || []).length;
if (phraseCount !== ab.cards.length) throw new Error(`site.json about: ${phraseCount} [phrases] but ${ab.cards.length} cards`);
let phraseNo = 0;
const aboutIntro = esc(ab.intro).replace(/\[([^\]]+)\]/g, (_, text) => {
  const i = phraseNo++;
  return `<button type="button" data-look-at="${i}" aria-pressed="${i === 0}">${text}</button>`;
});
const aboutBlock = `<link rel="stylesheet" href="/hk-about.css?v=${version}"><script src="/hk-about.js?v=${version}" defer></script><noscript><style>#hk-content{display:none!important}</style></noscript>
<section class="hk hk-about" aria-label="About me" data-about>
<div class="hka-top"><h2 class="hk-hand">${esc(ab.title)}</h2><p>${esc(ab.note)}</p></div>
<div class="hka-say" data-say><p>${aboutIntro}</p></div>
<div class="hka-cards" data-cards>${ab.cards.map(aboutCard).join("")}</div>
<ul class="hka-skills">${ab.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
</section>`;
write("index.html", page(shell("index.html"), { slot: "#about", block: aboutBlock, hide: "#about:has(>#hk-content.on)>.framer-1hfxr5x{display:none!important}" }));

// ---------------------------------------------------------------- playground
const pg = config.playground;
const gal = { path: "/media/playground/", ...pg.gallery };
// The photo wall. hk-look.js builds it from the JSON; without JS the photos show as a plain list.
const lookBlock = `<link rel="stylesheet" href="/hk-look.css?v=${version}"><script src="/hk-look.js?v=${version}" defer></script>
<section class="hk hk-look" aria-label="Photo gallery" data-look><script type="application/json">${JSON.stringify(gal).replace(/</g, "\\u003c")}</script>
<noscript><style>.hkl-wall,.hkl-hud{display:none!important}.hk-look{height:auto!important}</style><h1>${gal.heading.map(esc).join(" ")}</h1>${gal.photos.map((p) => `<figure><img src="${gal.path}${p.id}.jpg" alt="" loading="lazy" style="max-width:100%"><figcaption>${esc(p.cap)}</figcaption></figure>`).join("")}</noscript>
<div class="hkl-wall"><div class="hkl-layer hkl-lo" aria-hidden="true"></div><div class="hkl-layer hkl-mid" aria-hidden="true"></div><div class="hkl-layer hkl-hi" aria-hidden="true"></div><div class="hkl-layer hkl-hit"></div>
<svg class="hkl-scan" aria-hidden="true"></svg><div class="hkl-eye" aria-hidden="true"></div><div class="hkl-cap hkl-note" aria-hidden="true"></div></div>
<div class="hkl-hud"><p class="hkl-how"></p><p class="hkl-seen" role="status"></p><div class="hkl-row"><a class="hkl-act hkl-jump" href="#mind-games" data-jump>${esc(pg.jump)} ↓</a><button class="hkl-act hkl-lights" type="button" aria-pressed="false">Lights on</button><button class="hkl-act hkl-dark hkl-path" type="button" disabled>Show where I looked</button></div></div>
<dialog class="hkl-box"><img alt=""><div><p class="hkl-bcap"></p><a class="hkl-more" hidden></a><button class="hkl-act hkl-dark" type="button">Close</button></div></dialog></section>`;
// The snow leopard. Each eye is an iris, a pupil that moves, and glints that move less. The closed lids lie on top.
const leoEye = (cx, cy, i) => `<clipPath id="leo-c${i}"><ellipse cx="${cx}" cy="${cy}" rx="38.6" ry="40.8"/></clipPath>
<g clip-path="url(#leo-c${i})"><ellipse cx="${cx}" cy="${cy}" rx="39.5" ry="41.7" fill="url(#leo-iris)"/><g class="hkl-pupil"><circle cx="${cx}" cy="${cy}" r="31" fill="url(#leo-pupil)"/></g><g class="hkl-glint" fill="#fff"><circle cx="${cx + 13}" cy="${cy - 17}" r="8.6"/><circle cx="${cx + 21}" cy="${cy - 3}" r="4.3"/><circle cx="${cx - 17}" cy="${cy + 18}" r="3.8" opacity=".9"/></g></g><ellipse cx="${cx}" cy="${cy}" rx="38.6" ry="40.8" fill="none" stroke="#46525d" stroke-opacity=".55" stroke-width="2"/>`;
const leoBlock = `<div class="hkl-leo" aria-hidden="true" data-leo><div class="hkl-leo-tail"><img src="/media/playground/leopard-tail.webp" alt="" draggable="false"></div><img src="/media/playground/leopard.webp" alt="" draggable="false">
<svg viewBox="0 0 583 589"><defs><linearGradient id="leo-iris" x1="0" y1="0" x2=".25" y2="1"><stop stop-color="#7d95a5"/><stop offset=".5" stop-color="#b9d3df"/><stop offset="1" stop-color="#a5c1cf"/></linearGradient><linearGradient id="leo-pupil" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#383236"/><stop offset=".62" stop-color="#40383d"/><stop offset="1" stop-color="#6b6369"/></linearGradient></defs>${[[173, 259.6], [407.3, 259.6]].map(([x, y], i) => leoEye(x, y, i)).join("")}<g class="hkl-shut"><image href="/media/playground/leopard-lids.webp" width="583" height="589"/>${[173, 407.3].map((x) => `<path d="M${x - 27} 268.6q27 -27 54 0" fill="none" stroke="#6d3047" stroke-width="7" stroke-linecap="round"/>`).join("")}</g></svg></div>`;
const playBlock = `${lookBlock}
<section class="hk hk-play" id="mind-games">
<header data-rise><span class="hk-hand">${esc(pg.kicker)}</span><h2>${pg.heading.map(esc).join("<br>")}</h2><p>${esc(pg.intro)}</p></header>
<div class="hk-games">${pg.games.map((g, i) => `<article class="hk-game c-${g.color}" data-game="${g.id}" data-rise style="--i:${i}">${HANDLES}
<h3><span class="hk-mono">${String(i + 1).padStart(2, "0")}</span>${esc(g.name)}</h3><p class="hk-game-rule">${esc(g.rule)}</p>
<div class="hk-game-stage" data-stage aria-live="polite"><button type="button" class="hk-game-go" data-go>Play</button></div>
<p class="hk-game-lesson" data-lesson hidden>${g.brain ? `<span class="hk-game-brain">${esc(g.brain)}</span>` : ""}${esc(g.lesson)}</p></article>`).join("")}${leoBlock}</div></section>`;
write("play-ground.html", page(shell("play-ground.html"), { slot: ".framer-1smnmk7", place: "before", block: playBlock, hide: ".framer-42pi2o-container{display:none!important}" }));

// Render real document links both in the initial HTML and in the two
// mirrored React bundles that rebuild cards when the viewport changes.
const routes = {
  "meridian-health": "briefly", "north-light": "bionic-redr",
  stylebook: "recursion", homestead: "onhand",
};
const mirror = path.join(SITE, "_ext/framerusercontent.com/sites/5m1IdKzbH9qlRGKoqc19kU");
for (const name of fs.readdirSync(mirror)) {
  if (!name.endsWith(".mjs")) continue;
  const file = path.join(mirror, name);
  if (name.startsWith("jFDzg-Fq9D8SbFZq_")) {
    // Framer can mount a preloaded route without a slug. Never redirect on render.
    fs.writeFileSync(file, "export const queryParamNames = [];\nexport default function LegacyStudy() { return null; }\n");
    continue;
  }
  const source = read(file);
  const updated = source.replace(/href:\{pathVariables:\{KVCXsWDZS:(\w+)\},webPageId:`ooP4yMWDH`\}/g,
    (_, slug) => `href:location.origin+"/case-study/"+(${JSON.stringify(routes)}[${slug}]||${slug})`);
  if (source !== updated) fs.writeFileSync(file, updated);
}
const caseLinks = read("public/case-links.js").replace("__CASE_ROUTES__", JSON.stringify(routes));
const linkVersion = crypto.createHash("sha1").update(caseLinks).digest("hex").slice(0, 8);
write("case-links.js", caseLinks);
const caseGuard = `<!--hk:links--><script src="/case-links.js?v=${linkVersion}"></script><!--/hk:links-->`;

// Apply the same browser theme to standalone pages and generated entries.
for (const dir of [SITE, path.join(SITE, "blog"), path.join(SITE, "case-study")]) {
  for (const file of fs.readdirSync(dir).filter(name => name.endsWith(".html"))) {
    const dest = path.join(dir, file);
    const html = read(dest);
    let light = html
        .replace(/^[ \t]*<link [^>]*rel="icon" media="\(prefers-color-scheme: dark\)">\n/gm, "")
        .replace(' media="(prefers-color-scheme: light)"', "");
    if (!light.includes('name="color-scheme"')) {
      light = light.replace("<head>", '<head>\n<meta name="color-scheme" content="only light"><style>:root{color-scheme:only light}</style>');
    }
    if (light.includes("data-framer-bundle=")) {
      for (const [legacy, slug] of Object.entries(routes)) {
        light = light.replaceAll(`href="./case-study/${legacy}"`, `href="/case-study/${slug}"`)
          .replaceAll(`"${legacy}":`, `"${slug}":`);
      }
      light = light.replace(/<!--hk:links-->[\s\S]*?<!--\/hk:links-->/g, "")
        .replace("</head>", caseGuard + "</head>")
        // Let the gallery and section links handle their own clicks.
        .replace('if(!a)return;const u=new URL(a.getAttribute("href")',
          'if(!a||a.closest(".hk-shots,[data-cnav]"))return;const u=new URL(a.getAttribute("href")');
    }
    if (light !== html) fs.writeFileSync(dest, light);
  }
}

console.log(`journal: ${posts.length} post(s)${DRAFTS ? " (drafts included)" : ""}; case studies: ${cases.length}; services: client form (${cli.survey.questions.length} questions), admissions survey (${adm.survey.questions.length})`);
