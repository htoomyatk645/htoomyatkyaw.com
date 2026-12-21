// These are standalone HTML pages. Let the browser handle the link, including
// long press, new tabs, keyboard activation and Back, without a second SPA tap.
(() => {
  const routes = {"meridian-health":"briefly","north-light":"bionic-redr","stylebook":"recursion","homestead":"rekursio"};
  const studies = new Set(Object.values(routes));

  function nativeLink(event) {
    const link = event.target.closest?.("a[href]");
    if (!link || link.origin !== location.origin) return;
    const match = link.pathname.match(/^\/case-study\/([^/]+)\/?$/);
    if (!match || link.pathname === location.pathname) return;
    const slug = match[1];
    // Older cached card bundles may still set the original CMS href.
    if (Object.hasOwn(routes, slug)) link.pathname = "/case-study/" + routes[slug];
    else if (!studies.has(slug)) return;
    event.stopImmediatePropagation();
  }

  for (const type of ["pointerdown", "pointerup", "touchstart", "touchend", "click"]) {
    window.addEventListener(type, nativeLink, { capture: true, passive: true });
  }
})();
