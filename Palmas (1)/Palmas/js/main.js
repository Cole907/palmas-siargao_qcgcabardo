// Events and starting the page

function bindEvents() {

  bindFeature();
  $$("[data-mood]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      setCategory(a.dataset.mood);
      goTo("explore");
    });
  });

  $("#navTrip").addEventListener("click", function () { openTab("trip"); });
  $("#helpBtn").addEventListener("click", startTour);
  window.addEventListener("hashchange", route);

  $$(".tabs [role=tab]").forEach(function (tab) {
    tab.addEventListener("click", function () { setTab(tab.dataset.tab); });
    tab.addEventListener("keydown", function (e) {
      const order = ["places", "trip"];
      let i = order.indexOf(tab.dataset.tab);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { i = (i + 1) % 2; }
      else { return; }
      e.preventDefault();
      setTab(order[i]);
      $("#tab" + order[i].charAt(0).toUpperCase() + order[i].slice(1)).focus();
    });
  });

  $("#searchInput").addEventListener("input", function (e) { state.search = e.target.value; applyFilters(true); });
  $("#clearSearch").addEventListener("click", function () {
    state.search = ""; $("#searchInput").value = ""; applyFilters(true); $("#searchInput").focus();
  });
  $("#typeSelect").addEventListener("change", function (e) { setCategory(e.target.value); });

  const list = $("#siteList");
  list.addEventListener("click", function (e) {
    if (e.target.closest("#showAll")) { state.search = ""; $("#searchInput").value = ""; setCategory("All"); return; }
    const row = e.target.closest(".site-row");
    if (row) { selectSite(row.dataset.id, { fly: true }); }
  });
  list.addEventListener("mouseover", function (e) { const r = e.target.closest(".site-row"); if (r) { highlightPin(r.dataset.id, true); } });
  list.addEventListener("mouseout", function (e) { const r = e.target.closest(".site-row"); if (r) { highlightPin(r.dataset.id, false); } });
  list.addEventListener("focusin", function (e) { const r = e.target.closest(".site-row"); if (r) { highlightPin(r.dataset.id, true); } });
  list.addEventListener("focusout", function (e) { const r = e.target.closest(".site-row"); if (r) { highlightPin(r.dataset.id, false); } });

  $("#placeDetail").addEventListener("click", function (e) {
    if (e.target.closest("#detailBack")) { closeDetail(); return; }
    const thumb = e.target.closest(".gallery-thumb");
    if (thumb) { setGallery(Number(thumb.dataset.gal)); return; }
    if (e.target.closest("#galleryOpen")) { openLightbox(); return; }
    if (e.target.closest("#tripBtn")) {
      if (state.trip.indexOf(state.activeId) === -1) { addToTrip(state.activeId); } else { removeFromTrip(state.activeId); }
      const b = $("#tripBtn"); if (b) { b.focus({ preventScroll: true }); }
    }
  });

  $("#templates").addEventListener("click", function (e) {
    const b = e.target.closest("[data-template]");
    if (b) { applyTemplate(Number(b.dataset.template)); }
  });
  $("#tripList").addEventListener("click", function (e) {
    const open = e.target.closest("[data-open]");
    const rem = e.target.closest("[data-remove]");
    if (open) { selectSite(open.dataset.open, { fly: true }); }
    else if (rem) { removeFromTrip(rem.dataset.remove); }
  });
  $("#tripClear").addEventListener("click", function () {
    armOrRun("trip", function () { setTrip([]); showToast("Trip cleared."); }, "#tripClear", "Clear trip");
  });

  $("#resetBtn").addEventListener("click", function () { resetView(); showToast("Showing all visible places."); });
  $("#locateBtn").addEventListener("click", locateOnMap);
  $("#placeDetail").addEventListener("change", function (e) {
    if (e.target.id === "originSelect") { chooseOrigin(e.target.value); }
    else if (e.target.id === "modeSelect") { setMode(e.target.value); }
  });
  $("#placeDetail").addEventListener("click", function (e) {
    const g = e.target.closest("[data-open-acc]");
    if (g) {
      const d = $('.acc[data-acc="' + g.dataset.openAcc + '"]');
      if (d) { d.open = true; state.acc[g.dataset.openAcc] = true; d.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" }); }
    }
  });

  $("#placeDetail").addEventListener("toggle", function (e) {
    const d = e.target;
    if (d && d.classList && d.classList.contains("acc")) { state.acc[d.dataset.acc] = d.open; }
  }, true);
  $("#baseStreet").addEventListener("click", function () { setBasemap("street"); });
  $("#baseTopo").addEventListener("click", function () { setBasemap("topo"); });
  $("#baseSat").addEventListener("click", function () { setBasemap("sat"); });

  $("#tourNext").addEventListener("click", function () { tourStep(1); });
  $("#tourBack").addEventListener("click", function () { tourStep(-1); });
  $("#tourSkip").addEventListener("click", endTour);
  window.addEventListener("resize", positionTour);

  $("#lightboxClose").addEventListener("click", closeLightbox);
  $("#lightboxPrev").addEventListener("click", function () { showLightbox(gallery.index - 1); });
  $("#lightboxNext").addEventListener("click", function () { showLightbox(gallery.index + 1); });
  $("#lightbox").addEventListener("click", function (e) {
    if (e.target.id === "lightbox" || e.target.classList.contains("lightbox-stage")) { closeLightbox(); }
  });

  document.addEventListener("keydown", function (e) {
    if (!$("#lightbox").hidden) {
      if (e.key === "Escape") { closeLightbox(); }
      else if (e.key === "ArrowLeft") { showLightbox(gallery.index - 1); }
      else if (e.key === "ArrowRight") { showLightbox(gallery.index + 1); }
      else if (e.key === "Tab") {
        const btns = $$("#lightbox button").filter(function (b) { return !b.hidden; });
        const first = btns[0], last = btns[btns.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (!$("#tour").hidden) {
      if (e.key === "Escape") { endTour(); }
      else if (e.key === "Tab") { trapTourFocus(e); }
      return;
    }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (state.view !== "explore") { return; }
    if (e.key === "/" && !typing) { e.preventDefault(); setTab("places"); if (state.activeId) { closeDetail(); } $("#searchInput").focus(); }
    else if (e.key === "Escape") { if (typing) { document.activeElement.blur(); } if (state.picking) { stopPicking(); updateRoute(false); return; } resetView(); }
  });
}

function init() {
  fillLandingCounts();
  renderTypeSelect();
  renderList();
  renderTemplates();
  buildFeature();
  renderTrip();
  updateCounts();
  initWaves();
  bindEvents();
  route();
}

if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", init); }
else { init(); }
