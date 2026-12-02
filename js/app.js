/* =========================================================
   Astana Self-Guided AR Tour — build 2.0 (Figma "AR Astana tour")
   Screens: 01 Home · 02 Tour selection · 03 Questionnaire · 04 Recommendations
   05 Attraction selection · 06 Interactive map · 07 Details & 360° · 08 AR camera
   09 Dependent guided tour · 10 Route summary  (+ Help, Contact, Booking ticket)
   ========================================================= */

const LM = Object.fromEntries(LANDMARKS.map(l => [l.id, l]));
const PK = Object.fromEntries(PACKAGES.map(p => [p.id, p]));
const HT = Object.fromEntries(HOTELS.map(h => [h.id, h]));
const STORE_KEY = "astanaArTour.v1";
const STATE_VERSION = 3;
const TIME_BUDGET = { "2": 120, "3-4": 240, "full": 480 };
const MAX_STOPS = { "2": 3, "3-4": 5, "full": 8 };
const START_MIN = 10 * 60;
const ARRIVE_M = 40;
const MAX_GPS_ACC_M = 75;
const SCAN_TIMEOUT_MS = 12000;
const GROUP_MAX = 8; // SP-08: guided group size selector 1–8

/* Pilot scope (SP-04) — feature flags */
const FEATURES = { gpsRecognition: true, cvRecognition: false, pdfExport: true, telemetry: true, i18n: false };

const SIMS = {
  ok: "Everything works (at the scan spot)",
  far: "Too far from the scan spot",
  weak: "Weak GPS signal",
  gpsDenied: "Location permission denied",
  camDenied: "Camera permission denied",
  bookingFail: "Booking request fails",
};

/* ---------------- State ---------------- */
const freshState = () => ({
  v: STATE_VERSION,
  answers: { time: "3-4", interests: ["arch", "heritage"], transport: "lrt", group: 2, hotel: null },
  selected: [], route: [], visited: {}, quest: {}, awarded: {},
  points: 0, tour: null, bookings: [], startMin: START_MIN, events: [],
  settings: { testMode: false, sim: "ok", hideSteps: false },
});
let storageOK = true;
let S = loadState();
function loadState() {
  let st = freshState();
  try {
    localStorage.setItem("__probe", "1"); localStorage.removeItem("__probe");
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) st = migrate({ ...freshState(), ...JSON.parse(raw) });
  } catch (e) { storageOK = false; }
  if (new URLSearchParams(location.search).get("test") === "1") st.settings.testMode = true;
  return st;
}
function migrate(st) {
  if (st.booking && !(st.bookings || []).length) st.bookings = [{ ...st.booking, status: "confirmed", createdAt: Date.now() }];
  delete st.booking;
  st.settings = { testMode: false, sim: "ok", hideSteps: false, ...(st.settings || {}) };
  const a = { ...freshState().answers, ...(st.answers || {}) };
  a.interests = (a.interests || []).filter(k => INTERESTS[k]);
  if (!a.interests.length) a.interests = ["arch", "heritage"];
  if (!["foot", "lrt", "taxi", "bus", "minibus", "mixed"].includes(a.transport)) a.transport = "lrt";
  st.answers = a;
  st.events = st.events || [];
  st.v = STATE_VERSION;
  return st;
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); storageOK = true; }
  catch (e) { if (storageOK) toast("⚠️ Progress can't be saved on this device"); storageOK = false; }
  updatePoints();
}
/* Telemetry (SP-02): events are queued locally until an analytics endpoint is provided */
function track(event, props = {}) {
  if (!FEATURES.telemetry) return;
  S.events.push({ event, t: new Date().toISOString(), build: APP_VERSION, ...props });
  if (S.events.length > 200) S.events.splice(0, S.events.length - 200);
  save();
}

/* ---------------- Helpers ---------------- */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const go = (hash) => { location.hash = hash; };
const fmt = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(Math.round(min % 60)).padStart(2, "0")}`;
const km = (x) => x < 1 ? `${Math.round(x * 1000)} m` : `${x.toFixed(1)} km`;
const tenge = (n) => `${Math.round(n).toLocaleString("en-US")} ₸`;
const dur = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? `${h} hr${h > 1 ? "s" : ""}${m ? ` ${m} min` : ""}` : `${m} min`; };
const pad2 = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const short = (l) => l.name.replace(/ \(.*\)/, "").replace(/ —.*/, "");
const ticketText = (l) => l.ticket === 0 ? "Free Entry" : typeof l.ticket === "number" ? tenge(l.ticket) : "Ticket on site";
const TAG_COLORS = ["peach", "mint", "lav"];

function haversine(a, b) {
  const R = 6371, toR = (d) => d * Math.PI / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const pathKm = (a, b) => haversine(a, b) * 1.3;
function bearing(a, b) {
  const toR = d => d * Math.PI / 180, toD = r => r * 180 / Math.PI;
  const y = Math.sin(toR(b.lng - a.lng)) * Math.cos(toR(b.lat));
  const x = Math.cos(toR(a.lat)) * Math.sin(toR(b.lat)) - Math.sin(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.cos(toR(b.lng - a.lng));
  return (toD(Math.atan2(y, x)) + 360) % 360;
}
const compass = (deg) => ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(deg / 45) % 8];
const mapsLink = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=walking`;
const gisLink = (p) => `https://2gis.kz/astana/geo/${p.lng},${p.lat}`;
function catColor(l) { return CATEGORIES[l.cats[0]]?.color || "#2b2d42"; }
function phBg(l) { const c = catColor(l); return `background: linear-gradient(135deg, ${c}33, #cfc6eb);`; }
function photoHTML(l, cls = "photo") {
  return l.photo ? `<img class="${cls}" src="${l.photo}" alt="${esc(l.name)}" loading="lazy">` : `<div class="ph" style="${phBg(l)}" aria-hidden="true">${l.emoji}</div>`;
}
function chips(l, max = 2) {
  return l.cats.filter(c => c !== "All").slice(0, max).map(c => `<span class="chip">${CATEGORIES[c].label}</span>`).join("");
}
function badges(l) {
  let b = "";
  if (l.recog) b += `<span class="chip badge-ok">AR recognition</span>`;
  if (l.indoor) b += `<span class="chip badge-ok">Indoor · warm-up</span>`;
  if (l.lesserKnown) b += `<span class="chip badge-warn">Hidden gem +${POINTS.lesserKnown}</span>`;
  if (l.far) b += `<span class="chip badge-warn">Out of town</span>`;
  return b;
}

let toastTimer;
function toast(msg) {
  const t = $("#toast"); if (!t) return;
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}
function updatePoints() { const el = $("#pointsVal"); if (el) el.textContent = S.points; }
function award(key, pts, label) {
  if (S.awarded[key]) return 0;
  S.awarded[key] = true; S.points += pts; save();
  toast(`+${pts} ★ ${label}`);
  return pts;
}
/* button states: loading → done / error */
function btnLoading(b, on) { if (!b) return; b.classList.toggle("is-loading", on); b.disabled = on; }
function btnError(b) { if (!b) return; b.classList.remove("is-loading"); b.disabled = false; b.classList.add("is-error"); setTimeout(() => b.classList.remove("is-error"), 1600); }

