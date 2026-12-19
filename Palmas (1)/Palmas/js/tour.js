// The How to use tour

function startTour() {
  if (state.view !== "explore") { state.pendingTour = true; goTo("explore"); return; }
  state.tourOpener = document.activeElement;
  state.tourIndex = 0;
  $("#tour").hidden = false;
  renderTourStep();
}

function renderTourStep() {
  const i = state.tourIndex;
  const step = TOUR_STEPS[i];
  if (i === 1 || i === 2) { if (state.activeId) { closeDetail(); } setTab("places"); }
  $("#tourStep").textContent = "Step " + (i + 1) + " of " + TOUR_STEPS.length;
  $("#tourTitle").textContent = step.title;
  $("#tourText").textContent = step.text;
  $("#tourBack").disabled = i === 0;
  $("#tourNext").textContent = i === TOUR_STEPS.length - 1 ? "Done" : "Next";

  const target = $(step.target);
  if (target) {
    const r = target.getBoundingClientRect();
    const hidden = r.top < 0 || r.bottom > window.innerHeight;
    if (hidden && step.target !== "#mapWrap") { target.scrollIntoView({ block: "center", inline: "nearest" }); }
  }
  requestAnimationFrame(positionTour);
  $("#tourNext").focus({ preventScroll: true });
}

function positionTour() {
  if ($("#tour").hidden) { return; }
  const step = TOUR_STEPS[state.tourIndex];
  const target = $(step.target);
  const spot = $("#tourSpot");
  const card = $("#tourCard");
  if (!target) { return; }

  const r = target.getBoundingClientRect();
  const pad = 6;
  spot.style.top = (r.top - pad) + "px";
  spot.style.left = (r.left - pad) + "px";
  spot.style.width = (r.width + pad * 2) + "px";
  spot.style.height = (r.height + pad * 2) + "px";

  const vw = window.innerWidth, vh = window.innerHeight;
  const cw = card.offsetWidth, ch = card.offsetHeight, gap = 14;
  let top;
  let left = Math.min(Math.max(12, r.left), vw - cw - 12);
  if (r.bottom + gap + ch + 12 <= vh) { top = r.bottom + gap + pad; }
  else if (r.top - gap - ch - 12 >= 0) { top = r.top - gap - ch - pad; }
  else { top = Math.max(12, vh - ch - 16); left = Math.min(Math.max(12, r.left + 16), vw - cw - 12); }
  card.style.top = top + "px";
  card.style.left = left + "px";
}

function endTour() {
  $("#tour").hidden = true;
  state.tourSeen = true;
  store.set("sfg.tourSeen", true);
  if (state.tourOpener && state.tourOpener.focus) { try { state.tourOpener.focus({ preventScroll: true }); } catch (e) {  } }
}

function tourStep(delta) {
  const next = state.tourIndex + delta;
  if (next < 0) { return; }
  if (next >= TOUR_STEPS.length) { endTour(); showToast("That is the tour. Use How to use any time to see it again."); return; }
  state.tourIndex = next;
  renderTourStep();
}

function trapTourFocus(e) {
  const items = $$("#tourCard button:not(:disabled)");
  if (!items.length) { return; }
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}
