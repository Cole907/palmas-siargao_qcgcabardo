// The Home page: photo cards, counts and waves

const DECK_VISIBLE = 4;
let deckOrder = [];
let deckBusy = false;
let deckSwiped = false;

function buildFeature() {
  const stack = $("#deckStack");
  if (!stack) { return; }
  deckOrder = SITES.map(function (s, i) { return i; });
  stack.innerHTML = SITES.map(function (site, i) {
    return '<div class="deck-card" data-i="' + i + '">' +
      '<button type="button" class="deck-hit" data-deck-next aria-label="Show the next place. This one is ' + esc(site.name) + '">' +
      phWrap(site, "card") +
      '<span class="deck-label"><strong>' + esc(site.name) + "</strong><span>" + esc(site.area) + "</span></span>" +
      "</button></div>";
  }).join("");
  layoutDeck();
}

function layoutDeck() {
  $$(".deck-card").forEach(function (el) {
    const pos = deckOrder.indexOf(Number(el.dataset.i));
    el.dataset.pos = Math.min(pos, DECK_VISIBLE);
    el.inert = pos !== 0;
    el.setAttribute("aria-hidden", String(pos !== 0));
  });
  updateDeckMeta();
}

function updateDeckMeta() {
  const live = $("#deckLive");
  if (live && deckOrder.length) { live.textContent = SITES[deckOrder[0]].name + ", " + SITES[deckOrder[0]].area; }
}

function nextCard() {
  if (deckBusy) { return; }
  deckBusy = true;
  const hadFocus = $("#deck").contains(document.activeElement);
  const top = $('.deck-card[data-i="' + deckOrder[0] + '"]');
  top.classList.add("is-flying");
  deckOrder.push(deckOrder.shift());
  layoutDeck();
  if (hadFocus) { const nb = $('.deck-card[data-i="' + deckOrder[0] + '"] .deck-hit'); if (nb) { nb.focus({ preventScroll: true }); } }
  window.setTimeout(function () {
    top.style.transition = "none";
    top.classList.remove("is-flying");
    void top.offsetWidth;
    top.style.transition = "";
    deckBusy = false;
  }, reduceMotion ? 0 : 460);
}

function bindFeature() {
  const stack = $("#deckStack");
  if (!stack) { return; }
  stack.addEventListener("click", function (e) {
    if (!e.target.closest("[data-deck-next]")) { return; }
    if (deckSwiped) { deckSwiped = false; return; }
    nextCard();
  });
  $("#deck").addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); nextCard(); }
  });
  let x0 = null;
  stack.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  stack.addEventListener("touchend", function (e) {
    if (x0 === null) { return; }
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) { deckSwiped = true; nextCard(); }
  }, { passive: true });
}

function fillLandingCounts() {
  $$("[data-site-count]").forEach(function (el) { el.textContent = SITES.length; });
  $$("[data-count-cat]").forEach(function (el) {
    const n = SITES.filter(function (s) { return s.category === el.dataset.countCat; }).length;
    el.textContent = "See " + plural(n, "place");
  });
}

const FOAM = "#eef5f4";
function initWaves() {

  const canvas = $("#waves");
  if (!canvas || !canvas.getContext) { return; }
  const ctx = canvas.getContext("2d");
  const layers = [
    { amp: 14, len: 280, phase: 0.6, lift: 104, color: "rgba(18,166,176,0.30)" },
    { amp: 18, len: 360, phase: 2.1, lift: 76, color: "rgba(18,166,176,0.22)" },
    { amp: 12, len: 220, phase: 3.8, lift: 48, color: "rgba(255,255,255,0.10)" },
    { amp: 9, len: 320, phase: 1.3, lift: 14, color: FOAM }
  ];

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) { return; }
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    layers.forEach(function (l) {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 8; x += 8) {
        ctx.lineTo(x, h - l.lift + Math.sin((x / l.len) * Math.PI * 2 + l.phase) * l.amp);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = l.color;
      ctx.fill();
    });
  }
  window.startWaves = draw;
  window.addEventListener("resize", draw);
  draw();
}

function setWaves(on) {
  if (on && window.startWaves) { window.startWaves(); }
}