/* ---------------- Sensors (with tester simulation) ---------------- */
let geoWatch = null, orientHandler = null;
const timers = new Set();
const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
const every = (fn, ms) => { const id = setInterval(fn, ms); timers.add(id); return id; };
const stopTimer = (id) => { clearTimeout(id); clearInterval(id); timers.delete(id); };
let simIds = [];
function watchPosition(onPos, onErr, target, approach) {
  stopGeo();
  if (S.settings.testMode) {
    const sim = S.settings.sim;
    const t = (fn, ms) => simIds.push(later(fn, ms));
    if (sim === "gpsDenied") return t(() => onErr({ code: 1 }), 600);
    if (sim === "weak") return t(() => onPos({ ...target, acc: 160 }), 600);
    if (sim === "far" || approach) {
      let k = 1;
      const step = () => onPos({ lat: target.lat - 0.0054 * k, lng: target.lng, acc: 9 });
      t(step, 500);
      if (approach && sim !== "far") simIds.push(every(() => { k = Math.max(0, k - 0.18); step(); }, 1500));
      return;
    }
    return t(() => onPos({ ...target, acc: 8 }), 600);
  }
  if (!navigator.geolocation) return later(() => onErr({ code: "unsupported" }), 0);
  geoWatch = navigator.geolocation.watchPosition(
    p => onPos({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
    e => onErr(e), { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
}
function stopGeo() {
  simIds.forEach(stopTimer); simIds = [];
  if (geoWatch !== null) { navigator.geolocation.clearWatch(geoWatch); geoWatch = null; }
}
function geoErrText(e) {
  if (e.code === 1) return ["Location access is blocked", "Allow location for this site in the browser settings (🔒 in the address bar), then tap Retry."];
  if (e.code === 3) return ["GPS signal timed out", "Move to an open space and tap Retry."];
  if (e.code === "unsupported") return ["Location is not available on this device", "Use Switch Landmark or Skip scan."];
  return ["Location unavailable", "Check that GPS / location services are on, then tap Retry."];
}
async function startHeading(onHeading) {
  stopHeading();
  if (S.settings.testMode) return false;
  try {
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      if (await DeviceOrientationEvent.requestPermission() !== "granted") return false;
    }
  } catch (e) { return false; }
  orientHandler = (e) => {
    const h = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? (360 - e.alpha) % 360 : null);
    if (h != null) onHeading(h);
  };
  window.addEventListener("deviceorientationabsolute", orientHandler);
  window.addEventListener("deviceorientation", orientHandler);
  return true;
}
function stopHeading() {
  if (!orientHandler) return;
  window.removeEventListener("deviceorientationabsolute", orientHandler);
  window.removeEventListener("deviceorientation", orientHandler);
  orientHandler = null;
}

/* ---------------- Recommendation engine ---------------- */
function wantedCats(a) {
  const set = new Set();
  (a.interests || []).forEach(k => (INTERESTS[k]?.cats || []).forEach(c => set.add(c)));
  return set.size ? [...set] : Object.keys(CATEGORIES);
}
function recommend(a) {
  const want = wantedCats(a);
  const scored = LANDMARKS
    .filter(l => a.time === "full" || !l.far)
    .map(l => {
      const match = l.cats.filter(c => want.includes(c) && c !== "All");
      let s = match.length * 2 + (l.cats.includes("All") ? 1.5 : 0) + (l.photo ? 1 : 0) - l.n * 0.02;
      if (l.isLRT) s += a.transport === "lrt" ? 1 : -3;
      if (a.transport === "foot" && l.zone === null) s -= 1;
      return { l, s, match };
    })
    .filter(x => x.match.length > 0 || x.l.cats.includes("All"))
    .sort((x, y) => y.s - x.s);
  if (!scored.length) return { picked: [], matching: [] };
  const radius = a.transport === "foot" ? 2.2 : a.time === "full" ? 99 : 7;
  const seed = scored[0].l, picked = [];
  for (const x of scored) {
    if (picked.length >= MAX_STOPS[a.time]) break;
    if (haversine(seed, x.l) <= radius) picked.push(x);
  }
  const top = picked[0]?.s || 1;
  picked.forEach((x, i) => { x.pct = Math.max(80, Math.min(99, Math.round(99 - (top - x.s) * 3 - i))); });
  return { picked, matching: scored };
}

/* ---------------- Route generation: nearest neighbour + 2-opt ---------------- */
function routeLength(ids) { let d = 0; for (let i = 1; i < ids.length; i++) d += haversine(LM[ids[i - 1]], LM[ids[i]]); return d; }
function buildRoute(ids) {
  if (ids.length <= 2) return [...ids];
  let best = null, bestLen = Infinity;
  for (const start of ids) {
    const rest = ids.filter(x => x !== start), path = [start];
    while (rest.length) {
      const last = LM[path[path.length - 1]];
      let bi = 0, bd = Infinity;
      rest.forEach((id, i) => { const d = haversine(last, LM[id]); if (d < bd) { bd = d; bi = i; } });
      path.push(rest.splice(bi, 1)[0]);
    }
    let improved = true;
    while (improved) {
      improved = false;
      for (let i = 1; i < path.length - 1; i++) for (let k = i + 1; k < path.length; k++) {
        const cand = [...path.slice(0, i), ...path.slice(i, k + 1).reverse(), ...path.slice(k + 1)];
        if (routeLength(cand) + 1e-9 < routeLength(path)) { path.splice(0, path.length, ...cand); improved = true; }
      }
    }
    const len = routeLength(path);
    if (len < bestLen) { bestLen = len; best = path; }
  }
  return best;
}
function computeLeg(a, b, transport) {
  const d = pathKm(a, b);
  const walk = { mode: "walk", icon: "🚶", label: "Walk", min: Math.max(2, Math.round(d / 4.5 * 60)) };
  if (d <= 1.3) return { ...walk, d };
  const modes = {
    bus:     { mode: "bus", icon: "🚌", label: "City bus (number to be confirmed by Tour Ops)", min: Math.round(d / 18 * 60 + 8) },
    lrt:     { mode: "lrt", icon: "🚈", label: `Astana LRT (${COSTS.lrtFare} ₸ / ride) + short walk`, min: Math.round(d / 30 * 60 + 9) },
    minibus: { mode: "minibus", icon: "🚐", label: "Minibus transfer", min: Math.round(d / 28 * 60 + 4) },
    taxi:    { mode: "taxi", icon: "🚕", label: "Private taxi", min: Math.round(d / 28 * 60 + 5) },
  };
  let m;
  switch (transport) {
    case "foot": m = d > 3 ? modes.taxi : walk; break;
    case "bus": m = modes.bus; break;
    case "lrt": m = d > 2.5 ? modes.lrt : modes.bus; break;
    case "minibus": m = modes.minibus; break;
    case "taxi": m = modes.taxi; break;
    default: m = d > 4 ? modes.lrt : modes.bus;
  }
  return { ...m, d };
}
function nearestZone(l) { return Object.values(LUNCH_ZONES).map(z => ({ z, d: pathKm(l, z) })).sort((a, b) => a.d - b.d)[0]; }
function buildPlanFor(route, tour, answers, startMin) {
  const items = [];
  const pkg = tour?.packageId ? PK[tour.packageId] : null;
  let totalKm = 0;
  if (pkg) {
    let curDay = 0;
    pkg.timeline.forEach(it => {
      if (it.day && it.day !== curDay) { curDay = it.day; items.push({ type: "day", title: pkg.days?.[it.day - 1]?.title || `Day ${it.day}`, sub: pkg.days?.[it.day - 1]?.sub || "" }); }
      items.push({ ...it, time: it.t });
    });
    for (let i = 1; i < route.length; i++) totalKm += pathKm(LM[route[i - 1]], LM[route[i]]);
    return { items, totalKm, endMin: null, pkg, startMin: 9 * 60 };
  }
  let t = startMin || START_MIN;
  let lunchDone = answers.time === "2" || route.length < 3;
  route.forEach((id, i) => {
    const l = LM[id];
    items.push({ type: "stop", id, time: `${fmt(t)}–${fmt(t + l.visitMin)}` });
    t += l.visitMin;
    const next = route[i + 1];
    if (!lunchDone && next && t >= 12 * 60 + 15 && t <= 15 * 60) {
      const nz = nearestZone(l);
      items.push({ type: "lunch", zone: nz.z.id, dist: nz.d, time: `${fmt(t + 10)}–${fmt(t + 55)}` });
      t += 55; lunchDone = true;
    }
    if (next) {
      const leg = computeLeg(l, LM[next], answers.transport);
      totalKm += leg.d; t += leg.min;
      items.push({ type: "leg", ...leg });
    }
  });
  return { items, totalKm, endMin: t, pkg: null, startMin: startMin || START_MIN };
}
const buildPlan = () => buildPlanFor(S.route, S.tour, S.answers, S.startMin);

/* Trip budget — reflects the real session (self-guided vs guided) */
function tripBudget(route = S.route, tour = S.tour) {
  const plan = buildPlanFor(route, tour, S.answers, S.startMin);
  const guided = tour?.kind === "guided";
  const booking = guided ? S.bookings.find(b => b.ref === tour.bookingRef) : null;
  const people = guided ? (booking?.people || 1) : (S.answers.group || 2);
  const lrtRides = plan.items.filter(i => (i.type === "leg" && i.mode === "lrt") || i.type === "lrt").length;
  const taxiRides = plan.items.filter(i => i.type === "leg" && i.mode === "taxi").length;
  const known = route.filter(id => typeof LM[id].ticket === "number");
  const ticketsPP = known.reduce((s, id) => s + LM[id].ticket, 0);
  const unknownTickets = route.length - known.length;
  const lunch = plan.items.some(i => i.type === "lunch");
  const hotel = guided ? HT[booking?.hotel] : HT[S.answers.hotel];
  const lrtPP = lrtRides * COSTS.lrtFare;
  const lunchPP = !guided && lunch ? COSTS.lunchPerPerson : 0;
  const durMin = plan.endMin ? plan.endMin - plan.startMin : null;
  return { plan, guided, people, lrtRides, taxiRides, ticketsPP, unknownTickets, lunch, hotel, lrtPP, lunchPP, durMin,
    totalPP: (guided ? 0 : lrtPP) + ticketsPP + lunchPP };
}

/* ---------------- Visit / quest logic ---------------- */
function markVisited(id, silent) {
  if (S.visited[id]) return;
  S.visited[id] = Date.now();
  const l = LM[id];
  save();
  track("landmark_visited", { id });
  if (l.lesserKnown) award(`gem:${id}`, POINTS.lesserKnown, "Hidden gem visited");
  else if (!silent) toast(`✓ ${short(l)} visited · progress saved`);
  if (l.isLRT) award("lrt", POINTS.lrt, "LRT leg bonus");
  checkFinish();
}
function checkFinish() {
  if (S.route.length && S.route.every(id => S.visited[id])) later(() => award("finish", POINTS.finish, "Full route complete!"), 900);
}
const nextStop = () => S.route.find(id => !S.visited[id]);
const focusId = () => nextStop() || S.route[0] || "baiterek";

function startTour(tour, ids) {
  const same = S.tour && S.tour.kind === tour.kind && S.tour.packageId === tour.packageId && S.tour.bookingRef === tour.bookingRef;
  if (!same) { S.visited = {}; S.quest = {}; S.awarded = {}; S.points = 0; }
  S.tour = tour;
  S.route = tour.packageId ? ids : buildRoute(ids);
  save();
  track("route_generated", { kind: tour.kind, packageId: tour.packageId || null, stops: S.route.length });
  go("#/map");
}

/* ---------------- Router & navigation ---------------- */
let map = null, camStream = null;
function cleanup() {
  if (map) { map.remove(); map = null; }
  if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; }
  stopGeo(); stopHeading();
  timers.forEach(id => { clearTimeout(id); clearInterval(id); }); timers.clear();
  $$(".modal").forEach(m => m.remove());
}
const SCREENS = {
  home: Home, mode: Mode, quiz: Quiz, recs: Recs, select: Select, map: RouteMap, place: Place,
  ar: AR, guided: Guided, booking: Booking, summary: Summary, help: HelpPage, contact: ContactPage,
};
/* Header links per screen, as in the Figma frames */
function navFor(name) {
  const f = focusId();
  const L = {
    home: ["#/home", "Home"], mode: ["#/mode", "Tour modes"], selmode: ["#/mode", "Select mode"], quiz: ["#/quiz", "Questionnaire"],
    recs: ["#/recs", "Recommendations"], select: ["#/select", "Selection"], map: ["#/map", "Interactive map"], mapS: ["#/map", "Map"],
    place: [`#/place/${f}`, "360° details"], ar: [`#/ar/${f}`, "AR camera"], guided: ["#/guided", "Guided tour"],
    summary: ["#/summary", "Summary"], help: ["#/help", "Help"], contact: ["#/contact", "Contact"],
  };
  const sets = {
    home: [["home"], ["mode"], ["guided"], ["map"], ["ar"]],
    mode: [["home"], ["selmode", "Select mode", "mode"], ["quiz"], ["guided"], ["mapS"]],
    quiz: [["home"], ["selmode"], ["quiz"], ["recs"], ["mapS"]],
    recs: [["home"], ["quiz"], ["recs"], ["select"], ["mapS"]],
    select: [["home"], ["recs"], ["select", "Attraction selection"], ["mapS"], ["ar", "AR"]],
    map: [["home"], ["select"], ["map"], ["place"], ["ar"]],
    place: [["home"], ["map"], ["place", "360° & details"], ["ar"], ["summary"]],
    ar: [["home"], ["mapS"], ["place"], ["ar", "AR recognition"], ["summary"]],
    guided: [["home"], ["selmode"], ["guided", "Guided tour (dependent)"], ["summary"]],
    booking: [["home"], ["selmode"], ["guided", "Guided tour (dependent)"], ["summary"]],
    summary: [["home"], ["mode"], ["map"], ["ar"], ["summary", "Route summary"]],
    help: [["home"], ["guided"], ["quiz", "Plan route"], ["help"], ["contact"]],
    contact: [["home"], ["guided"], ["quiz", "Plan route"], ["help"], ["contact"]],
  };
  const activeKey = { mode: "selmode", booking: "guided" }[name] || name;
  return (sets[name] || sets.home).map(([k, label]) => {
    const [href, def] = L[k];
    const key = k === "selmode" ? "selmode" : k === "mapS" ? "map" : k;
    const on = key === activeKey || (k === "mapS" && name === "map");
    return `<a href="${href}" class="${on ? "is-on" : ""}">${label || def}</a>`;
  }).join("");
}

function router() {
  cleanup();
  const [name, arg] = location.hash.replace(/^#\/?/, "").split("/");
  const key = SCREENS[name] ? name : "home";
  const view = $("#view");
  view.scrollTop = 0;
  document.body.classList.toggle("test-mode", !!S.settings.testMode);
  document.body.dataset.screen = key;
  document.body.dataset.arg = arg ? "1" : "";
  $("#navLinks").innerHTML = navFor(key);
  const tabKey = { recs: "quiz", select: "quiz", mode: "quiz", booking: "guided", summary: "map", place: "map", ar: "map", contact: "help" }[key] || key;
  $$("#tabbar [data-nav]").forEach(a => a.classList.toggle("is-on", a.dataset.nav === tabKey));
  updatePoints();
  try { SCREENS[key](view, arg && decodeURIComponent(arg)); }
  catch (e) {
    console.error(e);
    view.innerHTML = `<div class="screen empty"><div class="big">😕</div><h1 class="title">Something went wrong</h1>
      <p>This screen could not be opened. Your progress is saved.</p>
      <div class="btn-row" style="justify-content:center;margin-top:18px"><button class="btn btn--outline" id="errHome">Home</button><button class="btn" id="errRetry">Retry</button></div>
      <p class="small muted" style="margin-top:14px">Build ${APP_VERSION} · ${esc(e.message)}</p></div>`;
    $("#errHome").onclick = () => go("#/home");
    $("#errRetry").onclick = router;
  }
}
const navStack = [location.hash || "#/home"];
window.addEventListener("hashchange", () => {
  const h = location.hash;
  if (navStack.length > 1 && navStack[navStack.length - 2] === h) navStack.pop(); else navStack.push(h);
  router();
});
function goBack(fallback = "#/home") { navStack.length > 1 ? history.back() : go(fallback); }
window.addEventListener("offline", () => toast("📴 You are offline — saved progress stays on the device"));
window.addEventListener("online", () => toast("🌐 Back online"));

const head = (tag, color, title, lead) => `
  <div class="head">
    <span class="tag tag--${color}">${tag}</span>
    <h1 class="title">${title}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ""}
  </div>`;

/* =========================================================
   Shared blocks
   ========================================================= */
const TOUR_PHOTO = { p1: "img/khan-shatyr.jpg", p2: "img/hazrat-sultan.jpg", p3: "img/baiterek.jpg" };
const priceText = (p) => p.price ? `${p.price.toLocaleString("en-US")} ₸ per person` : "Price on request";
const hotelFrom = () => Math.min(...HOTELS.map(h => h.price));
const tourStopIds = (p) => [...new Set(p.timeline.filter(t => t.type === "stop").map(t => t.id))];
const tourStops = (p) => tourStopIds(p).map(id => short(LM[id]));
const howIcon = (h) => /minibus/i.test(h) ? "🚐" : /lrt/i.test(h) ? "🚈" : "🚶";
function lunchVenues(it) {
  const z = LUNCH_ZONES[it.zone];
  return it.venues ? z.venues.filter(v => it.venues.some(n => v.name.startsWith(n))) : z.venues;
}
function tourTeaser(p) {
  return `
    <div class="card mode">
      <img class="photo" src="${TOUR_PHOTO[p.id]}" alt="" loading="lazy">
      <div><span class="tag tag--lav tag--sm">${p.duration} · ${p.theme}</span></div>
      <h3>${p.title}</h3>
      <p>${p.desc.split(". ")[0]}.</p>
      <div class="pills"><span class="pill">🚐 Minibus</span><span class="pill">🍽 Lunch both days</span><span class="pill pill--lav">Hotel from ~$${hotelFrom()} / night</span>${p.noMondays ? `<span class="pill pill--peach">No Monday starts</span>` : ""}</div>
      <div><button class="btn" data-tour="${p.id}">View details & book →</button></div>
    </div>`;
}
function pkgCard(p, best, warn) {
  const stops = tourStops(p);
  return `
    <div class="card mode">
      <img class="photo" src="${TOUR_PHOTO[p.id]}" alt="" loading="lazy">
      <div><span class="tag tag--sm tag--peach">${best || p.duration}</span></div>
      <h3>${p.title}</h3>
      <p class="small">${stops.join(" → ")}</p>
      ${warn ? `<p class="small" style="color:#a5410f">ℹ️ ${warn}</p>` : ""}
      <div><button class="btn btn--outline btn--sm" data-use="${p.id}">Use this route →</button></div>
    </div>`;
}
function guideCard() {
  const g = GUIDE;
  return `
    <div class="card guide-card">
      <img src="${g.photo}" alt="${esc(g.name)}">
      <div>
        <span class="tag tag--mint tag--sm">Lead cultural guide</span>
        <h3>${g.name}</h3>
        <p>${g.background} ${g.experience}.</p>
        <p class="small" style="margin-top:8px"><b>Languages:</b> ${g.languages.join(" / ")} · <b>Group size:</b> 1–${GROUP_MAX} guests · leads all our guided tours</p>
      </div>
    </div>`;
}
function itinItem(it) {
  let name, sub = "";
  if (it.type === "meet") name = it.text;
  else if (it.type === "stop") { const l = LM[it.id]; name = it.name || l.name; sub = l.blurb || l.desc; }
  else if (it.type === "lunch") {
    const vs = lunchVenues(it);
    name = `Lunch · ${vs.map(v => v.name).join(" or ")}`;
    sub = vs.map(v => `<span class="venue-line"><b>${v.name}</b> · ${v.cuisine} · ${v.price} · ${v.hours} · ${v.addr}</span>`).join("");
  } else name = "LRT ride";
  return `<li class="itin--${it.type}"><span class="itin__t">${it.t}</span><div>
      ${it.how ? `<div class="itin__how">${howIcon(it.how)} ${it.how}</div>` : ""}
      <b>${name}</b>${it.dur ? ` <span class="itin__dur">${it.dur}</span>` : ""}
      ${sub ? `<p class="small">${sub}</p>` : ""}</div></li>`;
}
function itineraryHTML(p) {
  return p.days.map((d, i) => `
    <div class="day-block">
      <div class="day-block__head"><span class="day-pill">Day ${i + 1}</span><div><b>${d.title}</b><div class="small muted">${d.sub}</div></div></div>
      <ol class="itin">${p.timeline.filter(it => it.day === i + 1).map(itinItem).join("")}</ol>
    </div>`).join("");
}
function includedHTML() {
  return `<div class="incl-icons">${PACKAGE_INCLUDED.map(x => `<div class="incl-icon"><span>${x.icon}</span><b>${x.title}</b><small>${x.text}</small></div>`).join("")}</div>`;
}
function hotelCards(selectable, checkedId) {
  return `<div class="hotel-grid">${HOTELS.map((h, i) => `
    <label class="hotel ${selectable ? "hotel--pick" : ""}">
      ${selectable ? `<input type="radio" name="hotel" value="${h.id}" ${(checkedId ? h.id === checkedId : i === 0) ? "checked" : ""}>` : ""}
      <div class="hotel__top"><span class="hotel__tier">${h.tier}</span><span class="hotel__stars" aria-label="${h.stars} stars">${"★".repeat(h.stars)}</span></div>
      <b class="hotel__name">${h.name}</b>
      <div class="small muted">${h.address}</div>
      <div class="hotel__price">from ~$${h.price}<span> / night</span></div>
      <p>${h.location}</p>
      <ul class="ticks">${h.info.map(x => `<li>${x}</li>`).join("")}</ul>
    </label>`).join("")}</div>
    <p class="small muted" style="margin-top:8px">Hotel prices are per night from one public listing. The itinerary is the same for every guest — only the hotel level and the price change.</p>`;
}
function reviewsBlock() {
  const sample = REVIEWS.some(r => r.sample);
  return `
    <h2>Reviews</h2>
    ${sample ? `<p class="small muted" style="margin:-8px 0 16px">Example reviews — they will be replaced with feedback from pilot tour guests.</p>` : ""}
    <div class="review-grid">${REVIEWS.map(r => `
      <figure class="review">
        <div class="review__stars" aria-label="${r.stars} out of 5 stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)} <span>${r.stars}/5</span></div>
        <blockquote>“${esc(r.text)}”</blockquote>
        <figcaption>${esc(r.name)} · ${esc(r.tour)}</figcaption>
      </figure>`).join("")}</div>`;
}
function contactBlock() {
  const c = CONTACT;
  return `
    <h2>Contact & support</h2>
    <p class="small" style="margin:-8px 0 16px">Questions about a tour or a booking? We answer ${c.hours.charAt(0).toLowerCase() + c.hours.slice(1)}.</p>
    <div class="contact-grid">
      <a class="contact-item" href="tel:${c.phone.replace(/\s/g, "")}"><span class="ic">📞</span><span><small>Phone</small><b>${c.phone}</b></span></a>
      <a class="contact-item" href="https://wa.me/${c.whatsapp}" target="_blank" rel="noopener"><span class="ic">💬</span><span><small>WhatsApp</small><b>${c.phone}</b></span></a>
      <a class="contact-item" href="mailto:${c.email}"><span class="ic">✉️</span><span><small>Email</small><b>${c.email}</b></span></a>
      <div class="contact-item"><span class="ic">🕒</span><span><small>Support hours</small><b>${c.hours}</b></span></div>
    </div>
    <p class="small muted" style="margin-top:12px">On tour day your guide's number is on your booking. Emergency: <a href="tel:112"><b>112</b></a>.${c.demo ? " · Demo contact details for the pilot." : ""}</p>`;
}

/* =========================================================
   Screen 01 — Homepage
   ========================================================= */
function Home(v) {
  const active = S.route.length > 0;
  const done = S.route.filter(id => S.visited[id]).length;
  const tm = S.settings.testMode;
  v.innerHTML = `
    <section class="hero">
      <div class="hero__in">
        <span class="tag tag--peach">Screen 01 • Capital heritage & innovation</span>
        <h1>Astana Self-Guided AR Tour</h1>
        <p class="hero__quote">“Where Steppe Heritage Meets Augmented Future.”</p>
        <p class="hero__text">Explore Astana's iconic futuristic skyline through two curated journeys: walk with an expert local guide or unlock QR-free Augmented Reality stories at your own pace. From Khan Shatyr to Hazrat Sultan, experience Kazakhstan's capital in a new dimension.</p>
        <div class="hero__cta">
          <a class="btn btn--peach" href="#/mode" id="startTour">Start Tour →</a>
          <span class="hero__meta">3 Iconic Landmarks • QR-Free AR • Guided in EN / RU / KZ</span>
          ${active ? `<a class="hero__resume" href="#/map">▶ Continue my tour · ${done}/${S.route.length}</a>` : ""}
        </div>
      </div>
      <div class="hero__strip"><span>01. Khan Shatyr Entertainment Center</span><span>02. Baiterek Monument (97m)</span><span>03. Hazrat Sultan Grand Mosque</span><span>Astana, Kazakhstan • 2026</span></div>
    </section>
    <div class="screen">
      ${!storageOK ? `<div class="alert alert--warn"><span class="ic">⚠️</span><div>This browser blocks local storage (private mode?). Progress will be lost when you close the page.</div></div>` : ""}
      <section>
        <h2 class="h2">Our tours</h2>
        <p style="margin:-8px 0 18px">Three themed guided tours — each 2 days and 1 night. <a href="#/guided" class="link">Compare all tours →</a></p>
        <div class="grid3 stretch">${PACKAGES.map(tourTeaser).join("")}</div>
      </section>
      <section class="section"><h2>Every tour includes</h2>${includedHTML()}</section>
      <section class="section"><h2>Where you'll stay</h2>${hotelCards(false)}</section>
      <section class="section"><h2>Your guide</h2>${guideCard()}</section>
      <section class="section">
        <h2>How it works</h2>
        <div class="steps">
          <div class="step"><span class="step__n">1</span><b>Choose</b><p>Book a guided tour, or answer a 30-second questionnaire to get your own route.</p></div>
          <div class="step"><span class="step__n">2</span><b>Go</b><p>Follow the interactive map: next stop, walking time, LRT and lunch places nearby.</p></div>
          <div class="step"><span class="step__n">3</span><b>Scan & learn</b><p>At each landmark open the AR camera to unlock its story, a quiz and a stamp.</p></div>
        </div>
      </section>
      <section class="section">${reviewsBlock()}</section>
      <section class="section" id="contact">${contactBlock()}</section>
      ${tm ? `
      <details class="faq tester" open>
        <summary>🧪 Tester mode · ON</summary>
        <p>For Sales / QA: location and compass are simulated, so recognition, navigation and booking can be tested anywhere. Test bookings are marked TEST.</p>
        <label class="check-row"><input type="checkbox" id="tmode" checked><span>Tester mode</span></label>
        <div class="field" style="margin-top:8px"><label for="tsim">Simulate</label>
          <select id="tsim">${Object.entries(SIMS).map(([k, t]) => `<option value="${k}" ${S.settings.sim === k ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        <p class="small" style="margin-top:8px">Analytics events queued on this device: ${S.events.length}</p>
      </details>` : ""}
      <footer class="site-footer">
        <span>© Astana Self-Guided AR Tour · Build ${APP_VERSION}</span>
        <span><a href="#/help">Help</a> · <a href="#/contact">Contact & support</a> · Emergency <a href="tel:112">112</a>${active ? ` · <button class="linklike" id="reset">Reset my progress</button>` : ""}</span>
      </footer>
    </div>`;
  $$("[data-tour]", v).forEach(b => b.onclick = () => go(`#/guided/${b.dataset.tour}`));
  const rs = $("#reset", v);
  if (rs) rs.onclick = () => {
    if (!confirm("Reset your route and points? Bookings are kept.")) return;
    const keep = { bookings: S.bookings, settings: S.settings, events: S.events };
    S = { ...freshState(), ...keep }; save(); router();
  };
  if (tm) {
    $("#tmode", v).onchange = (e) => { S.settings.testMode = e.target.checked; save(); router(); };
    $("#tsim", v).onchange = (e) => { S.settings.sim = e.target.value; save(); toast(`Simulation: ${SIMS[e.target.value]}`); };
  }
}

/* =========================================================
   Screen 02 — Tour selection
   ========================================================= */
function Mode(v) {
  v.innerHTML = `
    <div class="screen">
      ${head("Screen 02 • Choose your experience", "lav", "Two Ways to Discover Astana", "Select a structured cultural tour with a certified local specialist or build a tailored self-guided itinerary powered by location-based landmark recognition.")}
      <div class="grid2 stretch">
        <div class="card card--tint-lav mode">
          <img class="photo" src="img/khan-shatyr.jpg" alt="Khan Shatyr">
          <div><span class="tag tag--lav">Mode 1 • Fixed 2-day route</span></div>
          <h3>Dependent Tour (Guided Tour)</h3>
          <p>Explore Astana's signature landmarks accompanied by a licensed historian guide. Three themed 2-day routes with minibus transfers, lunch on both days and a partner hotel — transparent group pricing for 1–${GROUP_MAX} guests.</p>
          <div class="pills"><span class="pill">Duration: 2 days · 1 night</span><span class="pill">Group: 1–${GROUP_MAX} guests</span><span class="pill pill--lav">Hotel from ~$${hotelFrom()} / night</span></div>
          <div><button class="btn" id="indepGuided">Explore Guided Tour →</button></div>
        </div>
        <div class="card card--tint-mint mode">
          <img class="photo" src="img/hazrat-sultan.jpg" alt="Hazrat Sultan Mosque">
          <div><span class="tag tag--mint">Mode 2 • Personalized & QR-free AR</span></div>
          <h3>Independent Tour (Self-Guided AR)</h3>
          <p>Complete a 30-second questionnaire on your available time, cultural interests, and transit budget. Receive a custom route, interactive map, 360° previews, and live landmark recognition without QR codes.</p>
          <div class="pills"><span class="pill">1h to Full Day</span><span class="pill">LRT / Walk / Taxi</span><span class="pill pill--mint">Free Web AR Access</span></div>
          <div><button class="btn btn--peach" id="indep">Start Questionnaire →</button></div>
        </div>
      </div>
    </div>`;
  $("#indepGuided", v).onclick = () => { track("mode_selected", { mode: "guided" }); go("#/guided"); };
  $("#indep", v).onclick = () => { track("mode_selected", { mode: "independent" }); go("#/quiz"); };
}

/* =========================================================
   Screen 03 — Questionnaire
   ========================================================= */
function Quiz(v) {
  const A = S.answers;
  const group = (key, opts, multi) => `<div class="pills" data-key="${key}" data-multi="${!!multi}">${opts.map(([val, lab]) => {
    const on = multi ? A[key].includes(val) : String(key === "hotel" ? (A.hotel || "") : A[key]) === String(val);
    return `<button class="chip-opt ${on ? (key === "hotel" && val === "" ? "is-lav" : "is-on") : ""}" data-val="${val}">${lab}</button>`;
  }).join("")}</div>`;
  v.innerHTML = `
    <div class="screen">
      ${head("Screen 03 • Step 1 of independent journey", "mint", "Tailor Your Astana Itinerary", "Tell us your schedule, interests, and budget preferences so our route engine can optimize stops and transport.")}
      <div class="grid2 stretch">
        <div class="card">
          <div class="q-label">1. Available Time Window</div>
          ${group("time", [["2", "1–2 Hours (Express)"], ["3-4", "3–4 Hours (Half-Day)"], ["full", "Full Day + Hotel Stay"]])}
          <div class="q-label">2. Primary Interests</div>
          ${group("interests", Object.entries(INTERESTS).map(([k, x]) => [k, x.label]), true)}
          <p class="small muted" style="margin-top:16px">* Includes optional lunch estimate (${tenge(COSTS.lunchPerPerson)}/person) & museum passes.</p>
        </div>
        <div class="card">
          <div class="q-label">3. Preferred Transportation</div>
          ${group("transport", [["foot", "Walking (Nurzhol Axis)"], ["lrt", `Astana LRT (${COSTS.lrtFare} ₸ / ride)`], ["taxi", "Private Taxi"]])}
          <div class="q-label">4. Group Size & Optional Overnight Hotel</div>
          ${group("group", [["2", "1–2 Travelers"], ["6", "Up to 6 Guests"]])}
          <div style="margin-top:10px">${group("hotel", [["", "No Hotel (Day Tour)"], ...HOTELS.map(h => [h.id, `${h.stars}★ ${h.name}`])])}</div>
          <div style="margin-top:26px"><button class="btn" id="gen">Generate Recommendations →</button></div>
        </div>
      </div>
    </div>`;
  $$("[data-key]", v).forEach(groupEl => {
    const key = groupEl.dataset.key, multi = groupEl.dataset.multi === "true";
    groupEl.addEventListener("click", e => {
      const b = e.target.closest(".chip-opt"); if (!b) return;
      const val = b.dataset.val;
      if (multi) {
        let arr = A[key].includes(val) ? A[key].filter(x => x !== val) : [...A[key], val];
        if (!arr.length) arr = [val];
        A[key] = arr;
      } else if (key === "group") A.group = +val;
      else if (key === "hotel") A.hotel = val || null;
      else A[key] = val;
      save();
      $$(".chip-opt", groupEl).forEach(o => {
        const on = multi ? A[key].includes(o.dataset.val) : String(key === "hotel" ? (A.hotel || "") : A[key]) === o.dataset.val;
        o.classList.toggle("is-on", on && !(key === "hotel" && o.dataset.val === ""));
        o.classList.toggle("is-lav", on && key === "hotel" && o.dataset.val === "");
      });
    });
  });
  $("#gen", v).onclick = () => {
    S.selected = recommend(S.answers).picked.map(x => x.l.id);
    save();
    track("questionnaire_completed", { time: A.time, interests: A.interests.join(","), transport: A.transport, group: A.group, hotel: A.hotel || "none" });
    go("#/recs");
  };
}

/* =========================================================
   Screen 04 — Personalized recommendations
   ========================================================= */
function Recs(v) {
  const A = S.answers;
  const { picked } = recommend(A);
  const sel = new Set(S.selected.length ? S.selected : picked.map(x => x.l.id));
  const tLabel = { "2": "1–2 hours", "3-4": "3–4 hours", "full": "full day" }[A.time];
  const trLabel = { foot: "walk", lrt: "LRT", taxi: "taxi" }[A.transport] || A.transport;
  const interests = A.interests.map(k => INTERESTS[k].label).join(" & ");
  v.innerHTML = `
    <div class="screen">
      ${head(`Screen 04 • Curated for you (${tLabel} • ${trLabel})`, "lav", "Recommended Astana Landmarks", `Matched to your preference for ${interests}.`)}
      <div class="grid3 stretch">${picked.map((x, i) => {
        const l = x.l, on = sel.has(l.id);
        return `
        <div class="card rec">
          ${photoHTML(l)}
          <div style="margin-top:16px"><span class="tag tag--${TAG_COLORS[i % 3]} tag--sm">${x.pct}% match • Stop ${pad2(i + 1)}</span></div>
          <h3>${short(l)}</h3>
          <p>${l.blurb || l.desc}</p>
          <div class="rec__foot"><span>${l.visitMin} min • ${ticketText(l)}</span>
            <button class="toggle-sel ${on ? "is-on" : ""}" data-id="${l.id}">${on ? "✓ Selected" : "+ Select"}</button></div>
        </div>`;
      }).join("") || `<p>No matches — try other interests.</p>`}</div>
      <div class="btn-row" style="justify-content:flex-end;margin-top:28px"><button class="btn" id="custom">Customize Attraction List →</button></div>
      <section class="section">
        <h2>Or take a ready-made route</h2>
        <div class="grid3 stretch">${PACKAGES.map((p, i) => pkgCard(p, i === 0 ? "Popular" : "", "2-day route — you can split it over two days")).join("")}</div>
      </section>
    </div>`;
  $$(".toggle-sel", v).forEach(b => b.onclick = () => {
    const id = b.dataset.id;
    sel.has(id) ? sel.delete(id) : sel.add(id);
    S.selected = [...sel]; save();
    b.classList.toggle("is-on", sel.has(id)); b.textContent = sel.has(id) ? "✓ Selected" : "+ Select";
  });
  $("#custom", v).onclick = () => { S.selected = [...sel]; save(); go("#/select"); };
  $$("[data-use]", v).forEach(b => b.onclick = () => startTour({ kind: "independent", packageId: b.dataset.use }, tourStopIds(PK[b.dataset.use])));
}

/* =========================================================
   Screen 05 — Attraction selection & add-ons
   ========================================================= */
function Select(v) {
  const sel = [...new Set(S.selected)];
  const draw = () => {
    const route = sel.length > 1 ? buildRoute(sel) : sel;
    const bud = tripBudget(route, { kind: "independent" });
    const centre = sel.length ? { lat: sel.reduce((s, id) => s + LM[id].lat, 0) / sel.length, lng: sel.reduce((s, id) => s + LM[id].lng, 0) / sel.length } : LM.baiterek;
    const rest = LANDMARKS.filter(l => !sel.includes(l.id) && !l.far).sort((a, b) => haversine(centre, a) - haversine(centre, b));
    const ext = (l) => `<div class="ext"><div><b>${l.name}</b><span>Ticket: ${l.ticket === 0 ? "free" : typeof l.ticket === "number" ? `${tenge(l.ticket)} / guest` : "on site"} • +${l.visitMin} min</span></div><button class="btn btn--mint" data-add="${l.id}">+ Add Stop</button></div>`;
    v.innerHTML = `
      <div class="screen">
        ${head("Screen 05 • Fine-tune your route & budget", "lav", "Manage Selected Attractions", "Add or remove landmarks before generating your turn-by-turn map and transit schedule.")}
        <div class="grid2">
          <div class="card">
            <h2>Active Itinerary (${sel.length} Landmark${sel.length === 1 ? "" : "s"})</h2>
            <div id="list">${route.map((id, i) => { const l = LM[id]; return `<div class="it-row"><div><b>${i + 1}. ${short(l)}</b> <span class="meta">• ${l.visitMin} min • ${l.recog ? "AR Ready" : "AR Story"}</span></div><button class="btn btn--remove" data-rm="${id}">− Remove</button></div>`; }).join("") || `<p>No landmarks yet — add stops on the right.</p>`}</div>
            <div style="margin-top:28px"><button class="btn" id="build" ${sel.length < 2 ? "disabled" : ""}>${sel.length < 2 ? "Select at least 2 places" : "Generate Interactive Route →"}</button></div>
          </div>
          <div class="card">
            <h2>Optional Nearby Extensions</h2>
            ${rest.slice(0, 3).map(ext).join("")}
            <details class="browse"><summary>Browse all places (${rest.length})</summary>${rest.slice(3).map(ext).join("")}</details>
            <div class="summary-box"><b>Estimated Trip Summary:</b> ${bud.durMin ? dur(bud.durMin) : "—"} • ${km(bud.plan.totalKm)} • ${bud.lrtRides ? `LRT Transit: ${bud.lrtRides} ride${bud.lrtRides > 1 ? "s" : ""} × ${COSTS.lrtFare} ₸ = ${tenge(bud.lrtPP)}` : S.answers.transport === "taxi" ? "Taxi between distant stops" : "Walking route"} • Tickets: ${tenge(bud.ticketsPP)} / guest${bud.unknownTickets ? ` (+${bud.unknownTickets} on site)` : ""}</div>
            <div style="margin-top:22px"><button class="btn btn--outline" id="gallery" ${sel.length ? "" : "disabled"}>Preview 360° Gallery</button></div>
          </div>
        </div>
      </div>`;
    $$("[data-rm]", v).forEach(b => b.onclick = () => { sel.splice(sel.indexOf(b.dataset.rm), 1); S.selected = [...sel]; save(); draw(); });
    $$("[data-add]", v).forEach(b => b.onclick = () => { sel.push(b.dataset.add); S.selected = [...sel]; save(); toast(`Added ${short(LM[b.dataset.add])}`); draw(); });
    $("#build", v).onclick = () => startTour({ kind: "independent" }, [...sel]);
    $("#gallery", v).onclick = () => go(`#/place/${route[0]}`);
  };
  draw();
}

/* ---------------- Leaflet helpers ---------------- */
function makeMap(elId) {
  const el = $("#" + elId);
  if (typeof L === "undefined") {
    el.innerHTML = `<div class="empty small">🗺️ The map could not load (no internet?).<br><button class="btn btn--sm" style="margin-top:10px" onclick="location.reload()">Retry</button></div>`;
    return null;
  }
  const m = L.map(elId, { zoomControl: false }).setView([51.12, 71.43], 12);
  const layer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 19 }).addTo(m);
  let shown = false, errors = 0;
  layer.on("tileerror", () => {
    if (shown || ++errors < 3) return;
    shown = true;
    const box = document.createElement("div");
    box.className = "map-error";
    box.innerHTML = `⚠️ Map tiles failed to load. Check your connection. <button class="btn btn--xs">Retry</button>`;
    el.parentElement.appendChild(box);
    box.querySelector("button").onclick = () => { box.remove(); shown = false; errors = 0; layer.redraw(); };
  });
  L.control.zoom({ position: "topright" }).addTo(m);
  later(() => m.invalidateSize(), 60);
  return m;
}
function pinIcon(kind, text) {
  const size = kind === "idle" ? 22 : 30;
  return L.divIcon({ className: "", html: `<div class="pin pin--${kind}"><span>${text}</span></div>`, iconSize: [size, size], iconAnchor: [size / 2, size], popupAnchor: [0, -size] });
}
function fitTo(latlngs) {
  if (!map || !latlngs.length) return;
  if (latlngs.length === 1) map.setView(latlngs[0], 15);
  else map.fitBounds(latlngs, { padding: [40, 40], maxZoom: 15 });
}
function tlRow(dot, body) {
  return `<div class="tl-item"><div class="tl-rail">${dot}<div class="tl-line"></div></div><div class="tl-body">${body}</div></div>`;
}

/* =========================================================
   Screen 06 — Interactive map & route
   ========================================================= */
function RouteMap(v) {
  if (!S.route.length) {
    v.innerHTML = `<div class="screen empty"><div class="big">🗺️</div><h1 class="title">No route yet</h1><p>Choose a mode to build or book a route.</p><div style="margin-top:18px"><a class="btn" href="#/mode">Start Tour →</a></div></div>`;
    return;
  }
  const guided = S.tour?.kind === "guided";
  const bud = tripBudget();
  const plan = bud.plan;
  const done = S.route.filter(id => S.visited[id]).length;
  const pct = Math.round(done / S.route.length * 100);
  const nxt = nextStop();
  const month = new Date().getMonth();
  const cold = month >= 10 || month <= 2;
  const indoorOnRoute = S.route.filter(id => LM[id].indoor).map(id => short(LM[id]));
  const startMin = S.startMin || START_MIN;
  const overBudget = !guided && !plan.pkg && plan.endMin && (plan.endMin - startMin) > TIME_BUDGET[S.answers.time] + 30;
  const transitText = plan.pkg ? plan.pkg.transport + (guided ? " (included)" : "") :
    S.answers.transport === "lrt" ? `Astana LRT (${COSTS.lrtFare} ₸/ride) + pedestrian boulevard` : S.answers.transport === "taxi" ? "Private taxi + short walks" : "Walking along the Nurzhol axis";

  let stopNo = 0;
  const tl = plan.items.map(it => {
    if (it.type === "day") return `<div class="day-sep"><b>${it.title}</b><span>${it.sub}</span></div>`;
    if (it.type === "meet") return tlRow(`<div class="tl-dot aux">🕘</div>`, `<div class="tl-card"><div class="tl-time">${it.time}</div><h3>${it.text}</h3><p class="small">${plan.pkg.meeting}</p></div>`);
    if (it.type === "leg") return `<div class="leg">${it.icon} <b>${it.label}</b> · ${km(it.d)} · ~${it.min} min</div>`;
    if (it.type === "lunch") {
      const z = LUNCH_ZONES[it.zone];
      return tlRow(`<div class="tl-dot aux">🍽️</div>`, `
        <div class="lunch-card">
          <div class="tl-time">${it.time} · Lunch break${guided ? " (included)" : ` · est. ${tenge(COSTS.lunchPerPerson)} / person`}</div>
          <h3 style="font-size:16px;margin:2px 0 4px">${z.name}</h3>
          ${lunchVenues(it).map(ven => `<div class="venue"><b>${ven.name}</b> · ${ven.type}<br>${ven.cuisine}<br>💳 ${ven.price} · 🕒 ${ven.hours} · 📍 ${ven.addr}</div>`).join("")}
          ${it.how ? `<div class="leg">${howIcon(it.how)} ${it.how}</div>` : ""}
        </div>`);
    }
    if (it.type === "lrt") {
      const doneLrt = S.awarded.lrt;
      return tlRow(`<div class="tl-dot aux">🚈</div>`, `
        <div class="lrt-card">
          <div class="tl-time">${it.time} · LRT ride & story card</div>
          <p class="small">${it.how || "Tarlan Astana light rail"} · Opened 16 May 2026 · 18 stations · fully driverless.</p>
          <div class="tl-actions"><button class="btn btn--xs ${doneLrt ? "btn--mint" : ""}" data-lrt ${doneLrt ? "disabled" : ""}>${doneLrt ? "✓ LRT bonus earned" : `I took the LRT · +${POINTS.lrt} ★`}</button></div>
        </div>`);
    }
    stopNo++;
    const l = LM[it.id], vis = S.visited[it.id], isNext = it.id === nxt;
    return tlRow(`<div class="tl-dot ${vis ? "visited" : isNext ? "next" : ""}">${vis ? "✓" : stopNo}</div>`, `
      ${it.how ? `<div class="leg" style="padding-top:0">${howIcon(it.how)} ${it.how}</div>` : ""}
      <div class="tl-card ${isNext ? "is-next" : ""} ${vis ? "is-visited" : ""}">
        <div class="tl-time">${it.time}${isNext ? " · NEXT STOP" : ""}${vis ? " · visited" : ""}</div>
        <h3>Pin ${pad2(stopNo)} • ${it.name || short(l)} <span class="small muted" style="font-weight:400">(${l.lat.toFixed(4)}° N, ${l.lng.toFixed(4)}° E)</span></h3>
        ${it.dur ? `<div class="small muted">${it.dur}</div>` : ""}
        <div class="chips" style="margin-top:6px">${chips(l)}${badges(l)}</div>
        <a class="link" href="#/place/${l.id}">Open Landmark Details & 360° →</a>
        <div class="tl-actions">
          <button class="btn btn--xs" data-ar="${l.id}">📷 AR scan</button>
          ${vis ? `<button class="btn btn--xs btn--mint" disabled>✓ Visited</button>` : `<button class="btn btn--xs btn--outline" data-visit="${l.id}">Mark visited</button>`}
        </div>
      </div>`);
  }).join("");

  v.innerHTML = `<div class="screen" id="routeRoot">
    ${head(guided ? "Screen 06 • Your guided route" : "Screen 06 • Live route navigation", "mint", "Interactive Astana Route Map", "")}
    <div class="grid2" style="grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)">
      <div class="mapcard map-wrap">
        <span class="mapcard__label">${plan.pkg ? plan.pkg.area : "Your route"} • ${km(plan.totalKm)}</span>
        <div id="routeMap" class="map"></div>
        <button class="map-fab" id="locate">◎ My location</button>
        <div class="map-legend"><span><i style="background:var(--ok)"></i>Visited</span><span><i style="background:#e0784f"></i>Next</span><span><i style="background:var(--navy)"></i>Planned</span></div>
      </div>
      <div class="card">
        <h2>Route Logistics & Transit</h2>
        <p>Click any map pin to inspect historical notes and 360° panoramas, or activate the AR Camera when you arrive on site.</p>
        <div style="margin-top:18px">
          <div class="inforow"><b>Total Route Distance:</b> ${km(plan.totalKm)}</div>
          <div class="inforow"><b>Estimated Duration:</b> ${plan.pkg ? plan.pkg.duration : dur(plan.endMin - startMin)}</div>
          <div class="inforow"><b>Recommended Transit:</b> ${transitText}</div>
        </div>
        <div class="progress">
          <div class="progress__row"><span><b>${done}/${S.route.length}</b> stops visited</span><span>${S.route.length - done} remaining</span></div>
          <div class="progress__bar"><i style="width:${pct}%"></i></div>
        </div>
        <div class="btn-row" style="margin-top:24px">
          <a class="btn btn--outline" href="#/place/${focusId()}">360° Panorama</a>
          <a class="btn btn--peach" href="#/ar/${focusId()}" id="openAr">Open AR Camera →</a>
        </div>
      </div>
    </div>

    <div class="grid2" style="margin-top:36px">
      <div>
        <h2 class="h2">${plan.pkg ? "Predefined route" : "Your generated route"}${plan.endMin ? ` · ${fmt(startMin)}–${fmt(plan.endMin)}` : ""}</h2>
        ${!plan.pkg ? `<div class="start-row" style="margin-bottom:14px"><label for="startAt">🕘 Start at</label><select id="startAt">${Array.from({ length: 15 }, (_, i) => 8 * 60 + i * 30).map(m => `<option value="${m}" ${m === startMin ? "selected" : ""}>${fmt(m)}</option>`).join("")}</select><span class="small muted">All times update automatically</span></div>` : ""}
        <div class="timeline">${tl}</div>
      </div>
      <div class="stack">
        ${nxt && !S.settings.hideSteps ? `<div class="howto" id="howto">
          <div class="howto__head"><b>What to do now</b><button class="linklike small" id="hideHowto">Got it, hide</button></div>
          <ol>
            <li><b>Go:</b> tap <b>Navigate</b> to walk to <b>${short(LM[nxt])}</b>.</li>
            <li><b>Scan:</b> at the place tap <b>📷 AR scan</b> and point the camera at it.</li>
            <li><b>Play:</b> answer the quiz to earn ★ and collect a stamp.</li>
          </ol></div>` : ""}
        ${nxt ? `<div class="nav-card" id="navCard"></div>` : `<div class="alert alert--mint"><span class="ic">🏆</span><div>All stops visited — see your summary.</div></div>`}
        ${!storageOK ? `<div class="alert alert--warn"><span class="ic">⚠️</span><div>Progress can't be saved in this browser (private mode?). Keep this tab open.</div></div>` : ""}
        ${guided ? `<div class="alert"><span class="ic">🧑‍🏫</span><div><b>${GUIDE.name}</b> leads the route and tells the stories. Use the app for AR scans and mini-tasks (${POINTS.quest} ★ each).</div></div>` : ""}
        ${overBudget ? `<div class="alert alert--warn"><span class="ic">⏳</span><div>This route takes about ${dur(plan.endMin - startMin)} — longer than your time. Remove a stop or change transport.</div></div>` : ""}
        <details class="tips"><summary>💡 Tips for today</summary><ul>
          ${plan.pkg && !guided ? `<li>Ready-made route: <b>${plan.pkg.title}</b> (${plan.pkg.duration}). Stops follow a fixed order.</li>` : ""}
          ${cold ? `<li>❄️ Cold season: ${indoorOnRoute.length ? `warm up at ${indoorOnRoute.join(", ")}.` : "add an indoor stop such as the National Museum, Nur-Alem or Mega Silk Way."}${plan.pkg?.coldSwap ? ` ${plan.pkg.coldSwap}` : ""}</li>` : ""}
          <li>🚸 Cross only at marked crossings or underpasses.</li>
          <li>📞 Need help? <a href="#/contact">Contact support</a> · Emergency <a href="tel:112">112</a></li>
        </ul></details>
        <div class="btn-row">
          ${!guided && !plan.pkg ? `<button class="btn btn--outline" id="edit">Edit places</button>` : ""}
          <button class="btn" id="finish">Finish · Route summary →</button>
        </div>
      </div>
    </div>
  </div>`;

  map = makeMap("routeMap");
  if (map) {
    const pts = S.route.map(id => [LM[id].lat, LM[id].lng]);
    L.polyline(pts, { color: "#2b2d42", weight: 4, opacity: .85, dashArray: "8 8" }).addTo(map);
    LANDMARKS.filter(l => !S.route.includes(l.id)).forEach(l => {
      L.marker([l.lat, l.lng], { icon: pinIcon("idle", l.n), opacity: .7 }).addTo(map)
        .bindPopup(`<b>${l.emoji} ${l.name}</b><div class="popup-actions"><button onclick="location.hash='#/place/${l.id}'">Details & 360°</button></div>`);
    });
    S.route.forEach((id, i) => {
      const l = LM[id], kind = S.visited[id] ? "visited" : id === nxt ? "next" : "route";
      L.marker([l.lat, l.lng], { icon: pinIcon(kind, S.visited[id] ? "✓" : i + 1), zIndexOffset: 1000 }).addTo(map)
        .bindPopup(`<b>Pin ${pad2(i + 1)} • ${short(l)}</b><div class="small">${S.visited[id] ? "Visited ✓" : "Not visited yet"}</div>
          <div class="popup-actions"><button onclick="location.hash='#/place/${id}'">Details & 360°</button><button class="alt" onclick="location.hash='#/ar/${id}'">AR camera</button></div>`);
    });
    plan.items.filter(it => it.type === "lunch").forEach(it => {
      const z = LUNCH_ZONES[it.zone];
      L.marker([z.lat, z.lng], { icon: pinIcon("lunch", "🍽") }).addTo(map).bindPopup(`<b>${z.name}</b><div class="small">${lunchVenues(it).map(x => x.name).join(" · ")}</div>`);
    });
    fitTo(pts);
  }
  if (nxt) Navigator($("#navCard", v), LM[nxt]);

  $("#routeRoot", v).addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.ar) go(`#/ar/${t.dataset.ar}`);
    else if (t.dataset.visit) { markVisited(t.dataset.visit); router(); }
    else if (t.hasAttribute("data-lrt")) { award("lrt", POINTS.lrt, "LRT leg bonus"); router(); }
  });
  $("#finish", v).onclick = () => go("#/summary");
  const edit = $("#edit", v); if (edit) edit.onclick = () => { S.selected = [...S.route]; save(); go("#/select"); };
  $("#locate", v).onclick = () => locateMe();
  const hh = $("#hideHowto", v); if (hh) hh.onclick = () => { S.settings.hideSteps = true; save(); $("#howto", v).remove(); };
  const sa = $("#startAt", v); if (sa) sa.onchange = () => { S.startMin = +sa.value; save(); toast(`Start time: ${fmt(S.startMin)}`); router(); };
}

