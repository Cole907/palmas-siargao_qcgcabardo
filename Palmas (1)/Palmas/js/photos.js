// Place photos, the photo gallery and the big photo viewer

const photoFailed = {};

function photoFor(site) {
  if (!PHOTO_POS[site.id] || photoFailed[site.id]) { return null; }
  return { src: "images/" + site.id + ".jpg", thumb: "images/thumbs/" + site.id + ".jpg", pos: PHOTO_POS[site.id] };
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0); }).join("").toUpperCase();
}

function phInner(site, size) {
  const p = photoFor(site);
  const big = size !== "thumb";
  if (p) {
    return '<img src="' + esc(big ? p.src : p.thumb) + '" alt="' + (big ? esc(site.name + ", " + site.area) : "") +
      '" style="object-position:' + p.pos + '" loading="' + (size === "card" ? "eager" : "lazy") + '" decoding="async">';
  }
  const note = big ? "<small>Photo unavailable</small>" : "";
  return '<span class="ph-fallback" aria-hidden="true"><strong>' + esc(initials(site.name)) + "</strong>" + note + "</span>";
}

const GALLERY_EXTRA = { cloud9: 2, daku: 2, guyam: 2, magpupungko: 3, naked: 2, pacifico: 3, sohoton: 3, tayangban: 3 };
const gallery = { site: null, list: [], index: 0 };

function galleryOf(site) {
  const list = [];
  const main = photoFor(site);
  if (main) { list.push({ src: main.src, thumb: main.thumb, pos: main.pos }); }
  for (let k = 1; k <= (GALLERY_EXTRA[site.id] || 0); k++) {
    list.push({ src: "images/gallery/" + site.id + "-" + k + ".jpg", thumb: "images/gallery/thumbs/" + site.id + "-" + k + ".jpg", pos: "50% 50%" });
  }
  return list;
}

function galleryHtml(site) {
  gallery.site = site; gallery.list = galleryOf(site); gallery.index = 0;
  const list = gallery.list, n = list.length;
  if (!n) { return '<figure class="detail-photo">' + phWrap(site, "full") + "</figure>"; }
  const thumbs = n > 1
    ? '<ul class="gallery-thumbs">' + list.map(function (g, i) {
        return '<li><button type="button" class="gallery-thumb" data-gal="' + i + '" aria-label="Show photo ' + (i + 1) + " of " + n + '"' +
          (i === 0 ? ' aria-current="true"' : "") + '><img src="' + esc(g.thumb) + '" alt="" loading="lazy" decoding="async"></button></li>';
      }).join("") + "</ul>"
    : "";
  return '<div class="gallery">' +
    '<button type="button" class="gallery-main" id="galleryOpen" aria-label="View photo larger">' +
      '<img id="galleryImg" src="' + esc(list[0].src) + '" alt="' + esc(site.name + ", " + site.area) + '" style="object-position:' + list[0].pos + '" decoding="async">' +
      '<span class="gallery-count">' + icon("i-expand") + (n > 1 ? '<span id="galleryCount">1 / ' + n + "</span>" : "") + "</span>" +
    "</button>" + thumbs + "</div>";
}

function setGallery(i) {
  const n = gallery.list.length;
  if (!n) { return; }
  gallery.index = (i + n) % n;
  const g = gallery.list[gallery.index];
  const img = $("#galleryImg");
  if (img) {
    img.src = g.src; img.style.objectPosition = g.pos;
    img.alt = gallery.site.name + ", photo " + (gallery.index + 1) + " of " + n;
  }
  const count = $("#galleryCount");
  if (count) { count.textContent = (gallery.index + 1) + " / " + n; }
  $$(".gallery-thumb").forEach(function (b, k) {
    if (k === gallery.index) { b.setAttribute("aria-current", "true"); } else { b.removeAttribute("aria-current"); }
  });
}

let lightboxOpener = null;

function showLightbox(i) {
  const n = gallery.list.length;
  setGallery(i);
  const g = gallery.list[gallery.index];
  $("#lightboxImg").src = g.src;
  $("#lightboxImg").alt = gallery.site.name + ", photo " + (gallery.index + 1) + " of " + n;
  $("#lightboxCaption").textContent = gallery.site.name + (n > 1 ? " \u00b7 " + (gallery.index + 1) + " of " + n : "");
  $("#lightboxPrev").hidden = n < 2;
  $("#lightboxNext").hidden = n < 2;
}

function openLightbox() {
  if (!gallery.list.length) { return; }
  lightboxOpener = document.activeElement;
  $("#lightbox").hidden = false;
  document.body.classList.add("no-scroll");
  showLightbox(gallery.index);
  $("#lightboxClose").focus();
}

function closeLightbox() {
  $("#lightbox").hidden = true;
  document.body.classList.remove("no-scroll");
  if (lightboxOpener && lightboxOpener.focus) { lightboxOpener.focus({ preventScroll: true }); }
}

function phWrap(site, size) {
  const cat = CATEGORIES[site.category];
  return '<span class="ph ph--' + size + " ph--" + cat.key + '" data-ph="' + site.id + '" data-size="' + size + '">' +
    phInner(site, size) + "</span>";
}

function paintPhoto(id) {
  const site = getSite(id);
  $$('[data-ph="' + id + '"]').forEach(function (el) { el.innerHTML = phInner(site, el.dataset.size); });
}

document.addEventListener("error", function (e) {
  const img = e.target;
  if (!img || img.tagName !== "IMG") { return; }
  const slot = img.closest && img.closest("[data-ph]");
  if (!slot) { return; }
  photoFailed[slot.dataset.ph] = true;
  paintPhoto(slot.dataset.ph);
}, true);
