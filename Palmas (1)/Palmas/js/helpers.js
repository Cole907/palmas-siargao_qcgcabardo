// Small helper functions used everywhere

function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

function icon(id, cls) {
  return '<svg class="icon ' + (cls || "") + '" aria-hidden="true" focusable="false"><use href="#' + id + '"></use></svg>';
}

function esc(text) {
  return String(text).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function distanceKm(a, b) {
  const R = 6371;
  const rad = function (d) { return d * Math.PI / 180; };
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function formatKm(km) { return km < 10 ? km.toFixed(1) + " km" : Math.round(km) + " km"; }

function roughMinutes(km) { return Math.max(5, Math.round((km * 1.35 / 28 * 60) / 5) * 5); }

function formatMinutes(min) {
  if (min < 60) { return min + " min"; }
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h + " h" + (m ? " " + m + " min" : "");
}

function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

function showToast(message) {
  const el = $("#appToast");
  $("#toastBody").textContent = message;
  if (window.bootstrap && bootstrap.Toast) {
    bootstrap.Toast.getOrCreateInstance(el, { delay: 2800 }).show();
  }
}

function gmapsPlaceUrl(site) {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(site.query);
}