let meMarker = null;
function showMe(p) {
  if (!map) return;
  const ll = [p.lat, p.lng];
  if (meMarker && map.hasLayer(meMarker)) meMarker.setLatLng(ll);
  else meMarker = L.marker(ll, { icon: L.divIcon({ className: "", html: `<div class="me-dot"></div>`, iconSize: [16, 16] }), zIndexOffset: 2000 }).addTo(map);
}
function Navigator(box, target) {
  let heading = null;
  const idle = () => {
    box.innerHTML = `<div class="nav-row"><div class="nav-arrow">🧭</div>
      <div style="flex:1"><div class="tl-time">NEXT STOP</div><b>${short(target)}</b></div>
      <button class="btn btn--sm" id="navGo">Navigate</button></div>`;
    $("#navGo", box).onclick = start;
  };
  const start = () => {
    box.innerHTML = `<div class="nav-row"><div class="nav-arrow spin">◌</div><div style="flex:1"><b>Finding your location…</b><div class="small muted">Allow location access if asked</div></div></div>`;
    startHeading(h => { heading = h; });
    watchPosition(onPos, onErr, target, true);
  };
  const onPos = (p) => {
    showMe(p);
    const d = haversine(p, target) * 1000;
    const br = bearing(p, target);
    const rot = (heading != null ? br - heading : br) - 90;
    if (d <= ARRIVE_M) {
      stopGeo();
      box.innerHTML = `<div class="nav-row"><div class="nav-arrow ok">✓</div><div style="flex:1"><b>You've arrived at ${short(target)}</b><div class="small muted">Open the AR camera to complete the stop</div></div>
        <a class="btn btn--sm btn--peach" href="#/ar/${target.id}">AR camera</a></div>`;
      return;
    }
    const eta = Math.max(1, Math.round(d * 1.3 / 1000 / 4.5 * 60));
    box.innerHTML = `
      <div class="nav-row">
        <div class="nav-arrow"><span style="transform:rotate(${rot}deg)">➤</span></div>
        <div style="flex:1"><div class="tl-time">TO ${esc(short(target)).toUpperCase()}</div>
          <b>${km(d / 1000)} · ~${eta} min walk</b>
          <div class="small muted">Head ${compass(br)}${heading == null ? " (compass off — arrow points north-up)" : ""}${p.acc > MAX_GPS_ACC_M ? ` · weak GPS ±${Math.round(p.acc)} m` : ""}</div></div>
      </div>
      <div class="btn-row" style="margin-top:10px">
        <a class="btn btn--xs btn--outline" target="_blank" rel="noopener" href="${mapsLink(target)}">Google Maps</a>
        <a class="btn btn--xs btn--outline" target="_blank" rel="noopener" href="${gisLink(target)}">2GIS</a>
        <button class="btn btn--xs" id="navStop">Stop</button>
      </div>`;
    $("#navStop", box).onclick = () => { stopGeo(); stopHeading(); idle(); };
  };
  const onErr = (e) => {
    const [t, x] = geoErrText(e);
    box.innerHTML = `<div class="nav-row"><div class="nav-arrow warn">!</div><div style="flex:1"><b>${t}</b><div class="small muted">${x}</div></div></div>
      <div class="btn-row" style="margin-top:10px"><button class="btn btn--xs" id="navRetry">Retry</button>
      <a class="btn btn--xs btn--outline" target="_blank" rel="noopener" href="${mapsLink(target)}">Open in Google Maps</a></div>`;
    $("#navRetry", box).onclick = start;
  };
  idle();
}
function locateMe() {
  const target = LM[nextStop()] || LM[S.route[0]];
  watchPosition(p => {
    stopGeo(); showMe(p); if (map) map.setView([p.lat, p.lng], 15);
    const near = LANDMARKS.map(l => ({ l, d: haversine(p, l) })).sort((a, b) => a.d - b.d)[0];
    toast(`Nearest: ${short(near.l)} · ${km(near.d)}`);
  }, e => toast(geoErrText(e)[0]), target);
}

