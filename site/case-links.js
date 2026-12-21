// Framer can handle a tap before the document click handler and render the
// mirrored CMS detail page. Always load the standalone portfolio document.
(() => {
  const routes = {
    "meridian-health": "briefly",
    "north-light": "bionic-redr",
    stylebook: "recursion",
    homestead: "rekursio",
  };
  function destination(url) {
    if (url.origin !== location.origin) return;
    const match = url.pathname.match(/^\/case-study\/([^/]+)\/?$/);
    if (!match) return;
    const slug = match[1];
    if (Object.hasOwn(routes, slug)) url.pathname = "/case-study/" + routes[slug];
    else if (!Object.values(routes).includes(slug)) return;
    return url.href;
  }

  window.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("download")) return;
    const to = destination(new URL(link.href, location.href));
    if (!to || new URL(to).pathname === location.pathname) return;
    event.stopImmediatePropagation();

    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === "_blank") return;
    event.preventDefault();
    location.assign(to);
  }, true);

  // The legacy route module calls this only when mounted, never on prefetch.
  window.openPortfolioStudy = slug => {
    const url = new URL(location.href);
    const current = destination(url);
    if (current) location.replace(current);
    else if (Object.hasOwn(routes, slug)) location.assign("/case-study/" + routes[slug]);
    else location.replace("/case-study");
  };
})();
