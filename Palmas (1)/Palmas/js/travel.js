// Your location and how to get to a place

function originPoint() {
  if (state.origin === "me") {
    return state.me ? { lat: state.me.lat, lng: state.me.lng, acc: state.me.acc, name: "You are here" } : null;
  }
  if (state.origin === "pin") { return state.pin ? { lat: state.pin.lat, lng: state.pin.lng, name: "Your starting spot" } : null; }
  const p = START_POINTS[state.origin];
  return p ? { lat: p.lat, lng: p.lng, name: p.name } : null;
}

function locateMe(done) {
  state.locating = true;

  function found(p) {
    state.locating = false;
    state.me = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy };
    done(state.me);
  }

  function failed(message) {
    state.locating = false;
    done(null, message);
  }

  if (!navigator.geolocation || window.isSecureContext === false) {
    failed("Your browser cannot share your location on this page.");
    return;
  }
  navigator.geolocation.getCurrentPosition(found, function (err) {
    if (err.code === 1) {
      failed("Location is blocked for this page. Allow it in your browser settings.");
      return;
    }
    navigator.geolocation.getCurrentPosition(found, function () {
      failed("We could not find your location.");
    }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
}

function startPicking() {
  if (!map) { return; }
  state.picking = true;
  map.getContainer().classList.add("is-picking");
}
function stopPicking() {
  state.picking = false;
  if (map) { map.getContainer().classList.remove("is-picking"); }
}
function onMapPick(e) {
  if (!state.picking) { return; }
  stopPicking();
  state.pin = { lat: e.latlng.lat, lng: e.latlng.lng };
  state.origin = "pin"; state.originNote = "";
  const site = state.activeId ? getSite(state.activeId) : null;
  updateRoute(!!site);
  if (!site) { drawOrigin(null, false); }
  showToast("Starting spot set. Open a place to see how to get there.");
}

function clearOrigin() {
  originLayers.forEach(function (l) { if (map) { map.removeLayer(l); } });
  originLayers = [];
}

function drawOrigin(site, fit) {
  if (!map) { return; }
  clearOrigin();
  const o = originPoint();
  if (!o || (!site && state.origin !== "me" && state.origin !== "pin")) { return; }
  if (o.acc && o.acc < 3000) {
    originLayers.push(L.circle([o.lat, o.lng], { radius: o.acc, color: "#1a73e8", weight: 1, fillOpacity: 0.12, interactive: false }).addTo(map));
  }
  originLayers.push(L.circleMarker([o.lat, o.lng], { radius: 9, color: "#fff", weight: 3, fillColor: "#1a73e8", fillOpacity: 1 })
    .bindTooltip(o.name, { permanent: true, direction: "top", offset: [0, -8], className: "origin-tip" }).addTo(map));
  if (site) {
    originLayers.push(L.polyline([[o.lat, o.lng], [site.lat, site.lng]], { color: "#1a73e8", weight: 3, dashArray: "6 8", opacity: 0.9, interactive: false }).addTo(map));
    if (fit) {
      const b = L.latLngBounds([[o.lat, o.lng], [site.lat, site.lng]]);
      if (reduceMotion) { map.fitBounds(b, { padding: [80, 80], maxZoom: 13 }); }
      else { map.flyToBounds(b, { padding: [80, 80], maxZoom: 13, duration: 1 }); }
    }
  }
}

const TRAVEL_MODES = [
  { key: "commute", label: "Commute" },
  { key: "moto",  label: "Motorbike", short: "motorbike", kmh: 35, maxKm: 80,
    advice: "Rent a scooter or motorbike in General Luna (shops line the main road). Bring your driver's license, wear a helmet and ride carefully on wet roads." },
  { key: "car",   label: "Car or van", short: "car or van", kmh: 30, maxKm: 120,
    advice: "Book a private van or a shared van through your accommodation or a shuttle desk. Roads are narrow, so allow extra time." },
  { key: "trike", label: "Tricycle", short: "tricycle", kmh: 20, maxKm: 25,
    advice: "Tricycles are best for short rides within a town. Agree on the fare before you get on." },
  { key: "walk",  label: "Walking", short: "walking", kmh: 5, maxKm: 5,
    advice: "Bring water and a hat. Most roads have no shade or sidewalk, so walk facing traffic." }
];

function modeInfo(key) { return TRAVEL_MODES.filter(function (m) { return m.key === key; })[0] || TRAVEL_MODES[0]; }
function roadKm(a, b) { return distanceKm(a, b) * 1.35; }
function rideMinutes(km, kmh, waitMin) { return Math.max(5, Math.round((km / kmh * 60 + (waitMin || 0)) / 5) * 5); }

function rowsHtml(rows) {
  return '<dl class="fee-list">' + rows.map(function (r) {
    return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
  }).join("") + "</dl>";
}

function gmapsDirUrl(from, to) {
  const tm = state.mode === "walk" ? "walking" : state.mode === "moto" ? "two-wheeler" : "driving";
  return "https://www.google.com/maps/dir/?api=1&origin=" + from.lat.toFixed(5) + "," + from.lng.toFixed(5) +
    "&destination=" + to.lat.toFixed(5) + "," + to.lng.toFixed(5) + "&travelmode=" + tm;
}

const HUB_KEYS = ["airport", "dapa", "luna"];

const LAST_LEG = {
  cloud9: { kmh: 25, wait: 5, short: "Take a tricycle or habal-habal from the main road in General Luna.",
    text: "Flag down a tricycle or habal-habal (motorcycle taxi) on the main road in General Luna and ask for “Cloud 9”. Drivers also wait near the boardwalk. Short rides are usually about PHP 50 to 100. Agree on the price first." },
  pacifico: { kmh: 30, wait: 15, short: "Hire a habal-habal or van. Ask the driver to wait or come back for you.",
    text: "Ask your accommodation to book a van, or hire a habal-habal and ask for “Pacifico, San Isidro”. Shared vans and jeepneys do pass on the north road but not often, so ask the driver when the next one leaves. Ask the driver to come back for you, since few rides pass the beach." },
  magpupungko: { kmh: 30, wait: 10, short: "Hire a habal-habal or tricycle for the round trip. Time it with low tide.",
    text: "Hire a habal-habal or tricycle and ask for “Magpupungko, Pilar”. Most people hire the driver for the round trip and ask them to wait. Guide prices are about PHP 150 to 250 by habal-habal and PHP 300 to 500 by tricycle, one way. Leave in time to arrive one to two hours before low tide." },
  tayangban: { kmh: 30, wait: 10, short: "Hire a habal-habal or tricycle and ask the driver to wait.",
    text: "Hire a habal-habal or tricycle and ask for “Tayangban Cave Pool, Pilar”. Ask the driver to wait, then pay the guide at the site." }
};

const BOAT_SHORT = {
  guyam: "Join a shared island-hopping tour at the General Luna beach front.",
  daku: "Join a shared island-hopping tour at the General Luna beach front.",
  naked: "Join a shared island-hopping tour at the General Luna beach front.",
  sohoton: "Book a Sohoton day tour, or ride to Socorro and hire a boat."
};
const BOAT_LEG = {
  guyam: "Go to the beach front in General Luna, where tour desks and boat operators are. Join a shared island-hopping tour. Most leave in the morning, so book the day before.",
  daku: "Go to the beach front in General Luna, where tour desks and boat operators are. Join a shared island-hopping tour. Most leave in the morning, so book the day before.",
  naked: "Go to the beach front in General Luna, where tour desks and boat operators are. Join a shared island-hopping tour. Most leave in the morning, so book the day before.",
  sohoton: "Most people book a Sohoton day tour from General Luna, which includes the ride to Socorro and the boat. Travelling on your own, take a van, multicab or habal-habal toward Socorro and hire a boat there. Book a licensed guide."
};

function hubName(key) { return START_POINTS[key].name; }

function rideStep(a, b, title, text, wait) {
  const km = roadKm(a, b);
  const vehicle = km > 12 ? "van or habal-habal" : "tricycle or habal-habal";
  const kmh = km > 12 ? 32 : 25;
  return { title: title, text: text, km: km, min: rideMinutes(km, kmh, wait), vehicle: vehicle };
}

function commuteSteps(o, site, gate, far) {
  const steps = [];
  const target = gate ? START_POINTS[gate] : site;
  let cur = far ? START_POINTS.airport : o;

  let hub = HUB_KEYS.filter(function (k) { return distanceKm(cur, START_POINTS[k]) < 1; })[0];
  if (!hub) {
    const near = HUB_KEYS.slice().sort(function (x, y) { return distanceKm(cur, START_POINTS[x]) - distanceKm(cur, START_POINTS[y]); })[0];
    const direct = distanceKm(cur, target);
    if (direct <= 12 || direct <= distanceKm(cur, START_POINTS[near])) {
      const leg = LAST_LEG[site.id];
      steps.push(rideStep(cur, target, gate ? "Ride to " + hubName(gate) : "Ride to " + site.name,
        "Flag down a tricycle or habal-habal and ask for “" + (gate ? hubName(gate) : site.name) + "”." +
        (!gate && leg && direct > 6 ? " Ask the driver to wait for a ride back." : ""), 5));
      if (gate) { steps.push({ title: "Then by boat", text: BOAT_SHORT[site.id] || site.getThere, boat: true }); }
      return steps;
    }
    steps.push(rideStep(cur, START_POINTS[near], "Ride to " + hubName(near),
      "Flag down a tricycle or habal-habal going to " + hubName(near) + ".", 5));
    cur = START_POINTS[near]; hub = near;
  }

  if (gate && gate === hub) { steps.push({ title: "Then by boat", text: BOAT_SHORT[site.id] || site.getThere, boat: true }); return steps; }
  if (hub === "airport" && (gate === "luna" || site.id === "cloud9")) {
    steps.push({ title: "Sayak Airport to General Luna",
      text: "Take a shared van from the airport arrivals area. It leaves when full.",
      km: roadKm(START_POINTS.airport, START_POINTS.luna) * 1.5, min: 60, vehicle: "van" });
    hub = "luna"; cur = START_POINTS.luna;
  } else if (hub === "dapa" && (gate === "luna" || site.id === "cloud9")) {
    steps.push({ title: "Dapa Port to General Luna",
      text: "Take a van, multicab or habal-habal outside the port exit. Tell the driver “General Luna”.",
      km: roadKm(START_POINTS.dapa, START_POINTS.luna), min: rideMinutes(roadKm(START_POINTS.dapa, START_POINTS.luna), 30, 15), vehicle: "van" });
    hub = "luna"; cur = START_POINTS.luna;
  }

  if (gate) {
    if (gate !== hub) {
      steps.push(rideStep(cur, target, "Ride to " + hubName(gate),
        "Hire a habal-habal or take a van going toward " + hubName(gate) + ".", 10));
    }
    steps.push({ title: "Then by boat", text: BOAT_SHORT[site.id] || site.getThere, boat: true });
  } else {
    const leg = LAST_LEG[site.id] || { kmh: 25, wait: 10, text: site.getThere, short: site.getThere };
    const fromAirport = hub === "airport" && distanceKm(cur, START_POINTS.airport) < 1;
    const st = rideStep(cur, site, "Ride to " + site.name,
      (fromAirport ? "Ask the airport shuttle desk for a private van, or take a shared van to General Luna first. " : "") + (leg.short || leg.text), leg.wait);
    steps.push(st);
  }
  return steps;
}

function commuteHtml(o, site, gate, far) {
  const steps = commuteSteps(o, site, gate, far);
  let km = 0, min = 0;
  steps.forEach(function (st) { km += st.km || 0; min += st.min || 0; });
  const boat = steps.some(function (st) { return st.boat; });
  const head = km < 0.5
    ? '<p class="route-lead">You are already at the departure point, <strong>' + esc(gate ? hubName(gate) : site.name) + ".</strong></p>"
    : statsHtml([["About " + formatKm(km), "By road (estimate)"], ["About " + formatMinutes(Math.round(min / 5) * 5), boat ? "Before the boat, with waiting" : "Including waiting"]]);
  return "<h4>How to commute</h4>" + head + '<ol class="route-steps">' + steps.map(function (st) {
    return "<li><strong>" + esc(st.title) + "</strong>" +
      (st.min ? '<span class="step-meta">' + (st.vehicle ? esc(st.vehicle) + ", " : "") + "about " + esc(formatKm(st.km)) + ", about " + esc(formatMinutes(st.min)) + "</span>" : "") +
      "<p>" + esc(st.text) + "</p></li>";
  }).join("") + "</ol>";
}

function statsHtml(items) {
  return '<dl class="route-stats">' + items.map(function (it) {
    return "<div><dt>" + esc(it[1]) + "</dt><dd>" + esc(it[0]) + "</dd></div>";
  }).join("") + "</dl>";
}

function vehicleHtml(from, to, title) {
  const km = distanceKm(from, to), road = roadKm(from, to), m = modeInfo(state.mode);
  const fits = km <= m.maxKm;
  let html = "<h4>" + esc(title) + "</h4>" + (fits
    ? statsHtml([["About " + formatKm(road), "By road (estimate)"], ["About " + formatMinutes(rideMinutes(road, m.kmh)), (m.key === "walk" ? "On foot" : "By " + m.short)]])
    : statsHtml([["About " + formatKm(road), "By road (estimate)"]]) + '<p class="route-note">Too far to go ' + (m.key === "walk" ? "on foot" : "by " + esc(m.short)) + ". Choose another way.</p>");
  const others = TRAVEL_MODES.filter(function (x) { return x.key !== "commute" && x.key !== m.key && km <= x.maxKm; });
  if (others.length) {
    html += '<details class="route-more"><summary>Compare other vehicles</summary>' + rowsHtml(others.map(function (x) {
      return [x.label, "About " + formatMinutes(rideMinutes(road, x.kmh))];
    })) + "</details>";
  }
  return html;
}

function routeResultHtml(site) {
  if (state.locating) { return '<p class="muted">Finding your location. This can take up to 30 seconds. Your browser may ask for permission.</p>'; }
  if (state.originNote) { return '<p class="route-note">' + esc(state.originNote) + "</p>"; }
  if (state.origin === "pin" && !state.pin) { return '<p class="muted">Tap the map where you are. Press Esc to cancel.</p>'; }
  const o = originPoint();
  if (!o) { return '<p class="muted">Choose where you are starting from to see the distance, the time and where to ride.</p>'; }

  let html = "", base = o;
  const title = state.origin === "me" ? "From your location" : state.origin === "pin" ? "From your starting spot" : "From " + o.name;
  const far = distanceKm(o, START_POINTS.luna) > 70;
  if (far) {
    html += '<p class="route-lead">You are about <strong>' + formatKm(distanceKm(o, START_POINTS.luna)) + "</strong> from Siargao.</p>" +
      rowsHtml([["By plane", "Fly to Sayak (Siargao) Airport"], ["By ferry", "Surigao City to Dapa Port, 2 to 4 hours"]]) +
      '<p class="detail-note">The steps below start from Sayak Airport. Arriving by ferry? Start from Dapa Port.</p>';
    base = START_POINTS.airport;
  }
  const gate = ACCESS[site.id];
  const dest = gate ? START_POINTS[gate] : site;
  const startTitle = far ? "From Sayak (Siargao) Airport" : title;

  if (state.mode === "commute") {
    html += commuteHtml(o, site, gate, far);
  } else if (gate) {
    html += distanceKm(base, dest) < 1
      ? '<p class="route-lead">You are already at the departure point, <strong>' + esc(dest.name) + "</strong>.</p>"
      : vehicleHtml(base, dest, startTitle + " to " + dest.name);
    html += '<p class="route-boat"><strong>Then by boat.</strong> ' + esc(BOAT_SHORT[site.id] || site.getThere) + "</p>";
  } else {
    html += vehicleHtml(base, site, startTitle + " to " + site.name);
  }
  html += '<div class="route-actions">' +
    (distanceKm(base, dest) >= 1 ? '<a class="btn-x btn-outline route-link" target="_blank" rel="noopener" href="' + gmapsDirUrl(base, dest) + '">' + icon("i-external") + "Open in Google Maps</a>" : "") +
    '<button type="button" class="btn-quiet" data-open-acc="learn">Fares and ride tips</button></div>' +
    '<p class="detail-note">Estimates only. Ask the fare before you ride.</p>';
  return html;
}

function modePickerHtml() {
  return '<div class="filter-field"><label for="modeSelect">How are you travelling?</label>' +
    '<select id="modeSelect" class="type-select">' + TRAVEL_MODES.map(function (m) {
      return '<option value="' + m.key + '"' + (state.mode === m.key ? " selected" : "") + ">" + (m.key === "commute" ? "Commute (public transport)" : m.label) + "</option>";
    }).join("") + "</select></div>";
}

function routeSection(site) {
  const opts = [["", "Choose a starting point"], ["me", "My current location"], ["pin", "A spot I tap on the map"],
                ["airport", "Sayak (Siargao) Airport"], ["dapa", "Dapa Port"], ["luna", "General Luna town"]];
  return accSection("route", "How to get there from you", "Distance, time and where to ride",
    '<div class="route-form"><div class="filter-field"><label for="originSelect">Starting from</label>' +
    '<select id="originSelect" class="type-select">' + opts.map(function (o) {
      return '<option value="' + o[0] + '"' + (state.origin === o[0] ? " selected" : "") + ">" + o[1] + "</option>";
    }).join("") + "</select></div>" + modePickerHtml() + "</div>" +
    '<div id="routeResult" aria-live="polite">' + routeResultHtml(site) + "</div>", !!state.origin);
}

function updateRoute(fit) {
  const site = state.activeId ? getSite(state.activeId) : null;
  const box = $("#routeResult");
  if (site && box) {
    box.innerHTML = routeResultHtml(site);
    const sel = $("#originSelect");
    if (sel) { sel.value = state.origin; }
  }
  drawOrigin(site, fit);
}

function chooseOrigin(value) {
  state.origin = value;
  state.originNote = "";
  stopPicking();
  if (value === "me") {
    updateRoute(false);
    locateMe(function (pos, msg) {
      if (!pos) {
        state.origin = ""; state.originNote = msg + " Choose “A spot I tap on the map” or a starting point instead.";
      }
      updateRoute(!!pos);
      if (!pos) { state.originNote = ""; }
    });
  } else if (value === "pin") {
    if (!state.pin) { updateRoute(false); }
    else { updateRoute(true); }
    startPicking();
    showToast("Tap the map where you are.");
  } else {
    updateRoute(true);
  }
}

function setMode(key) {
  state.mode = modeInfo(key).key;
  store.set("palmas.mode", state.mode);
  const ms = $("#modeSelect");
  if (ms) { ms.value = state.mode; }
  updateRoute(false);
}

function locateOnMap() {
  if (!map) { return; }
  stopPicking();
  showToast("Finding your location. This can take a few seconds.");
  locateMe(function (pos, msg) {
    if (!pos) {
      startPicking();
      showToast(msg + " Tap the map to set where you are instead.");
      return;
    }
    state.origin = "me"; state.originNote = "";
    const site = state.activeId ? getSite(state.activeId) : null;
    updateRoute(false);
    if (site) { drawOrigin(site, true); }
    else {
      drawOrigin(null, false);
      const near = distanceKm(pos, START_POINTS.luna) <= 70;
      if (near) { map.flyTo([pos.lat, pos.lng], 13, { duration: reduceMotion ? 0 : 1 }); }
      else { map.fitBounds([[pos.lat, pos.lng], MAP_CENTER], { padding: [80, 80], maxZoom: 8 }); }
    }
    showToast("Location found, accurate to about " + Math.round(pos.acc) + " m.");
  });
}