/* =========================================================
   Screen 07 — Attraction details & 360° panorama
   ========================================================= */
function Place(v, id) {
  const l = LM[id];
  if (!l) return go("#/home");
  const inRoute = S.route.includes(id), vis = S.visited[id], q = S.quest[id];
  const zone = l.zone ? LUNCH_ZONES[l.zone] : null;
  const img = l.pano || l.photo;
  const spots = l.facts.slice(0, 3).map((f, i) => ({ x: [28, 58, 82][i], y: [38, 62, 30][i], text: f }));
  v.innerHTML = `
    <div class="screen">
      ${head("Screen 07 • Landmark monograph & 360° view", "peach", `${short(l)} — Architecture & 360°`, "")}
      <div class="grid2">
        <div class="card" style="padding:18px">
          <div class="pano ${img ? "" : "pano--ph"}" id="pano" style="${img ? `background-image:url('${img}')` : phBg(l)}" role="img" aria-label="Panoramic view of ${esc(l.name)}">
            ${img ? "" : l.emoji}
            <span class="pano__label">⟳ ${img ? "Interactive panoramic view" : "Panoramic preview"} • drag to rotate</span>
            ${spots.map((s, i) => `<div class="hotspot" data-x="${s.x}" style="left:${s.x}%;top:${s.y}%"><button aria-label="Fact ${i + 1}"></button><span>${esc(s.text)}</span></div>`).join("")}
          </div>
          <div class="pano-foot"><span>📍 ${l.address}</span><span>${l.hours} • Ticket: ${ticketText(l)}</span></div>
        </div>
        <div class="card">
          <h2>${l.monoTitle || `About ${short(l)}`}</h2>
          <p>${l.desc}</p>
          <div class="trigger">${l.recog
            ? `<b>AR Trigger Ready:</b> Stand at the scan spot (${l.recog.spot}) and point your phone camera to unlock the AR story without a QR code.`
            : `<b>AR Story:</b> ${l.ar}`}</div>
          <div class="btn-row">
            <button class="btn" id="ar">Launch Live AR Camera →</button>
            ${vis ? `<span class="pill pill--mint">✓ Visited</span>` : `<button class="btn btn--outline btn--sm" id="visit">Mark as visited</button>`}
          </div>
          <div class="btn-row" style="margin-top:14px">
            <a class="link" target="_blank" rel="noopener" href="${mapsLink(l.recog ? l.recog.scan : l)}">🧭 Directions</a>
            ${!inRoute && S.route.length && S.tour?.kind === "independent" && !S.tour.packageId ? `<button class="linklike small" id="add">+ Add to my route</button>` : ""}
            ${q ? `<span class="small muted">Quiz ${q.correct ? "✓ correct" : "tried"}</span>` : ""}
          </div>
        </div>
      </div>
      <div class="grid2 section">
        <div class="card"><h2>Historical facts</h2><ul class="facts">${l.facts.map(f => `<li>${f}</li>`).join("")}</ul>
          <div class="chips" style="margin-top:14px">${chips(l, 3)}${badges(l)}</div></div>
        ${zone ? `<div class="card"><h2>Lunch nearby · ${zone.name}</h2>${zone.venues.map(ven => `<div class="venue" style="border-top-color:var(--line-2)"><b>${ven.name}</b> · ${ven.type}<br>${ven.cuisine}<br>${ven.price} · ${ven.hours} · ${km(pathKm(l, zone))} away</div>`).join("")}</div>`
               : `<div class="card"><h2>Plan your visit</h2><p>Recommended visit: ~${l.visitMin} min. ${l.indoor ? "Indoor — a good warm-up stop." : "Mostly outdoors — dress for the weather."}</p></div>`}
      </div>
    </div>`;
  // drag-to-rotate panorama with hotspots
  const pano = $("#pano", v);
  let x0 = null, off = 0;
  const apply = () => {
    pano.style.backgroundPosition = `${off}px center`;
    $$(".hotspot", pano).forEach(h => {
      const w = pano.clientWidth, base = (+h.dataset.x / 100) * w;
      h.style.left = `${(((base + off) % (w * 1.4)) + w * 1.4) % (w * 1.4) - w * 0.2}px`;
    });
  };
  pano.addEventListener("pointerdown", e => { if (e.target.closest(".hotspot")) return; x0 = e.clientX; pano.classList.add("is-drag"); pano.setPointerCapture(e.pointerId); });
  pano.addEventListener("pointermove", e => { if (x0 === null) return; off += e.clientX - x0; x0 = e.clientX; apply(); });
  const end = () => { x0 = null; pano.classList.remove("is-drag"); };
  pano.addEventListener("pointerup", end); pano.addEventListener("pointercancel", end);
  $$(".hotspot button", pano).forEach(b => b.onclick = () => { const h = b.parentElement; const open = h.classList.contains("is-open"); $$(".hotspot", pano).forEach(x => x.classList.remove("is-open")); if (!open) h.classList.add("is-open"); });
  $("#ar", v).onclick = () => go(`#/ar/${id}`);
  const vb = $("#visit", v); if (vb) vb.onclick = () => { markVisited(id); router(); };
  const ab = $("#add", v); if (ab) ab.onclick = () => { S.route = buildRoute([...S.route, id]); save(); toast("Added — route re-ordered"); go("#/map"); };
}

