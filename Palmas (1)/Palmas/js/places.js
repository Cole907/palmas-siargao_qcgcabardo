// The places list, the filter and the place details panel

function visibleSites() {
  const term = state.search.trim().toLowerCase();
  return SITES.filter(function (s) {
    const okCat = state.category === "All" || s.category === state.category;
    const text = (s.name + " " + s.area + " " + s.category + " " + s.summary).toLowerCase();
    return okCat && text.indexOf(term) !== -1;
  });
}

function renderTypeSelect() {
  const sel = $("#typeSelect");
  const cats = ["All"].concat(Object.keys(CATEGORIES));
  sel.innerHTML = cats.map(function (c) {
    const n = c === "All" ? SITES.length : SITES.filter(function (s) { return s.category === c; }).length;
    return '<option value="' + c + '"' + (state.category === c ? " selected" : "") + ">" + (c === "All" ? "All types" : c) + " (" + n + ")</option>";
  }).join("");
  sel.value = state.category;
}

function setCategory(cat) {
  state.category = cat;
  renderTypeSelect();
  applyFilters(true);
}

function applyFilters(fit) {
  const ids = visibleSites().map(function (s) { return s.id; });
  if (map) {
    SITES.forEach(function (s) {
      const on = ids.indexOf(s.id) !== -1;
      const has = map.hasLayer(markers[s.id]);
      if (on && !has) { markers[s.id].addTo(map); }
      if (!on && has) { map.removeLayer(markers[s.id]); }
    });
    if (fit) { fitToVisible(true); }
  }
  renderList();
}

function renderList() {
  const list = visibleSites();
  const ul = $("#siteList");
  $("#resultCount").textContent = plural(list.length, "place");
  $("#clearSearch").hidden = !state.search;

  if (!list.length) {
    ul.innerHTML = '<li><div class="empty">' +
      '<p><strong>No place matches “' + esc(state.search) + '”.</strong> Try another word or show all places.</p>' +
      '<button type="button" class="btn-x btn-outline btn-sm" id="showAll">Show all places</button></div></li>';
    return;
  }

  ul.innerHTML = list.map(function (s) {
    const cat = CATEGORIES[s.category];
    const order = state.trip.indexOf(s.id) + 1;
    const status = (order ? '<span class="row-order" title="Trip stop ' + order + '">' + order + '<span class="visually-hidden"> in trip</span></span>' : "");
    return '<li><button type="button" class="site-row' + (s.id === state.activeId ? " is-active" : "") + '" data-id="' + s.id + '">' +
      '<span class="row-thumb">' + phWrap(s, "thumb") + "</span>" +
      '<span class="row-text"><span class="row-name">' + s.name + '</span><span class="row-meta">' + s.area + " · " + cat.label + "</span></span>" +
      '<span class="row-status">' + status + "</span></button></li>";
  }).join("");
}

function selectSite(id, opts) {
  opts = opts || {};
  const site = getSite(id);
  if (!site) { return; }

  if (visibleSites().indexOf(site) === -1) {
    state.category = "All"; state.search = ""; $("#searchInput").value = "";
    renderTypeSelect(); applyFilters(false);
  }

  const prev = state.activeId;
  state.activeId = id;
  if (prev && prev !== id) { refreshMarker(prev); }
  refreshMarker(id);

  setTab("places");
  renderList();
  state.originNote = "";
  renderDetail(site);
  afterDetail(site);
  $("#placesList").hidden = true;
  $("#placeDetail").hidden = false;
  $("#mapHint").hidden = true;

  if (map && opts.fly !== false) {
    const z = Math.max(map.getZoom(), site.approx ? 12 : 13);
    if (reduceMotion) { map.setView([site.lat, site.lng], z); }
    else { map.flyTo([site.lat, site.lng], z, { duration: 0.9 }); }
  }

  const heading = $("#detailTitle");
  if (heading) {
    heading.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 991.98px)").matches) {
      $("#placeDetail").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }
}

function closeDetail() {
  const prev = state.activeId;
  state.activeId = null;
  if (prev) { refreshMarker(prev); }
  $("#placeDetail").hidden = true;
  $("#placesList").hidden = false;
  drawOrigin(null, false);
  renderList();
  if (prev) {
    const row = $('.site-row[data-id="' + prev + '"]');
    if (row && state.tab === "places" && document.activeElement !== document.body) { row.focus({ preventScroll: true }); }
  }
}

function accOpen(key, dflt) { return state.acc[key] === undefined ? !!dflt : state.acc[key]; }
function accSection(key, title, sub, inner, dflt) {
  return '<details class="acc" data-acc="' + key + '"' + (accOpen(key, dflt) ? " open" : "") + ">" +
    '<summary><span class="acc-title"><strong>' + title + "</strong><small>" + sub + "</small></span>" +
    '<span class="acc-chev" aria-hidden="true"></span></summary><div class="acc-body">' + inner + "</div></details>";
}

function detailSection(title, inner, show) {
  if (!show) { return ""; }
  return '<section class="detail-section"><h3>' + title + "</h3>" + inner + "</section>";
}

function feesSection(site) {
  if (!site.fees) { return ""; }
  return accSection("fees", "Fees and costs", "Entrance, guide and parking",
    '<dl class="fee-list">' + site.fees.map(function (f) {
      return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>";
    }).join("") + '</dl><p class="detail-note">' + esc(FEE_NOTE) + "</p>");
}

