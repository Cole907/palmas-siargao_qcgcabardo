// The Leaflet map: layers, pins and moving around

function ensureMap() {
  if (map) { return true; }
  if (typeof L === "undefined") {
    $("#mapFail").hidden = false;
    return false;
  }
  map = L.map("map", { zoomControl: false, zoomSnap: 0.25, minZoom: 5, maxZoom: 18, maxBoundsViscosity: 0.7 }).setView(MAP_CENTER, 10);
  map.setMaxBounds([[2.5, 113.5], [23.0, 129.5]]);
  L.control.zoom({ position: "topright" }).addTo(map);

  const street = L.tileLayer(STREET_URL, {
    maxZoom: 18, maxNativeZoom: 17,
    attribution: "Tiles &copy; Esri, HERE, Garmin, OpenStreetMap contributors"
  });
  const topo = L.tileLayer(TOPO_URL, {
    maxZoom: 18, maxNativeZoom: 17,
    attribution: "Tiles &copy; Esri, HERE, Garmin, USGS, NGA"
  });
  const imagery = L.tileLayer(SAT_URL, {
    maxZoom: 18, attribution: "Imagery &copy; Esri, Maxar, Earthstar Geographics"
  });
  const labels = L.tileLayer(LABELS_URL, { maxZoom: 18, pane: "overlayPane" });
  [street, topo, imagery].forEach(function (layer) {
    layer.on("tileerror", onTileError);
    layer.on("tileload", onTileLoad);
  });
  baseLayers.street = street;
  baseLayers.topo = topo;
  baseLayers.sat = L.layerGroup([imagery, labels]);
  baseLayers.street.addTo(map);

  L.marker(MAP_CENTER, {
    icon: L.divIcon({ className: "siargao-flag-wrap", html: '<span class="siargao-flag">Siargao</span>', iconSize: [96, 36], iconAnchor: [48, 18] }),
    keyboard: false, riseOnHover: true
  }).on("click", function () { fitToVisible(true); }).addTo(map);
  function updateFarMode() { map.getContainer().classList.toggle("is-far", map.getZoom() < 9); }
  map.on("zoomend", updateFarMode);
  updateFarMode();

  map.on("click", onMapPick);
  createMarkers();
  applyFilters(false);
  drawTripLine();
  return true;
}

function onTileError() {
  tileErrors += 1;
  if (tileLoads === 0 && tileErrors >= 3) {
    $("#map").classList.add("no-tiles");
    $("#tilesNote").hidden = false;
  }
}
function onTileLoad() {
  tileLoads += 1;
  $("#map").classList.remove("no-tiles");
  $("#tilesNote").hidden = true;
}

function setBasemap(name) {
  if (!map || state.basemap === name) { return; }
  map.removeLayer(baseLayers[state.basemap]);
  state.basemap = name;
  tileErrors = 0; tileLoads = 0;
  baseLayers[name].addTo(map);
  $("#baseStreet").setAttribute("aria-pressed", String(name === "street"));
  $("#baseTopo").setAttribute("aria-pressed", String(name === "topo"));
  $("#baseSat").setAttribute("aria-pressed", String(name === "sat"));
}

function pinHtml(site) {
  const cat = CATEGORIES[site.category];
  const order = state.trip.indexOf(site.id) + 1;
  return '<div class="pin pin--' + cat.key + (site.id === state.activeId ? " is-active" : "") + '">' +
    '<svg class="pin-shape" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 46C20 46 4 31 4 19a16 16 0 0 1 32 0c0 12-16 27-16 27z"/></svg>' +
    '<span class="pin-photo">' + phWrap(site, "thumb") + "</span>" +
    (order ? '<span class="pin-badge">' + order + "</span>" : "") +
    "</div>";
}

function pinIcon(site) {
  return L.divIcon({
    className: "pin-wrap", html: pinHtml(site),
    iconSize: [46, 55], iconAnchor: [23, 53], tooltipAnchor: [0, -48]
  });
}

function createMarkers() {
  SITES.forEach(function (site) {
    const marker = L.marker([site.lat, site.lng], { icon: pinIcon(site), title: site.name, alt: site.name, keyboard: true });
    marker.bindTooltip(site.name, { direction: "top", className: "pin-tip", opacity: 1 });
    marker.on("click", function () { selectSite(site.id, { fly: true, focus: true }); });
    markers[site.id] = marker;
    marker.addTo(map);
  });
}

function refreshMarker(id) {
  if (!markers[id]) { return; }
  const site = getSite(id);
  markers[id].setIcon(pinIcon(site));
  markers[id].setZIndexOffset(id === state.activeId ? 1000 : 0);
}
function refreshAllMarkers() { if (map) { SITES.forEach(function (s) { refreshMarker(s.id); }); } }

function highlightPin(id, on) {
  const m = markers[id];
  const el = m && m.getElement && m.getElement();
  const pin = el && el.querySelector(".pin");
  if (pin) { pin.classList.toggle("is-hover", on); }
}

function fitToVisible(animate) {
  if (!map) { return; }
  const visible = visibleSites();
  if (!visible.length) { return; }
  const bounds = L.latLngBounds(visible.map(function (s) { return [s.lat, s.lng]; }));
  if (animate === false || reduceMotion) {
    map.fitBounds(bounds, { padding: [60, 60], maxZoom: 12 });
  } else {
    map.flyToBounds(bounds, { padding: [60, 60], maxZoom: 12, duration: 0.9 });
  }
}

function resetView() {
  if (map) { map.closePopup(); }
  closeDetail();
  fitToVisible(true);
}

function drawTripLine() {
  if (!map) { return; }
  tripLines.forEach(function (l) { map.removeLayer(l); });
  tripLines = [];
  if (state.trip.length < 2) { return; }
  const pts = state.trip.map(function (id) { const s = getSite(id); return [s.lat, s.lng]; });
  tripLines.push(L.polyline(pts, { color: "#04222b", weight: 8, opacity: 0.45, lineCap: "round", interactive: false }).addTo(map));
  tripLines.push(L.polyline(pts, { color: "#ffb81f", weight: 4, opacity: 1, dashArray: "1 9", lineCap: "round", interactive: false }).addTo(map));
}