/* =========================================================
   Screen 08 — AR camera & landmark recognition
   GPS geofence (+ compass where available) for landmarks with a scan spot.
   Every failure explains the reason and offers Retry, Skip scan and
   Switch Landmark (manual override) so the tour is never blocked.
   ========================================================= */
function AR(v, id) {
  const l = LM[id];
  if (!l) return go("#/home");
  const R = l.recog;
  const chapter = S.route.includes(id) ? S.route.indexOf(id) + 1 : 1;
  const img = l.photo || l.pano;
  v.innerHTML = `
    <div class="screen">
      <div class="ar-head">
        <div><span class="tag tag--mint">Screen 08 • QR-free AR</span><h1 class="title ar-title" style="margin-top:18px">Live Landmark Recognition</h1></div>
        <button class="ar-back" id="close">← Back</button>
      </div>
      <div class="arcard">
        <video id="cam" playsinline muted autoplay style="display:none"></video>
        <div class="ar-fallback" id="fallback" style="${img ? `background-image:url('${img}')` : phBg(l)}">${img ? "" : l.emoji}</div>
        <div class="ar-status" id="arStatus">Aim at ${esc(short(l))}</div>
        <div class="ar-mode" id="arMode">Starting camera…</div>
        <div class="ar-banner" id="camBanner" hidden></div>
        <div class="reticle" id="reticle"><i></i><i></i><i></i><i></i><div class="scanline"></div></div>
        <div class="ar-turn" id="arTurn" hidden>➤</div>
        <div class="ar-hint" id="hint"></div>
        <div class="ar-object" id="arObj"><div class="emoji3d">${l.emoji}</div><div class="ring"></div></div>
        <div class="ar-panel" id="arBottom"></div>
      </div>
    </div>`;

  const video = $("#cam", v), modeEl = $("#arMode", v), hint = $("#hint", v), ret = $("#reticle", v), bottom = $("#arBottom", v), status = $("#arStatus", v);
  let usingCamera = false, pos = null, posErr = null, heading = null, scanTimer = null, revealed = false;
  const setStatus = (text, cls = "") => { status.textContent = text; status.className = `ar-status ${cls}`; };

  const camBanner = (msg) => {
    const b = $("#camBanner", v);
    if (!msg) { b.hidden = true; return; }
    b.hidden = false;
    b.innerHTML = `<span>📷 ${msg}</span><button class="btn btn--xs btn--white" id="camRetry">Retry</button>`;
    $("#camRetry", v).onclick = startCamera;
  };
  async function startCamera() {
    modeEl.textContent = "Starting camera…";
    try {
      if (S.settings.testMode && S.settings.sim === "camDenied") throw Object.assign(new Error("simulated"), { name: "NotAllowedError" });
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error("no API"), { name: "NotSupportedError" });
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
      if (!document.body.contains(video)) { stream.getTracks().forEach(t => t.stop()); return; }
      camStream = stream; video.srcObject = stream; video.style.display = "block";
      $("#fallback", v).style.display = "none"; usingCamera = true;
      modeEl.textContent = `Live camera • No QR Code Required • GPS${R ? " + Compass" : ""} Active`;
      camBanner(null); R ? liveHint() : renderSteps(null);
    } catch (e) {
      if (!document.body.contains(video)) return;
      usingCamera = false; video.style.display = "none"; $("#fallback", v).style.display = "grid";
      modeEl.textContent = "Camera off • preview image";
      camBanner(e.name === "NotAllowedError" || e.name === "SecurityError"
        ? "Camera access is blocked. Allow it in the browser settings, then tap Retry."
        : e.name === "NotFoundError" ? "No camera found on this device." : "Camera needs HTTPS or a supported browser.");
    }
  }
  startCamera();

  function evaluate() {
    if (posErr) { const [t, x] = geoErrText(posErr); return { ok: false, kind: "gps", t, x }; }
    if (!pos) return { ok: false, kind: "wait", t: "Finding your location…", x: "Hold on a few seconds." };
    if (pos.acc > MAX_GPS_ACC_M) return { ok: false, kind: "weak", t: `Weak GPS signal (±${Math.round(pos.acc)} m)`, x: "Move to an open space away from tall buildings, then retry." };
    const d = haversine(pos, R.scan) * 1000;
    if (d > R.radius) return { ok: false, kind: "far", t: `You are ${km(d / 1000)} from the scan spot`, x: `Go to: ${R.spot}.` };
    if (heading != null) {
      const diff = ((bearing(pos, l) - heading + 540) % 360) - 180;
      if (Math.abs(diff) > R.headingTol) return { ok: false, kind: "turn", t: `Turn ${diff > 0 ? "right" : "left"} ~${Math.round(Math.abs(diff))}°`, x: `Point the camera at ${l.name}.`, diff };
    }
    return { ok: true };
  }
  function renderSteps(r) {
    const el = $("#arSteps", v); if (!el || revealed) return;
    const atSpot = !R || (r && (r.ok || r.kind === "turn"));
    const spotText = !R ? "Stand in front of the landmark" : atSpot ? "You are at the scan spot" : r && (r.kind === "far" || r.kind === "gps" || r.kind === "weak") ? r.t : "Go to the scan spot";
    el.innerHTML = `
      <li class="${atSpot ? "done" : "now"}"><span>${atSpot ? "✓" : "1"}</span>${spotText}</li>
      <li class="${usingCamera ? "done" : atSpot ? "now" : ""}"><span>${usingCamera ? "✓" : "2"}</span>${usingCamera ? "Camera is on" : "Allow the camera (or continue without it)"}</li>
      <li class="${atSpot ? "now" : ""}"><span>3</span>Point at ${esc(short(l))} and tap <b>&nbsp;Scan landmark</b></li>`;
  }
  function liveHint() {
    if (revealed || scanTimer) return;
    const r = evaluate(), turn = $("#arTurn", v);
    renderSteps(r);
    turn.hidden = r.kind !== "turn";
    if (r.kind === "turn") turn.style.transform = `translate(-50%,-50%) rotate(${r.diff > 0 ? 0 : 180}deg)`;
    hint.innerHTML = r.ok ? `✅ Ready — tap <b>Scan</b>` : `<b>${r.t}</b><br><span class="small">${r.x}</span>`;
    setStatus(r.ok ? `Ready to scan ${short(l)}` : `Aim at ${short(l)}`);
  }
  const startLocation = () => {
    posErr = null; pos = null;
    if (R) { watchPosition(p => { pos = p; posErr = null; liveHint(); }, e => { posErr = e; liveHint(); }, R.scan); liveHint(); }
  };

  const intro = () => {
    bottom.innerHTML = `
      <span class="tag tag--lav tag--sm">Step by step</span>
      <h3>Point your camera at ${esc(short(l))}</h3>
      <p>${R ? "This landmark is recognised by your location at the scan spot — no QR code needed." : "Recognition for this stop is a guided scan — follow the steps below."}</p>
      <ol class="ar-steps" id="arSteps"></ol>
      <div class="btn-row">
        <button class="btn" id="scan">◉ Scan landmark</button>
        <button class="btn btn--outline" id="skip">Skip scan</button>
        <button class="btn btn--outline" data-switch>Switch Landmark</button>
      </div>`;
    $("#skip", v).onclick = () => reveal(true);
    $("#scan", v).onclick = scan;
    R ? liveHint() : renderSteps(null);
  };
  if (R) startLocation();
  else hint.innerHTML = `Point your camera at <b>${esc(short(l))}</b>`;
  intro();
  $("#close", v).onclick = () => goBack(S.route.length ? "#/map" : `#/place/${id}`);
  $(".arcard", v).addEventListener("click", e => { if (e.target.closest("[data-switch]")) switchLandmark(id); });

  async function scan() {
    if (R && !orientHandler) await startHeading(h => { heading = h; liveHint(); });
    ret.classList.remove("found"); ret.classList.add("scanning");
    hint.innerHTML = "Scanning… hold steady";
    setStatus(`Scanning ${short(l)}…`, "is-scanning");
    bottom.innerHTML = `<span class="tag tag--peach tag--sm">Scanning</span><h3>Hold steady…</h3><p>Checking your position${R ? " and direction" : ""}.</p>
      <div class="btn-row"><button class="btn btn--outline" id="cancel">Cancel</button></div>`;
    $("#cancel", v).onclick = () => { stopTimer(scanTimer); scanTimer = null; ret.classList.remove("scanning"); intro(); };
    const t0 = Date.now();
    if (!R) { scanTimer = later(() => { scanTimer = null; toast("Landmark recognised ✓"); reveal(false); }, 1900); return; }
    scanTimer = every(() => {
      const r = evaluate();
      if (r.ok && Date.now() - t0 > 1500) { stopTimer(scanTimer); scanTimer = null; toast("Landmark recognised ✓"); reveal(false); }
      else if (!r.ok && (r.kind === "gps" || Date.now() - t0 > SCAN_TIMEOUT_MS)) { stopTimer(scanTimer); scanTimer = null; fail(r); }
    }, 500);
  }
  function fail(r) {
    ret.classList.remove("scanning");
    hint.innerHTML = "";
    setStatus("Not recognised yet", "is-fail");
    bottom.innerHTML = `
      <div class="tl-time" style="color:var(--red)">COULD NOT RECOGNISE ${esc(short(l)).toUpperCase()}</div>
      <h3>${r.kind === "wait" ? "No location signal yet" : r.t}</h3>
      <p>${r.x} You can also choose your current stop manually.</p>
      <div class="btn-row">
        <button class="btn" id="retry">Retry</button>
        ${r.kind === "far" ? `<a class="btn btn--outline" target="_blank" rel="noopener" href="${mapsLink(R.scan)}">Navigate</a>` : ""}
        <button class="btn btn--outline" id="skip2">Skip scan</button>
        <button class="btn btn--outline" data-switch>Switch Landmark</button>
      </div>`;
    $("#skip2", v).onclick = () => reveal(true);
    $("#retry", v).onclick = () => { if (r.kind === "gps") startLocation(); intro(); scan(); };
  }
  function reveal(skipped) {
    revealed = true; stopGeo();
    $("#arTurn", v).hidden = true;
    ret.classList.remove("scanning"); ret.classList.add("found");
    setStatus(skipped ? `Story unlocked: ${short(l)}` : `✓ Landmark recognized: ${short(l)}${R ? " (GPS verified)" : ""}`);
    later(() => { ret.style.display = "none"; hint.style.display = "none"; $("#arObj", v).classList.add("show"); }, skipped ? 0 : 350);
    track("ar_unlocked", { id, skipped });
    showStory(skipped);
  }
  function showStory(skipped) {
    const nx = S.route.find(x => !S.visited[x] && x !== id);
    bottom.innerHTML = `
      <span class="tag tag--lav tag--sm">Interactive AR story • Chapter ${pad2(chapter)}</span>
      ${skipped ? `<div class="small muted" style="margin-top:8px">Scan skipped — you still get the story, the quiz and the stamp.</div>` : ""}
      <h3>${l.arTitle || `The Story of ${short(l)}`}</h3>
      <p>${l.ar}</p>
      <p class="small challenge">📸 <b>Photo challenge:</b> take an AR photo with ${esc(short(l))} (+5 ★)</p>
      <div class="btn-row">
        <button class="btn" id="quest">${S.quest[id] ? "Quiz done ✓" : `Take the quiz · ${POINTS.quest} ★`}</button>
        ${S.route.includes(id) ? `<button class="btn btn--outline" id="markDone">${nx ? "Mark Visited & Next Stop →" : "Mark Visited & Complete Tour →"}</button>` : ""}
        <button class="btn btn--outline" id="photo">📸 Take AR photo</button>
        <button class="btn btn--outline" data-switch>Switch Landmark</button>
      </div>`;
    $("#photo", v).onclick = (e) => takePhoto(video, usingCamera, l, e.currentTarget);
    $("#quest", v).onclick = () => S.quest[id] ? finishStop() : showQuest();
    const md = $("#markDone", v);
    if (md) md.onclick = () => { markVisited(id, true); const n = nextStop(); n ? go(`#/place/${n}`) : go("#/summary"); };
  }
  function showQuest() {
    const q = l.quest;
    bottom.innerHTML = `
      <span class="tag tag--peach tag--sm">Mini-quiz · ${esc(short(l))}</span>
      <h3>${q.q}</h3>
      ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${o}</button>`).join("")}`;
    $$(".quiz-opt", v).forEach(b => b.onclick = () => {
      const i = +b.dataset.i, ok = i === q.a;
      $$(".quiz-opt", v).forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add("right"); else if (j === i) x.classList.add("wrong"); });
      S.quest[id] = { correct: ok, at: Date.now() }; save();
      track("quiz_answered", { id, correct: ok });
      ok ? award(`quest:${id}`, POINTS.quest, "Correct answer!") : award(`quest:${id}`, POINTS.questTry, "Nice try");
      later(finishStop, 1300);
    });
  }
  function finishStop() {
    const wasVisited = S.visited[id];
    if (S.route.includes(id)) markVisited(id, true);
    const nx = nextStop();
    bottom.innerHTML = `
      <span class="tag tag--mint tag--sm">${S.quest[id]?.correct ? "Correct!" : "Well done"}</span>
      <h3>${S.route.includes(id) ? (wasVisited ? "Already visited" : "Stop completed!") : "Quiz completed!"}</h3>
      ${S.route.includes(id) ? `<div class="stamp stamp--big"><span>${l.emoji}</span><small>Stamp collected</small></div>` : ""}
      <p>You have <b>${S.points} ★</b>${nx ? ` · next: ${short(LM[nx])}` : S.route.length ? " · route complete!" : ""}. ${storageOK ? "Progress saved ✓" : "⚠️ Progress not saved (storage blocked)"}</p>
      <div class="btn-row">
        ${nx ? `<button class="btn" id="toNext">Next stop →</button>` : S.route.length ? `<button class="btn" id="toSum">Complete Tour · Summary →</button>` : ""}
        <button class="btn btn--outline" id="toMap">${S.route.length ? "Back to map" : "Back"}</button>
      </div>`;
    $("#toMap", v).onclick = () => S.route.length ? go("#/map") : goBack(`#/place/${id}`);
    const tn = $("#toNext", v); if (tn) tn.onclick = () => go(`#/place/${nx}`);
    const ts = $("#toSum", v); if (ts) ts.onclick = () => go("#/summary");
  }
}
/* Manual override: pick the current stop without blocking the tour */
function switchLandmark(currentId) {
  const ids = S.route.length ? S.route : LANDMARKS.filter(l => l.recog || l.photo).map(l => l.id);
  const m = document.createElement("div");
  m.className = "modal";
  m.innerHTML = `<div class="modal__box" role="dialog" aria-label="Switch landmark">
    <h3>Switch Landmark</h3><p class="small">Choose the stop you are at now.</p>
    ${ids.map(x => `<button class="pick" data-pick="${x}"><span>${LM[x].emoji}</span><span style="flex:1">${short(LM[x])}${x === currentId ? " (current)" : ""}</span>${S.visited[x] ? "✓" : ""}</button>`).join("")}
    <div class="btn-row" style="margin-top:16px"><button class="btn btn--outline btn--sm" data-close>Cancel</button></div></div>`;
  document.body.appendChild(m);
  m.addEventListener("click", e => {
    const p = e.target.closest("[data-pick]");
    if (p) { m.remove(); track("landmark_switched", { from: currentId, to: p.dataset.pick }); go(`#/ar/${p.dataset.pick}`); }
    else if (e.target === m || e.target.closest("[data-close]")) m.remove();
  });
}
function takePhoto(video, usingCamera, l, btn) {
  btnLoading(btn, true);
  const draw = (bg) => {
    try {
      const c = document.createElement("canvas");
      const w = usingCamera && video.videoWidth ? video.videoWidth : 1080;
      const h = usingCamera && video.videoHeight ? video.videoHeight : 1440;
      c.width = w; c.height = h;
      const g = c.getContext("2d");
      if (usingCamera) g.drawImage(video, 0, 0, w, h);
      else if (bg) { const s = Math.max(w / bg.width, h / bg.height); g.drawImage(bg, (w - bg.width * s) / 2, (h - bg.height * s) / 2, bg.width * s, bg.height * s); }
      else { g.fillStyle = "#2b2d42"; g.fillRect(0, 0, w, h); }
      g.font = `${Math.round(w * .2)}px serif`; g.textAlign = "center"; g.fillText(l.emoji, w / 2, h * .42);
      g.fillStyle = "rgba(43,45,66,.88)"; g.fillRect(0, h - h * .12, w, h * .12);
      g.fillStyle = "#faf7ff"; g.font = `600 ${Math.round(w * .042)}px "Playfair Display", serif`;
      g.fillText(`${short(l)} · Astana Self-Guided AR Tour`, w / 2, h - h * .05);
      const a = document.createElement("a");
      a.download = `astana-ar-${l.id}.png`; a.href = c.toDataURL("image/png"); a.click();
      award(`photo:${l.id}`, 5, "Photo challenge");
      btnLoading(btn, false);
    } catch (e) { btnError(btn); toast("Could not save the photo — try again"); }
  };
  const src = l.photo || l.pano;
  if (!usingCamera && src) { const im = new Image(); im.onload = () => draw(im); im.onerror = () => draw(null); im.src = src; }
  else draw(null);
}

