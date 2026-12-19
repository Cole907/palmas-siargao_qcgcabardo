// The page state, saved settings and map variables

function getSite(id) { return SITES.find(function (s) { return s.id === id; }); }

const store = {
  get: function (key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  },
  set: function (key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {  }
  }
};

const state = {
  view: "home",
  tab: "places",
  category: "All",
  search: "",
  activeId: null,
  basemap: "street",
  origin: "",
  me: null,
  locating: false,
  pin: null,
  picking: false,
  mode: store.get("palmas.mode", "commute"),
  acc: {},
  originNote: "",
  trip: store.get("sfg.trip", []).filter(getSite),
  tourSeen: store.get("sfg.tourSeen", false),
  tourIndex: 0,
  tourOpener: null,
  pendingTour: false,
  pendingSelect: null,
  pendingTab: null,
  armed: { trip: false }
};

let map = null;
let markers = {};
let baseLayers = {};
let tripLines = [];
let originLayers = [];
let tileErrors = 0;
let tileLoads = 0;
let mapFitted = false;

const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
