(function () {
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // Keep the names visible even on touch screens and without motion.
  var TOOLKIT = [
    ["Design & media", "#a4e5f8", [
      ["figma", "Figma"], ["mobbin", "Mobbin"], ["paper-design", "Paper Design"],
      ["adobe-creative-cloud", "Adobe Creative Cloud"], ["photoshop", "Photoshop"], ["davinci-resolve", "DaVinci Resolve"]
    ]],
    ["Research & data", "#f8df9e", [
      ["psychopy", "PsychoPy"], ["r", "R"], ["rstudio", "RStudio"],
      ["python", "Python"], ["matlab", "MATLAB"]
    ]],
    ["Code & AI", "#f9bbcd", [
      ["vs-code", "VS Code"], ["claude-code", "Claude Code"], ["codex", "Codex"],
      ["conductor", "Conductor"], ["huggingface", "Hugging Face"]
    ]],
    ["Prototyping", "#a3e5cc", [
      ["arduino", "Arduino IDE 2"], ["cplusplus", "C++"], ["thonny", "Thonny"],
      ["onshape", "Onshape"], ["autodesk", "Autodesk"]
    ]]
  ];

  // App icons from Devicon (Photoshop), Lobe Icons (Claude Code) and
  // arduino/arduino-ide electron-app/resources/icons (Arduino IDE 2).
  function icon(id) {
    var img = el("img");
    var svg = id === "photoshop" || id === "claude-code";
    img.src = "/media/toolkit/" + id + (svg ? ".svg" : ".png");
    img.alt = "";
    img.loading = "lazy";
    return img;
  }

  function buildToolkit() {
    var section = el("section");
    section.id = "toolkit";
    section.setAttribute("aria-labelledby", "toolkit-title");
    var title = el("h2", null, "Tools I use");
    title.id = "toolkit-title";
    section.appendChild(title);
    var board = el("div", "kit-board");
    section.appendChild(board);
    TOOLKIT.forEach(function (group, index) {
      var row = el("div", "kit-row");
      row.style.setProperty("--paper", group[1]);
      row.appendChild(el("h3", null, group[0]));
      var list = el("ul");
      list.style.setProperty("--columns", group[2].length);
      group[2].forEach(function (tool, column) {
        var item = el("li");
        item.style.setProperty("--delay", (index * 80 + column * 45) + "ms");
        var key = el("span");
        key.appendChild(icon(tool[0]));
        item.appendChild(key);
        item.appendChild(document.createTextNode(tool[1]));
        list.appendChild(item);
      });
      row.appendChild(list);
      board.appendChild(row);
    });
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        board.classList.add("arrived");
        observer.disconnect();
      });
      observer.observe(board);
    }
    return section;
  }

  function buildStrip() {
    var section = el("section");
    section.id = "tool-strip";
    section.setAttribute("aria-labelledby", "strip-title");
    var header = el("div", "strip-header");
    var title = el("h2", null, "Tools I use");
    title.id = "strip-title";
    var link = el("a", null, "View full toolkit");
    link.href = "/about#toolkit";
    var toggle = el("button");
    toggle.type = "button";
    header.append(title, toggle, link);
    var rail = el("div", "strip-rail");
    rail.tabIndex = 0;
    rail.setAttribute("role", "region");
    rail.setAttribute("aria-label", "Scroll through tools");
    var list = el("ul");
    TOOLKIT.forEach(function (group) {
      group[2].forEach(function (tool) {
        var item = el("li");
        item.style.setProperty("--paper", group[1]);
        item.append(icon(tool[0]), tool[1]);
        list.appendChild(item);
      });
    });
    var copy = list.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    rail.append(list, copy);
    section.append(header, rail);

    // Keep native touch, trackpad and keyboard scrolling. Only advance while visible.
    var motion = matchMedia("(prefers-reduced-motion: reduce)");
    var paused = motion.matches;
    var visible = false, hovering = false, frame, last, fraction = 0;
    function advance(now) {
      if (last) {
        fraction += Math.min(now - last, 64) * .042;
        var step = Math.floor(fraction);
        fraction -= step;
        if (step) rail.scrollLeft = (rail.scrollLeft + step) % list.offsetWidth;
      }
      last = now;
      frame = requestAnimationFrame(advance);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      toggle.classList.toggle("paused", paused);
      toggle.setAttribute("aria-label", paused ? "Play scrolling" : "Pause scrolling");
      if (visible && !paused && !hovering) frame = requestAnimationFrame(advance);
    }
    function pause() { paused = true; sync(); }
    toggle.onclick = function () { paused = !paused; sync(); };
    rail.onmouseenter = function () { hovering = true; sync(); };
    rail.onmouseleave = function () { hovering = false; sync(); };
    rail.onfocus = rail.onpointerdown = pause;
    rail.addEventListener("wheel", function (e) { if (e.deltaX) pause(); }, { passive: true });
    motion.addEventListener("change", function () { if (motion.matches) pause(); });
    new IntersectionObserver(function (entries, observer) {
      visible = entries[0].isIntersecting;
      if (!section.isConnected) observer.disconnect();
      sync();
    }).observe(section);
    sync();
    return section;
  }

  // Mount after hydration and restore if the page renderer replaces its tree.
  function mount() {
    var bio = document.getElementById("mainbio");
    if (bio && !document.getElementById("toolkit")) {
      var kit = buildToolkit();
      bio.after(kit);
      if (location.hash === "#toolkit") kit.scrollIntoView({behavior: "instant"});
    }
    var project = document.getElementById("pj4");
    var projects = project && project.closest("section");
    if (projects && !document.getElementById("tool-strip")) projects.after(buildStrip());
  }
  window.addEventListener("load", function () {
    mount();
    new MutationObserver(mount).observe(document.body, {childList:true, subtree:true});
  });
})();