/* =========================================================
   Screen 09 — Dependent guided tour
   ========================================================= */
const BOOKING_RULES = {
  name: (x) => x.trim().length >= 2 || "Enter the traveller's name",
  phone: (x) => /^(\+?7|8)\d{10}$/.test(x.replace(/[\s()-]/g, "")) || "Enter a Kazakhstan number: +7 7XX XXX XX XX",
  email: (x) => !x.trim() || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.trim()) || "Check the email format",
};
const iso = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const statusChip = (b) => b.status === "cancelled" ? `<span class="chip badge-warn">Cancelled</span>` : `<span class="chip badge-ok">Confirmed</span>`;

function Guided(v, pid) {
  const p = PK[pid] || PACKAGES[0];
  const mine = [...S.bookings].reverse();
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  if (p.noMondays && tomorrow.getDay() === 1) tomorrow.setDate(tomorrow.getDate() + 1);
  const row = (label, fn) => `<tr><th scope="row">${label}</th>${PACKAGES.map(x => `<td>${fn(x)}</td>`).join("")}</tr>`;
  const lunchByDay = (x) => x.days.map((d, i) => `Day ${i + 1}: ${x.timeline.filter(it => it.day === i + 1 && it.type === "lunch").map(it => lunchVenues(it).map(y => y.name).join(" / ")).join("")}`).join("<br>");
  v.innerHTML = `
    <div class="screen">
      ${head("Screen 09 • Mode 1: Certified local guide & fixed route", "lav", `Dependent Guided Tour — ${p.title}`, `${p.desc.split(". ")[0]}. Fixed route (non-modifiable) for seamless group logistics.`)}
      <div class="tabs" role="tablist">${PACKAGES.map(x => `<a href="#/guided/${x.id}" class="${x.id === p.id ? "is-on" : ""}" role="tab">${x.title}</a>`).join("")}</div>
      <div class="grid3 stretch">
        <div class="card">
          <img class="guide-photo" src="${GUIDE.photo}" alt="${esc(GUIDE.name)}">
          <div style="margin-top:16px"><span class="tag tag--mint tag--sm">Lead cultural guide</span></div>
          <h3>${GUIDE.name}</h3>
          <p>${GUIDE.background} ${GUIDE.experience}. Languages: ${GUIDE.languages.join(" / ")}.</p>
          <p class="small" style="margin-top:8px"><b>Capacity: 1–${GROUP_MAX} guests / guide</b></p>
        </div>
        <div class="card">
          <span class="tag tag--peach tag--sm">Fixed ${p.duration.replace(" · ", ", ")} route</span>
          <h2 style="margin-top:16px">Predefined Landmarks</h2>
          ${p.days.map((d, i) => `<div class="lm-day">Day ${i + 1}</div>${p.timeline.filter(it => it.day === i + 1 && it.type === "stop").map((it, j) => `<div class="lm-row"><b>${pad2(j + 1)}. ${it.name || short(LM[it.id])}</b> <span>${it.t}${it.dur ? ` · ${it.dur}` : ""}</span></div>`).join("")}`).join("")}
          <p class="small muted" style="margin-top:14px">* Minibus transfers between stops and lunch on both days are included.</p>
        </div>
        <div class="card card--tint-lav">
          <span class="tag tag--lav tag--sm">Transparent pricing</span>
          <h2 style="margin-top:16px">Guide & Package Rates</h2>
          <div class="price-big">${p.price ? `${tenge(p.price)} <small>/ person</small>` : "On request"}</div>
          ${p.price ? "" : `<p class="small" style="margin:-6px 0 12px">Package price is confirmed by Finance for your date and group. Hotel from ~$${hotelFrom()} / night.</p>`}
          <ul class="rate-list">
            <li>• <b>Included:</b> minibus for all transfers, guide for the whole tour, lunch on both days, 1 night at a partner hotel.</li>
            <li>• <b>Partner hotels (per night):</b> ${HOTELS.map(h => `${h.name} ${h.stars}★ (~$${h.price})`).join(", ")}.</li>
            <li>• <b>Not included:</b> ${p.notIncluded.join("; ")}.</li>
          </ul>
          <div class="field" style="margin-top:16px"><label for="groupSize">Group size</label>
            <select id="groupSize">${Array.from({ length: GROUP_MAX }, (_, i) => `<option value="${i + 1}" ${i === 1 ? "selected" : ""}>${i + 1} guest${i ? "s" : ""}</option>`).join("")}</select></div>
          <div style="margin-top:22px"><a class="btn" href="#book" id="toBook">Confirm & Book Tour →</a></div>
        </div>
      </div>

      ${mine.length ? `<section class="section"><h2>My bookings</h2>
        <div class="grid2">${mine.map(b => `<button class="card" data-ref="${b.ref}" style="text-align:left;cursor:pointer">
          <b>${PK[b.packageId]?.title || "Tour"}</b><div class="small muted">${b.ref} · ${b.date} · ${b.people} guest${b.people > 1 ? "s" : ""}</div>
          <div class="chips" style="margin-top:8px">${statusChip(b)}${b.test ? `<span class="chip">TEST</span>` : ""}</div></button>`).join("")}</div></section>` : ""}

      <section class="section"><h2>Overview</h2><p style="max-width:860px">${p.desc}</p></section>
      <section class="section"><h2>What you'll do</h2><ul class="ticks">${p.activities.map(a => `<li>${a}</li>`).join("")}</ul></section>
      <section class="section"><h2>Itinerary</h2>
        ${p.draft ? `<div class="alert" style="margin-bottom:14px"><span class="ic">🕘</span><div>Exact times for this tour are being finalised by Tour Operations. The order of sights may change slightly.</div></div>` : ""}
        ${itineraryHTML(p)}
      </section>
      <section class="section"><h2>What's included</h2>${includedHTML()}
        <div class="card" style="margin-top:14px"><h3 style="margin-top:0">✕ Not included</h3><ul class="crosses">${p.notIncluded.map(x => `<li>${x}</li>`).join("")}</ul></div>
      </section>
      <section class="section"><h2>Meeting point</h2>
        <div class="card"><p><b style="color:var(--navy)">📍 ${p.meeting}</b><br>Gathering at ${p.startTimes[0]} on both days. Please be in the lobby 10 minutes early.</p></div>
      </section>
      <section class="section"><h2>Good to know</h2>
        <ul class="ticks">
          ${p.noMondays ? `<li>The tour can't start on a Monday — the National Museum is closed.</li>` : ""}
          <li>${p.walking}. Wear comfortable shoes and dress for the weather.</li>
          <li>Cold days: ${p.coldSwap}</li>
          <li>Bring your phone with camera and location on for the AR scans.</li>
        </ul>
      </section>

      <section class="section" id="book"><h2>Book this tour</h2>
        <form class="card stack" id="bookForm" novalidate>
          <div class="field"><label>1. Choose your stay (1 night)</label>${hotelCards(true)}</div>
          <div class="form-grid">
            <div class="field"><label for="date">2. Day 1 date</label><input type="date" id="date" min="${iso(new Date())}" value="${iso(tomorrow)}" required></div>
            <div class="field"><label for="people">Group size</label><select id="people">${Array.from({ length: GROUP_MAX }, (_, i) => `<option value="${i + 1}" ${i === 1 ? "selected" : ""}>${i + 1}</option>`).join("")}</select></div>
          </div>
          <div class="field" ${p.startTimes.length > 1 ? "" : "hidden"}><label for="time">Start time</label><select id="time">${p.startTimes.map(t => `<option>${t}</option>`).join("")}</select></div>
          <div class="form-grid">
            <div class="field"><label for="name">3. Your name</label><input id="name" autocomplete="name" placeholder="e.g. Aruzhan Sadykova"><div class="field-err" data-for="name"></div></div>
            <div class="field"><label for="phone">Phone (WhatsApp)</label><input id="phone" type="tel" autocomplete="tel" placeholder="+7 701 123 45 67"><div class="field-err" data-for="phone"></div></div>
          </div>
          <div class="field"><label for="email">Email (optional)</label><input id="email" type="email" autocomplete="email" placeholder="name@example.com"><div class="field-err" data-for="email"></div></div>
          <div class="summary-line"><span>${p.title} · 2 days, 1 night · <b id="stayLbl"></b> · <span id="pplLbl"></span></span><b>${priceText(p)}</b></div>
          <div id="formMsg"></div>
          <div><button class="btn" id="confirm" type="submit">Confirm & Book Tour →</button></div>
          <p class="small muted">No payment now — we confirm the price with you. Questions? Call <a href="tel:${CONTACT.phone.replace(/\s/g, "")}">${CONTACT.phone}</a> or <a href="#/contact">contact us</a>.</p>
        </form>
      </section>

      <section class="section">
        <h2>Compare tours</h2>
        <div class="table-wrap"><table class="compare">
          <thead><tr><th></th>${PACKAGES.map(x => `<th scope="col">${x.title}</th>`).join("")}</tr></thead>
          <tbody>
            ${row("Price", x => `<b>${priceText(x)}</b><div class="small muted">Hotel from ~$${hotelFrom()} / night</div>`)}
            ${row("Duration", x => x.duration)}
            ${row("Theme", x => x.theme)}
            ${row("Day 1", x => x.days[0].sub)}
            ${row("Day 2", x => x.days[1].sub)}
            ${row("Lunch", lunchByDay)}
            ${row("Start", x => `Gathering ${x.startTimes[0]} · ${x.startDays}`)}
            ${row("Included", x => x.included.join("; "))}
            ${row("Not included", x => x.notIncluded.join("; "))}
            ${row("", x => `<a class="btn btn--xs" href="#/guided/${x.id}">View & book</a>`)}
          </tbody>
        </table></div>
      </section>
    </div>`;

  $$("[data-ref]", v).forEach(b => b.onclick = () => go(`#/booking/${b.dataset.ref}`));
  const scrollBook = (e) => { e.preventDefault(); $("#book", v).scrollIntoView({ behavior: "smooth" }); };
  $("#toBook", v).onclick = scrollBook;
  const stay = () => HT[$('input[name="hotel"]:checked', v)?.value] || HOTELS[0];
  const showStay = () => { const h = stay(); $("#stayLbl", v).textContent = `${h.name} ${"★".repeat(h.stars)}`; $("#pplLbl", v).textContent = `${$("#people", v).value} guest(s)`; };
  $$('input[name="hotel"]', v).forEach(r => r.onchange = showStay);
  $("#groupSize", v).onchange = (e) => { $("#people", v).value = e.target.value; showStay(); };
  $("#people", v).onchange = (e) => { $("#groupSize", v).value = e.target.value; showStay(); };
  showStay();
  const f = $("#bookForm", v);
  const dateProblem = () => {
    const val = $("#date", v).value;
    if (!val) return "Choose a date";
    const d = new Date(val + "T00:00");
    if (val < iso(new Date())) return "This date is in the past";
    if (val === iso(new Date())) {
      const [hh, mm] = ($("#time", v)?.value || p.startTimes[0]).split(":").map(Number);
      const now = new Date();
      if (now.getHours() * 60 + now.getMinutes() > hh * 60 + mm - 30) return "Today's tour starts too soon to book. Please choose another day.";
    }
    if (p.noMondays && d.getDay() === 1) return "This tour can't start on a Monday (the National Museum is closed). Please choose another day.";
    return null;
  };
  const showDate = () => {
    const prob = dateProblem();
    $("#formMsg", v).innerHTML = prob ? `<div class="alert alert--warn"><span class="ic">⛔</span><div>${prob}</div></div>` : "";
    return !prob;
  };
  const checkField = (k) => {
    const r = BOOKING_RULES[k]($("#" + k, v).value);
    $(`.field-err[data-for="${k}"]`, v).textContent = r === true ? "" : r;
    $("#" + k, v).classList.toggle("is-invalid", r !== true);
    return r === true;
  };
  $("#date", v).onchange = showDate; $("#time", v).onchange = showDate; showDate();
  Object.keys(BOOKING_RULES).forEach(k => $("#" + k, v).addEventListener("blur", () => checkField(k)));
  f.onsubmit = (e) => {
    e.preventDefault();
    const okFields = Object.keys(BOOKING_RULES).map(checkField).every(Boolean);
    const btn = $("#confirm", v);
    if (!showDate() || !okFields) { btnError(btn); toast("Please fix the highlighted fields"); return; }
    btnLoading(btn, true);
    later(() => {
      if (S.settings.testMode && S.settings.sim === "bookingFail") {
        btnError(btn); btn.textContent = "Retry booking";
        $("#formMsg", v).innerHTML = `<div class="alert alert--warn"><span class="ic">⚠️</span><div><b>Booking could not be completed.</b> Nothing was charged. Check your connection and tap Retry.</div></div>`;
        return;
      }
      const b = {
        ref: "AT-" + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 4).toUpperCase(),
        packageId: p.id, date: $("#date", v).value, time: $("#time", v).value, people: +$("#people", v).value, hotel: stay().id,
        name: $("#name", v).value.trim(), phone: $("#phone", v).value.trim(), email: $("#email", v).value.trim(),
        status: "confirmed", createdAt: Date.now(), test: !!S.settings.testMode, checks: {},
      };
      S.bookings.push(b); save();
      track("booking_confirmed", { packageId: p.id, people: b.people, hotel: b.hotel, test: b.test });
      go(`#/booking/${b.ref}`);
    }, 800);
  };
}

