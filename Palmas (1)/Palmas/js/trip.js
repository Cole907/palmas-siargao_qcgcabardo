// The My trip planner

function setTrip(ids) {
  const prev = state.trip.slice();
  state.trip = ids;
  store.set("sfg.trip", ids);
  state.armed.trip = false;
  prev.concat(ids).forEach(refreshMarker);
  drawTripLine();
  renderTrip();
  renderList();
  updateCounts();
  if (state.activeId) { renderDetail(getSite(state.activeId)); }
}

function addToTrip(id) {
  if (state.trip.indexOf(id) !== -1) { return; }
  setTrip(state.trip.concat(id));
  showToast(getSite(id).name + " added to your trip as stop " + state.trip.length + ".");
}

function removeFromTrip(id) {
  setTrip(state.trip.filter(function (x) { return x !== id; }));
  showToast(getSite(id).name + " removed from your trip.");
}

function moveInTrip(id, dir) {
  const i = state.trip.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= state.trip.length) { return; }
  const next = state.trip.slice();
  next[i] = next[j]; next[j] = id;
  setTrip(next);
  const btn = $('.trip-stop[data-id="' + id + '"] [data-move="' + dir + '"]');
  if (btn && !btn.disabled) { btn.focus(); }
}

function tripStats() {
  let km = 0;
  const legs = [];
  for (let i = 1; i < state.trip.length; i++) {
    const d = distanceKm(getSite(state.trip[i - 1]), getSite(state.trip[i]));
    legs.push(d); km += d;
  }
  return { km: km, legs: legs, minutes: roughMinutes(km) };
}

function tripGmapsUrl() {
  if (state.trip.length < 2) { return ""; }
  const names = state.trip.map(function (id) { return getSite(id).query; });
  const mid = names.slice(1, -1).map(encodeURIComponent).join("%7C");
  return "https://www.google.com/maps/dir/?api=1&origin=" + encodeURIComponent(names[0]) +
    "&destination=" + encodeURIComponent(names[names.length - 1]) + "&travelmode=driving" + (mid ? "&waypoints=" + mid : "");
}

function renderTrip() {
  const has = state.trip.length > 0;
  $("#tripEmpty").hidden = has;
  $("#tripFilled").hidden = !has;
  if (!has) { return; }

  const stats = tripStats();
  $("#tripList").innerHTML = state.trip.map(function (id, i) {
    const s = getSite(id);
    const leg = i === 0 ? "Start here" : formatKm(stats.legs[i - 1]) + " from the previous stop";
    return '<li class="trip-stop" data-id="' + id + '"><span class="trip-n">' + (i + 1) + "</span>" +
      '<div class="trip-main"><button type="button" class="trip-name" data-open="' + id + '">' + s.name + '</button><span class="trip-leg">' + leg + "</span></div>" +
      '<div class="trip-btns"><button type="button" class="btn-quiet btn-sm" data-remove="' + id + '" aria-label="Remove ' + s.name + ' from trip">Remove</button></div></li>';
  }).join("");

  $("#tripStops").textContent = state.trip.length;
  $("#tripDist").textContent = state.trip.length > 1 ? formatKm(stats.km) : "Add a stop";
  $("#tripTime").textContent = state.trip.length > 1 ? formatMinutes(stats.minutes) : "Add a stop";

  const link = $("#tripGmaps");
  const url = tripGmapsUrl();
  if (url) { link.href = url; link.removeAttribute("aria-disabled"); link.hidden = false; }
  else { link.hidden = true; }
  $("#tripClear").textContent = "Clear trip";
}

function renderTemplates() {
  $("#templates").innerHTML = TEMPLATES.map(function (t, i) {
    return '<button type="button" class="template" data-template="' + i + '">' +
      "<span><strong>" + t.name + "</strong><small>" + t.note + "</small></span></button>";
  }).join("");
}

function applyTemplate(i) {
  const t = TEMPLATES[i];
  setTrip(t.ids.slice());
  if (map) {
    const bounds = L.latLngBounds(t.ids.map(function (id) { const s = getSite(id); return [s.lat, s.lng]; }));
    map.flyToBounds(bounds, { padding: [70, 70], maxZoom: 12, duration: reduceMotion ? 0 : 0.9 });
  }
  showToast(t.name + " added to My trip.");
}

function armOrRun(kind, run, buttonSel, idleText) {
  const btn = $(buttonSel);
  if (!state.armed[kind]) {
    state.armed[kind] = true;
    btn.textContent = "Tap again to confirm";
    setTimeout(function () { state.armed[kind] = false; btn.textContent = idleText; }, 3500);
    return;
  }
  state.armed[kind] = false;
  btn.textContent = idleText;
  run();
}

function updateCounts() {
  ["#tripCount", "#tripCount2"].forEach(function (s) { $(s).textContent = state.trip.length; });
}
