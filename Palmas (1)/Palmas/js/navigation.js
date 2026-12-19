// Switching between pages and sidebar tabs

function goTo(view) {
  try {
    if (location.hash === "#" + view) { route(); } else { location.hash = view; }
  } catch (e) { showView(view); }
}

function route() {
  const hash = (location.hash || "#home").replace("#", "");
  const view = hash === "explore" ? "explore" : (hash === "about" ? "about" : "home");
  showView(view);
  if (view === "home" && ["tips", "moods"].indexOf(hash) !== -1) {
    const el = document.getElementById(hash);
    if (el) { el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }
  }
}

function showView(view) {
  const changed = state.view !== view;
  state.view = view;
  $("#view-home").hidden = view !== "home";
  $("#view-explore").hidden = view !== "explore";
  $("#view-about").hidden = view !== "about";

  $$("[data-nav]").forEach(function (a) {
    const on = a.dataset.nav === view;
    a.classList.toggle("is-active", on && a.classList.contains("nav-link"));
    if (on && a.classList.contains("nav-link")) { a.setAttribute("aria-current", "page"); }
    else { a.removeAttribute("aria-current"); }
  });

  const collapse = $("#navMenu");
  if (collapse && collapse.classList.contains("show") && window.bootstrap) {
    bootstrap.Collapse.getOrCreateInstance(collapse, { toggle: false }).hide();
  }

  if (view === "explore") {
    const hasMap = ensureMap();
    requestAnimationFrame(function () {
      if (hasMap) {
        map.invalidateSize();
        if (!mapFitted) { fitToVisible(false); mapFitted = true; }
      }
      afterExploreShown();
    });
  } else if (changed) {
    window.scrollTo(0, 0);
  }
  setWaves(view === "home");
}

function afterExploreShown() {
  if (state.pendingTab) { setTab(state.pendingTab); state.pendingTab = null; }
  if (state.pendingSelect) { selectSite(state.pendingSelect, { fly: true }); state.pendingSelect = null; }
  if (state.pendingTour) { state.pendingTour = false; startTour(); }
  else if (!state.tourSeen && !state.tourAutoShown) {
    state.tourAutoShown = true;
    setTimeout(function () { if (state.view === "explore") { startTour(); } }, 700);
  }
}

function setTab(name) {
  state.tab = name;
  ["places", "trip"].forEach(function (t) {
    const tab = $("#tab" + t.charAt(0).toUpperCase() + t.slice(1));
    const panel = $("#panel" + t.charAt(0).toUpperCase() + t.slice(1));
    const on = t === name;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    panel.hidden = !on;
  });
}

function openTab(name) {
  if (state.view !== "explore") { state.pendingTab = name; goTo("explore"); }
  else { setTab(name); }
}