function Booking(v, ref) {
  const b = S.bookings.find(x => x.ref === ref) || S.bookings[S.bookings.length - 1];
  if (!b) return go("#/guided");
  const p = PK[b.packageId];
  if (!p) return go("#/guided");
  const cancelled = b.status === "cancelled";
  const fmtD = (d) => d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const d1 = new Date(b.date + "T00:00"), d2 = new Date(d1); d2.setDate(d2.getDate() + 1);
  const dateStr = `${fmtD(d1)} – ${fmtD(d2)} ${d2.getFullYear()}`;
  const hotel = HT[b.hotel];
  v.innerHTML = `
    <div class="screen">
      ${head(cancelled ? "Booking cancelled" : "Screen 09 • Booking confirmed", cancelled ? "peach" : "mint", p.title, cancelled ? "This booking was cancelled." : "Your guided tour is booked. No planning needed — the guide leads the route.")}
      <div class="grid2">
        <div class="ticket" ${cancelled ? 'style="opacity:.6"' : ""}>
          <span class="tag tag--sm">${cancelled ? "CANCELLED" : "BOOKING CONFIRMED"} · ${b.ref}${b.test ? " · TEST" : ""}</span>
          <h2>${p.title}</h2>
          <div class="row">
            <div><span>Dates (2 days, 1 night)</span><b>${dateStr}</b></div>
            <div><span>Gathering</span><b>${b.time} in the hotel lobby, both days</b></div>
            <div><span>Group size</span><b>${b.people}</b></div>
            <div><span>Price</span><b>${priceText(p)}</b></div>
          </div>
          <div class="row" style="grid-template-columns:1fr">
            <div><span>Stay (1 night)</span><b>${hotel ? `${hotel.name} · ${"★".repeat(hotel.stars)} · ${hotel.address}` : "To be confirmed"}</b></div>
            <div><span>Guide</span><b>${GUIDE.name} · ${GUIDE.languages.join(" / ")} · phone on tour day</b></div>
            <div><span>Lead traveller</span><b>${esc(b.name || "—")} · ${esc(b.phone || "—")}</b></div>
            <div><span>Meeting point</span><b>${p.meeting}</b></div>
          </div>
        </div>
        <div class="card stack">
          ${cancelled ? `<button class="btn" id="again">Book again →</button>` : `<button class="btn" id="startGuided">▶ Start guided tour</button>`}
          <div class="btn-row">
            <button class="btn btn--outline btn--sm" id="copy">Copy details for Sales</button>
            ${cancelled ? "" : `<button class="btn btn--remove" id="cancel">Cancel booking</button>`}
          </div>
          <h3>Phone checklist</h3>
          <div>${HANDBOOK.phone.map((t, i) => `<label class="check-row"><input type="checkbox" data-ck="${i}" ${b.checks?.[i] ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>
        </div>
      </div>
      <section class="section"><h2>What to bring</h2>
        <div class="card">${HANDBOOK.bring.map(([k, t]) => `<div class="check-row"><b style="min-width:110px">${k}</b><span>${t}</span></div>`).join("")}</div></section>
      <section class="section"><h2>FAQ</h2>${HANDBOOK.faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
      <section class="section"><h2>Emergency (Kazakhstan)</h2>
        <div class="sos-grid">${HANDBOOK.emergency.map(([n, t]) => `<a class="sos" href="tel:${n}"><b>${n}</b><span>${t}</span></a>`).join("")}</div>
        <p class="small muted" style="margin-top:12px">Support: <a href="tel:${CONTACT.phone.replace(/\s/g, "")}">${CONTACT.phone}</a> · <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> · ${CONTACT.hours}</p></section>
    </div>`;
  $$("[data-ck]", v).forEach(c => c.onchange = () => { b.checks = { ...(b.checks || {}), [c.dataset.ck]: c.checked }; save(); });
  const sg = $("#startGuided", v);
  if (sg) sg.onclick = () => startTour({ kind: "guided", packageId: p.id, bookingRef: b.ref }, tourStopIds(p));
  const ag = $("#again", v); if (ag) ag.onclick = () => go(`#/guided/${p.id}`);
  const cc = $("#cancel", v);
  if (cc) cc.onclick = () => {
    if (!confirm(`Cancel booking ${b.ref}?`)) return;
    b.status = "cancelled"; b.cancelledAt = Date.now();
    if (S.tour?.bookingRef === b.ref) { S.tour = null; S.route = []; }
    save(); track("booking_cancelled", { ref: b.ref }); toast("Booking cancelled"); router();
  };
  $("#copy", v).onclick = async () => {
    const text = [`Booking ${b.ref}${b.test ? " (TEST)" : ""} — ${b.status}`, `Tour: ${p.title}`, `Dates: ${dateStr}, gathering ${b.time}`,
      `Group size: ${b.people}`, `Stay: ${hotel ? hotel.name + " (" + hotel.stars + "★)" : "-"}`, `Lead: ${b.name} · ${b.phone}${b.email ? " · " + b.email : ""}`,
      `Meeting point: ${p.meeting}`, `Created: ${new Date(b.createdAt).toLocaleString("en-GB")}`, `Build: ${APP_VERSION}`].join("\n");
    try { await navigator.clipboard.writeText(text); toast("Copied — paste it to Sales"); }
    catch (e) { prompt("Copy the booking details:", text); }
  };
}

/* =========================================================
   Screen 10 — Route summary & completion
   ========================================================= */
function Summary(v) {
  if (!S.route.length) {
    v.innerHTML = `<div class="screen empty"><div class="big">🏆</div><h1 class="title">No progress yet</h1><p>Start a tour — visited stops, points, stamps and your budget will appear here.</p><div style="margin-top:18px"><a class="btn" href="#/mode">Start Tour →</a></div></div>`;
    return;
  }
  const bud = tripBudget();
  const plan = bud.plan;
  const done = S.route.filter(id => S.visited[id]);
  const all = done.length === S.route.length;
  const next = BADGES.find(b => b.pts > S.points);
  const guided = bud.guided;
  const modeLabel = guided ? `Guided Tour · ${plan.pkg.title}` : plan.pkg ? `Self-Guided AR · ${plan.pkg.title}` : "Self-Guided AR";
  const durText = plan.pkg ? plan.pkg.duration : dur(bud.durMin);
  const rows = [
    ["Selected Mode", modeLabel],
    ["Group size", `${bud.people} ${bud.people > 1 ? "guests" : "guest"}`],
    ["Public Transit (Astana LRT)", guided ? "Included (minibus)" : bud.lrtRides ? `${tenge(bud.lrtPP)} / person (${bud.lrtRides} ride${bud.lrtRides > 1 ? "s" : ""})` : bud.taxiRides ? `Taxi · ${bud.taxiRides} ride${bud.taxiRides > 1 ? "s" : ""} (pay per ride)` : "Walking (0 ₸)"],
    ["Entrance tickets (estimate)", `${tenge(bud.ticketsPP)} / person${bud.unknownTickets ? ` + ${bud.unknownTickets} on site` : ""}`],
    ["Lunch", guided ? "Included" : bud.lunch ? `${tenge(bud.lunchPP)} / person (estimate)` : "Not in this route"],
    ["Hotel (1 night)", bud.hotel ? `${bud.hotel.name} · ~$${bud.hotel.price}` : "No hotel (day tour)"],
    ["Guided Group Rate (if Dependent)", guided ? "On request (Finance)" : "Not applicable"],
    ["AR & Digital Map Access", "Included (0 ₸)"],
  ];
  v.innerHTML = `
    <div class="screen">
      ${head(all ? "Screen 10 • Journey complete" : "Screen 10 • Your progress", "mint", "Your Astana Route Summary", all ? "Thank you for exploring Kazakhstan's capital. Below is your completed itinerary, duration, and cost breakdown." : `${S.route.length - done.length} stop${S.route.length - done.length > 1 ? "s" : ""} still waiting for you. Below is your itinerary, duration, and cost breakdown so far.`)}
      <div class="grid2">
        <div class="card">
          <h2>Completed Landmarks (${done.length} / ${S.route.length})</h2>
          ${S.route.map((id, i) => {
            const l = LM[id], vis = S.visited[id];
            const st = !vis ? "Remaining" : S.quest[id] ? "AR Story Unlocked" : "Visited";
            return `<div class="done-row ${vis ? "" : "is-todo"}"><b>${vis ? "✓" : "○"} ${pad2(i + 1)}. ${short(l)}</b><span>${l.visitMin} min • ${st}</span></div>`;
          }).join("")}
          <p class="small" style="margin-top:16px">Total Distance: <b>${km(plan.totalKm)}</b> • Total Duration: <b>${durText}</b> • Points: <b>${S.points} ★</b></p>
        </div>
        <div class="card card--tint-peach">
          <h2>Trip Logistics & Budget Summary</h2>
          ${rows.map(([k, val]) => `<div class="budget-row"><span>${k}</span><b>${val}</b></div>`).join("")}
          <div class="budget-row total"><span><b>Estimated total per person</b></span><b>${guided ? "Package price on request" : tenge(bud.totalPP)}</b></div>
          <div class="btn-row" style="margin-top:20px">
            <button class="btn" id="backHome">← Back to Homepage</button>
            <button class="btn btn--peach" id="pdf">Download Route PDF</button>
          </div>
        </div>
      </div>
      <section class="section"><h2>Your stamp passport · ${done.length}/${S.route.length}</h2>
        <div class="stamps">${S.route.map(id => { const l = LM[id]; return `<div class="stamp ${S.visited[id] ? "" : "stamp--empty"}"><span>${l.emoji}</span><small>${short(l)}</small></div>`; }).join("")}</div></section>
      <section class="section"><h2>Badges</h2>
        <div class="badges">${BADGES.map(b => `<div class="badge ${S.points >= b.pts ? "" : "locked"}"><span class="e">${b.emoji}</span>${b.name}<div class="muted" style="font-weight:600">${b.pts} ★</div></div>`).join("")}</div>
        ${next ? `<p class="small muted" style="margin-top:10px">${next.pts - S.points} ★ to unlock “${next.name}”. Partner discounts — to be agreed with Finance.</p>` : ""}
      </section>
      <div class="btn-row section">
        ${!all ? `<button class="btn" id="back">Continue route →</button>` : ""}
        <button class="btn btn--outline" id="share">Share my result</button>
        <button class="btn btn--outline" id="new">Start a new tour</button>
      </div>
    </div>`;
  $("#backHome", v).onclick = () => go("#/home");
  $("#pdf", v).onclick = (e) => downloadPDF(e.currentTarget, { bud, rows, done, durText, modeLabel });
  const bk = $("#back", v); if (bk) bk.onclick = () => go("#/map");
  $("#share", v).onclick = async () => {
    const text = `I explored ${done.length} places in Astana with the Astana Self-Guided AR Tour and earned ${S.points} ★!`;
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast("Copied to clipboard"); } } catch (e) {}
  };
  $("#new", v).onclick = () => {
    const keep = { answers: S.answers, bookings: S.bookings, settings: S.settings, events: S.events };
    S = { ...freshState(), ...keep }; save(); go("#/mode");
  };
}
/* Client-side PDF export (jsPDF loaded on demand) */
function loadScript(src) {
  return new Promise((res, rej) => {
    if ([...document.scripts].some(s => s.src === src)) return res();
    const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("load failed"));
    document.head.appendChild(s);
  });
}
async function downloadPDF(btn, ctx) {
  btnLoading(btn, true);
  try {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const clean = (s) => String(s).replace(/₸/g, "KZT").replace(/★/g, "*").replace(/[^\x20-\x7E -ÿ–—•]/g, "").trim();
    let y = 20;
    const line = (txt, size = 11, style = "normal", gap = 6) => {
      doc.setFont("helvetica", style); doc.setFontSize(size);
      doc.splitTextToSize(clean(txt), 180).forEach(t => { if (y > 280) { doc.addPage(); y = 20; } doc.text(t, 15, y); y += gap; });
    };
    doc.setFillColor(43, 45, 66); doc.rect(0, 0, 210, 12, "F");
    line("Astana Self-Guided AR Tour", 20, "bold", 9);
    line("Your Astana Route Summary", 14, "normal", 10);
    line(`${ctx.modeLabel} · ${new Date().toLocaleDateString("en-GB")} · Build ${APP_VERSION}`, 10, "normal", 10);
    line(`Completed landmarks (${ctx.done.length} / ${S.route.length})`, 13, "bold", 7);
    S.route.forEach((id, i) => line(`${pad2(i + 1)}. ${short(LM[id])} — ${LM[id].visitMin} min — ${S.visited[id] ? (S.quest[id] ? "AR story unlocked" : "Visited") : "Remaining"}`, 11));
    y += 3;
    line(`Total distance: ${km(ctx.bud.plan.totalKm)} · Total duration: ${ctx.durText} · Points: ${S.points}`, 11, "normal", 9);
    line("Trip logistics & budget", 13, "bold", 7);
    ctx.rows.forEach(([k, val]) => line(`${k}: ${val}`, 11));
    line(`Estimated total per person: ${ctx.bud.guided ? "package price on request" : tenge(ctx.bud.totalPP)}`, 11, "bold", 9);
    line("Itinerary", 13, "bold", 7);
    ctx.bud.plan.items.forEach(it => {
      if (it.type === "day") line(it.title, 11, "bold");
      else if (it.type === "stop") line(`${it.time}  ${it.name || LM[it.id].name}`, 10);
      else if (it.type === "lunch") line(`${it.time}  Lunch — ${lunchVenues(it).map(x => x.name).join(" / ")}`, 10);
      else if (it.type === "leg") line(`        ${it.label} · ${km(it.d)} · ~${it.min} min`, 9, "normal", 5);
      else if (it.type === "meet") line(`${it.time}  ${it.text}`, 10);
    });
    y += 4;
    line(`Support: ${CONTACT.phone} · ${CONTACT.email} · Emergency 112`, 9);
    doc.save(`astana-route-summary-${iso(new Date())}.pdf`);
    track("pdf_downloaded", { stops: S.route.length });
    btnLoading(btn, false);
    toast("Route PDF downloaded");
  } catch (e) {
    btnError(btn);
    toast("PDF could not be created — check your connection and try again");
  }
}