function beforeSection(site) {
  if (!site.before) { return ""; }
  return accSection("before", "Before you go", "What to bring and know",
    '<ul class="go-list">' + site.before.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>");
}

function hostOf(url) {
  return url.split("/")[2].replace("www.", "");
}

const RIDE_TYPES = [
  ["Habal-habal (motorcycle taxi)", "Wave one down on the main road, or look near the Cloud 9 boardwalk. Short hops are about ₱50 to ₱80. Longer rides are priced by distance, so agree on the fare before you get on."],
  ["Tricycle", "Good for short rides inside a town, about ₱20 to ₱50 per person. Hiring one just for yourself, such as to Cloud 9, is about ₱50 to ₱100. It is not a good choice for long rides from the airport."],
  ["Shared van", "Vans wait at Sayak Airport and outside Dapa Port, and leave when full. Guide fares: airport to General Luna about ₱300 to ₱400 per seat, Dapa Port to General Luna about ₱80 to ₱120."],
  ["Private van", "Book through your accommodation or a shuttle desk for an airport transfer or a full-day island tour."],
  ["Scooter rental", "About ₱400 to ₱600 a day plus fuel, from shops along the General Luna main road. Bring your driver's license and wear a helmet."],
  ["Island-hopping boat", "Tour desks and boat operators are at the General Luna beach front. Tours usually leave in the morning, so book the day before."],
  ["Walking", "Bring water and a hat. Most roads have no shade or sidewalk, so walk facing traffic."]
];
const RIDE_SOURCES = [
  { kind: "Guide", title: "Getting to Siargao: flights, ferries and transport", url: "https://www.travelinsiargao.com/guides/getting-to-siargao" },
  { kind: "Guide", title: "How to get around Siargao: van, tricycle and scooter", url: "https://shuttlesiargao.com/blog/how-to-get-around-siargao-island-transport-guide-2026/" },
  { kind: "Official", title: "Getting there: General Luna", url: "https://generalluna.gov.ph/getting-there/" }
];

function linkRows(list) {
  return '<ul class="link-list">' + list.map(function (l) {
    return '<li><a class="link-row" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="link-kind">' + esc(l.kind) + "</span>" +
      '<span class="link-text"><strong>' + esc(l.title) + "</strong><small>" + esc(hostOf(l.url)) + "</small></span>" +
      icon("i-external") + "</a></li>";
  }).join("") + "</ul>";
}

function placeRideText(site) {
  const leg = LAST_LEG[site.id];
  return site.getThere + " " + (leg ? leg.text : (BOAT_LEG[site.id] || ""));
}

function linksSection(site) {
  const ride = "<h4>Getting to " + esc(site.name) + "</h4><p>" + esc(placeRideText(site)) + "</p>" +
    "<h4>Ways to ride on Siargao</h4>" +
    '<dl class="ride-list">' + RIDE_TYPES.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>" +
    '<p class="detail-note">Fares are guide prices from local travel sites. They change, so ask the driver or operator first.</p>' +
    "<h4>Read more on getting around</h4>" + linkRows(RIDE_SOURCES);
  const more = site.links && site.links.length ? "<h4>About this place</h4>" + linkRows(site.links) : "";
  return accSection("learn", "Learn more", "Rides, fares and useful links", '<div class="learn">' + ride + more + "</div>");
}

function renderDetail(site) {
  const cat = CATEGORIES[site.category];
  const inTrip = state.trip.indexOf(site.id) !== -1;
  const hub = getSite(HUB_ID);
  const fromHub = site.id !== HUB_ID
    ? '<dd class="fact-sub">About ' + formatKm(distanceKm(hub, site)) + " from " + hub.name.replace(" Boardwalk", "") + " in a straight line</dd>"
    : "";

  $("#placeDetail").innerHTML =
    '<button type="button" class="btn-quiet back" id="detailBack">' + icon("i-arrow-left") + "Back to all places</button>" +
    galleryHtml(site) +
    '<div class="detail-head"><div><span class="pill pill--' + cat.key + '">' + cat.label + "</span>" +
    '<h2 id="detailTitle" tabindex="-1">' + site.name + '</h2><p class="muted">' + site.area + "</p></div></div>" +
    '<p class="detail-summary">' + site.summary + "</p>" +
    '<dl class="facts">' +
      '<div class="fact"><dt>Best time</dt><dd>' + site.bestTime + "</dd></div>" +
      '<div class="fact"><dt>Time needed</dt><dd>' + site.duration + "</dd></div>" +
      '<div class="fact fact--wide"><dt>Getting there</dt><dd>' + site.getThere + "</dd>" + fromHub + "</div>" +
    "</dl>" +
    '<div class="callout"><p><strong>Tip.</strong> ' + site.tip + "</p></div>" +
    (site.approx ? '<div class="callout callout--warn"><p>' + (site.pinNote || "This pin is approximate.") +
      " Open Google Maps for the exact spot.</p></div>" : "") +
    '<div class="detail-actions">' +
      '<button type="button" class="btn-x ' + (inTrip ? "btn-outline" : "btn-deep") + '" id="tripBtn">' +
        (inTrip ? "Remove from My trip" : "Add to My trip") + "</button>" +
      '<a class="btn-x btn-outline" target="_blank" rel="noopener" href="' + gmapsPlaceUrl(site) + '">' +
        icon("i-external") + "Open in Google Maps</a>" +
    "</div>" +
    '<div class="acc-group">' +
      routeSection(site) +
      feesSection(site) +
      beforeSection(site) +
      (site.history ? accSection("history", "A little history", "Where the name comes from", '<p class="detail-history">' + esc(site.history) + "</p>") : "") +
      linksSection(site) +
    "</div>";
}

function afterDetail(site) { drawOrigin(site, false); }