/* =========================================================
   Help & Contact
   ========================================================= */
function HelpPage(v) {
  const steps = (items) => `<ol class="help-steps">${items.map(x => `<li>${x}</li>`).join("")}</ol>`;
  v.innerHTML = `
    <div class="screen">
      ${head("Help • Step by step", "mint", "How to use Astana AR Tour", "Three things you can do. Button names are shown in bold, exactly as on the screen.")}
      <div class="grid3 stretch">
        <div class="card"><h2>🧑‍🏫 Book a guided tour</h2>
          ${steps(["Open <b>Guided tour</b> (or <b>Tours</b> in the bottom menu on a phone).", "Pick one of the three 2-day tours in the tabs.", "Check the guide, the predefined landmarks and the rates, then tap <b>Confirm & Book Tour →</b>.", "Choose your hotel (3★, 4★ or 5★), the date and the group size (1–8). Enter your name and phone and confirm.", "On tour day tap <b>▶ Start guided tour</b>."])}
          <a class="btn btn--sm" href="#/guided">Go to guided tours</a></div>
        <div class="card"><h2>🧭 Explore on your own</h2>
          ${steps(["Tap <b>Start Tour →</b> and <b>Start Questionnaire →</b>.", "Answer 4 questions and tap <b>Generate Recommendations →</b>.", "Keep or change the landmarks, then <b>Customize Attraction List →</b> and <b>Generate Interactive Route →</b>.", "On the map pick your start time and tap <b>Navigate</b> to walk to the next stop.", "At the place tap <b>Open AR Camera →</b>. When you finish, open the <b>Route summary</b> and <b>Download Route PDF</b>."])}
          <a class="btn btn--sm btn--peach" href="#/quiz">Plan my route</a></div>
        <div class="card"><h2>📷 AR camera</h2>
          ${steps(["Stand at the scan spot shown on the landmark page (Baiterek, Khan Shatyr and the mosques check your location).", "Allow the camera and location when the browser asks.", "Follow the 3-step checklist and tap <b>◉ Scan landmark</b>.", "Read the AR story, take an AR photo and the quiz to collect a stamp.", "If it doesn't work: <b>Retry</b>, <b>Skip scan</b> or <b>Switch Landmark</b> to pick your current stop manually."])}</div>
      </div>
      <section class="section"><p>Still stuck? Call or message us on the <a href="#/contact">Contact</a> page. Emergency: <a href="tel:112"><b>112</b></a>.</p></section>
    </div>`;
}
function ContactPage(v) {
  v.innerHTML = `
    <div class="screen">
      ${head("Contact • Customer support", "lav", "Contact & Support", "")}
      <section>${contactBlock()}</section>
      <section class="section"><h2>Frequently asked questions</h2>${HANDBOOK.faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><p>${a}</p></details>`).join("")}</section>
      <section class="section"><h2>Emergency numbers (Kazakhstan)</h2>
        <div class="sos-grid">${HANDBOOK.emergency.map(([n, t]) => `<a class="sos" href="tel:${n}"><b>${n}</b><span>${t}</span></a>`).join("")}</div></section>
    </div>`;
}

/* ---------------- Boot ---------------- */
if (!location.hash) location.hash = "#/home";
router();
