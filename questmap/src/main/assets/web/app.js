{
'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NA = window.SQAndroid || null;

// ---------- Icons ----------
const P = {
  shirt: '<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3c0 2-1.8 3-4 3S8 5 8 3z"/>',
  cart: '<path d="M2 3h3l2.6 12h10.2l2.2-8H6.3"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
  flower: '<path d="M12 22v-8M12 18c-3 0-4-2-4-2M12 16c2 0 4-2 4-2"/><circle cx="12" cy="5.5" r="2.5"/><circle cx="8" cy="9" r="2.5"/><circle cx="16" cy="9" r="2.5"/><circle cx="12" cy="9" r="1.6"/>',
  cup: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9zM16 11h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3"/>',
  gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8c-1.5-4-6-4-6-1.5S12 8 12 8s6 1 6-1.5S13.5 4 12 8z"/>',
  box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
  paw: '<circle cx="12" cy="15.5" r="4" class="f"/><circle cx="5.5" cy="10" r="1.9" class="f"/><circle cx="9.5" cy="5.8" r="1.9" class="f"/><circle cx="14.5" cy="5.8" r="1.9" class="f"/><circle cx="18.5" cy="10" r="1.9" class="f"/>',
  star: '<path d="M12 3l2.8 5.9 6.2.7-4.6 4.3 1.3 6.3L12 17l-5.7 3.2 1.3-6.3L3 9.6l6.2-.7z"/>',
  heart: '<path d="M12 21s-8.5-5.3-8.5-11.2A4.6 4.6 0 0 1 12 7.2a4.6 4.6 0 0 1 8.5 2.6C20.5 15.7 12 21 12 21z"/>',
  pin: '<path d="M12 22s7-6.6 7-12a7 7 0 1 0-14 0c0 5.4 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  locate: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  route: '<path d="M3 11 21 3l-8 18-2-8z"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  send: '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  more: '<circle cx="5" cy="12" r="1.6" class="f"/><circle cx="12" cy="12" r="1.6" class="f"/><circle cx="19" cy="12" r="1.6" class="f"/>',
  up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="m9 21 2.5-6.5L14 17v4M7.5 11l3-3h3l2.5 3.5H19M11.5 14.5 10.8 8"/>'
};
const QICONS = ['shirt', 'cart', 'flower', 'cup', 'gift', 'box', 'paw', 'star', 'heart'];
const svg = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${(P[n] || P.star).replace(/class="f"/g, 'fill="currentColor" stroke="none"')}</svg>`;
const heartSolid = (cls = '') => `<svg class="ic fill ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P.heart}</svg>`;
const PINBG = '<svg class="pinbg" viewBox="0 0 36 44"><path d="M18 43S2 28.5 2 17A16 16 0 0 1 34 17C34 28.5 18 43 18 43z" fill="#1d1e38" stroke="#f4f2ff" stroke-width="2"/></svg>';

// ---------- State ----------
const KEY = 'sq.v1';
const guessUnits = () => /^en-(US|GB|LR|MM)/i.test(navigator.language || '') ? 'mi' : 'km';
const defaults = () => ({ quests: [], hearts: 0, tracked: null, seeded: false, from: '', center: null,
  settings: { units: guessUnits(), travel: 'foot', theme: 'auto', sound: true, awake: true } });
function load() {
  const d = defaults();
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.quests)) return Object.assign(d, s, { settings: Object.assign(d.settings, s.settings) });
  } catch (e) {}
  return d;
}
const S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const active = () => S.quests.filter((q) => q.status === 'active');
const byId = (id) => S.quests.find((q) => q.id === id);
const tracked = () => { const q = byId(S.tracked); return q && q.status === 'active' ? q : active()[0] || null; };

let me = null, heading = 0, follow = true, gotFix = false, routeOn = false, routeGeo = null, routeInfo = null;
const arrived = new Set();

// ---------- Geo helpers ----------
function dist(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b[1] - a[1]) * r, dLng = (b[0] - a[0]) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function fmtDist(m) {
  if (m == null || !isFinite(m)) return '';
  if (S.settings.units === 'mi') {
    const mi = m / 1609.344;
    if (mi < 0.1) return Math.max(10, Math.round(m * 3.28084 / 10) * 10) + ' ft';
    return (mi < 10 ? mi.toFixed(2) : mi.toFixed(1)) + ' mi';
  }
  if (m < 1000) return Math.max(10, Math.round(m / 10) * 10) + ' m';
  return (m < 10000 ? (m / 1000).toFixed(2) : (m / 1000).toFixed(1)) + ' km';
}
const fmtMin = (s) => s < 3600 ? Math.max(1, Math.round(s / 60)) + ' min' : Math.floor(s / 3600) + ' h ' + Math.round((s % 3600) / 60) + ' min';
const qDist = (q) => me ? dist(me, q.at) : null;
const RADIUS = 75;

// ---------- Sound & haptics ----------
let ac = null;
function tone(seq) {
  if (!S.settings.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    let t = ac.currentTime + 0.02;
    for (const [f, d, type = 'triangle', v = 0.09] of seq) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.05);
      t += d * 0.8;
    }
  } catch (e) {}
}
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
document.addEventListener('pointerdown', () => { if (ac && ac.state === 'suspended') ac.resume(); }, { passive: true });

// ---------- Map ----------
const themeNow = () => S.settings.theme !== 'auto' ? S.settings.theme : ((h) => h >= 19 || h < 6 ? 'night' : 'day')(new Date().getHours());
let theme = themeNow();
document.documentElement.dataset.map = theme;
const map = new maplibregl.Map({
  container: 'map', style: SQStyle.build(theme),
  center: S.center || [-0.1276, 51.5072], zoom: S.center ? 15 : 12.5,
  attributionControl: false, maxPitch: 60, fadeDuration: 150
});
map.addControl(new maplibregl.AttributionControl({ compact: true }), 'top-right');
map.on('style.load', addOverlays);
map.on('error', (e) => { if (!navigator.onLine) status('Offline: map tiles will load when you reconnect'); console.warn(e && e.error); });
map.on('dragstart', () => setFollow(false));
map.on('moveend', () => { const c = map.getCenter(); S.center = [+c.lng.toFixed(5), +c.lat.toFixed(5)]; save(); });
map.on('move', placeBlip);

function routeColors() { return theme === 'night' ? ['#39e6ff', '#08263a'] : ['#e8379a', '#3b1230']; }
function addOverlays() {
  if (map.getSource('route')) return;
  const [c, casing] = routeColors();
  map.addSource('route', { type: 'geojson', data: routeGeo || { type: 'FeatureCollection', features: [] } });
  const before = map.getLayer('road-name') ? 'road-name' : undefined;
  map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': casing, 'line-opacity': 0.55, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 7, 18, 16] } }, before);
  map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': c, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 4, 18, 10],
             'line-dasharray': ['case', ['==', ['get', 'direct'], true], ['literal', [1, 1.5]], ['literal', [1, 0]]] } }, before);
}
function setTheme(t) {
  if (t === theme) return;
  theme = t; document.documentElement.dataset.map = t;
  map.setStyle(SQStyle.build(t), { diff: false });
}
setInterval(() => setTheme(themeNow()), 5 * 60 * 1000);

// Player arrow
const meEl = document.createElement('div');
meEl.className = 'me';
meEl.innerHTML = '<svg viewBox="0 0 34 34"><path d="M17 3 28 30 17 23.5 6 30z" fill="#fff" stroke="#151432" stroke-width="2.4" stroke-linejoin="round"/></svg>';
const meMarker = new maplibregl.Marker({ element: meEl, rotationAlignment: 'map', pitchAlignment: 'map' });

// Quest pins
const markers = new Map();
function pinHTML(q) { return `<div class="body">${PINBG}${svg(q.icon)}</div><span class="badge">${heartSolid()}</span>`; }
function renderMarkers() {
  const t = tracked();
  const live = new Set();
  for (const q of active()) {
    live.add(q.id);
    let m = markers.get(q.id);
    if (!m) {
      const el = document.createElement('div');
      el.className = 'qpin';
      el.addEventListener('click', (e) => { e.stopPropagation(); trackQuest(q.id, true); });
      m = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(q.at).addTo(map);
      markers.set(q.id, m);
    }
    const el = m.getElement();
    el.innerHTML = pinHTML(q);
    el.classList.toggle('tracked', !!t && t.id === q.id);
    el.setAttribute('aria-label', q.title);
    m.setLngLat(q.at);
  }
  for (const [id, m] of markers) if (!live.has(id)) { m.remove(); markers.delete(id); }
}

// Off-screen blip, like a radar edge marker
const blip = $('#blip');
blip.addEventListener('click', () => { const q = tracked(); if (q) frame(q); });
function placeBlip() {
  const q = tracked();
  if (!q || document.body.classList.contains('picking')) { blip.style.display = 'none'; return; }
  const W = map.getContainer().clientWidth, H = map.getContainer().clientHeight;
  const cardH = $('#card').offsetHeight + 24;
  const pad = { l: 44, r: 44, t: 96, b: cardH + 44 };
  const p = map.project(q.at);
  const inside = p.x > pad.l - 30 && p.x < W - pad.r + 30 && p.y > pad.t - 40 && p.y < H - pad.b + 60;
  if (inside) { blip.style.display = 'none'; return; }
  const cx = W / 2, cy = (pad.t + H - pad.b) / 2;
  const dx = p.x - cx, dy = p.y - cy;
  const sx = dx ? ((dx > 0 ? W - pad.r : pad.l) - cx) / dx : Infinity;
  const sy = dy ? ((dy > 0 ? H - pad.b : pad.t) - cy) / dy : Infinity;
  const s = Math.min(Math.abs(sx), Math.abs(sy));
  blip.style.left = (cx + dx * s) + 'px';
  blip.style.top = (cy + dy * s) + 'px';
  blip.style.display = 'flex';
  const key = q.id + q.icon + (me ? Math.round(qDist(q) / 10) : '') + S.settings.units;
  if (blip.dataset.k !== key) {
    blip.dataset.k = key;
    blip.innerHTML = `<div class="ring"><div class="qpin">${pinHTML(q)}</div></div><div class="d">${esc(fmtDist(qDist(q)))}</div>`;
  }
}

function frame(q) {
  setFollow(false);
  if (me && dist(me, q.at) < 15000) {
    const b = new maplibregl.LngLatBounds(me, me).extend(q.at);
    map.fitBounds(b, { padding: { top: 110, bottom: 60, left: 60, right: 90 }, maxZoom: 16.5, duration: 900 });
  } else map.flyTo({ center: q.at, zoom: Math.max(map.getZoom(), 15.5), duration: 900 });
}

// ---------- Location ----------
function status(msg) { const el = $('#status'); el.hidden = !msg; el.textContent = msg || ''; }
function setFollow(on) {
  follow = on;
  $('#bLoc').classList.toggle('on', on);
  if (on && me) map.easeTo({ center: me, zoom: Math.max(map.getZoom(), 15.5), duration: 700 });
}
function startGPS() {
  if (!('geolocation' in navigator)) { status('Location is not available on this device'); seedIfNeeded(); return; }
  navigator.geolocation.watchPosition(onPos, (err) => {
    status(err.code === 1 ? 'Location permission is off. Allow it in Android settings.' : 'Waiting for GPS…');
    if (!gotFix) setTimeout(seedIfNeeded, 4000);
  }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 25000 });
}
function onPos(pos) {
  const c = pos.coords;
  const prev = me;
  me = [c.longitude, c.latitude];
  if (c.heading != null && !isNaN(c.heading) && (c.speed || 0) > 0.6) heading = c.heading;
  else if (prev && dist(prev, me) > 4) heading = bearing(prev, me);
  meMarker.setLngLat(me).setRotation(heading);
  if (!gotFix) {
    gotFix = true; meMarker.addTo(map); status('');
    map.jumpTo({ center: me, zoom: Math.max(map.getZoom(), 15.5) });
    seedIfNeeded();
  } else if (follow) map.easeTo({ center: me, duration: 800 });
  renderCard(); placeBlip(); checkArrivals(); maybeReroute();
}
function bearing(a, b) {
  const r = Math.PI / 180, y = Math.sin((b[0] - a[0]) * r) * Math.cos(b[1] * r);
  const x = Math.cos(a[1] * r) * Math.sin(b[1] * r) - Math.sin(a[1] * r) * Math.cos(b[1] * r) * Math.cos((b[0] - a[0]) * r);
  return (Math.atan2(y, x) / r + 360) % 360;
}

// ---------- Geocoding (Photon) ----------
function placeLabel(p) {
  const street = p.street ? (p.housenumber ? p.housenumber + ' ' + p.street : p.street) : '';
  const name = p.type === 'house' ? '' : p.name;
  return name || street || p.district || p.locality || p.city || 'Dropped pin';
}
async function reverse(at) {
  try {
    const r = await fetch(`https://photon.komoot.io/reverse?lon=${at[0]}&lat=${at[1]}&limit=1`);
    const j = await r.json();
    return j.features && j.features[0] ? placeLabel(j.features[0].properties) : 'Dropped pin';
  } catch (e) { return 'Dropped pin'; }
}

// ---------- Samples ----------
function seedIfNeeded() {
  if (S.seeded || S.quests.length) return;
  S.seeded = true;
  const base = me || (S.center || [map.getCenter().lng, map.getCenter().lat]);
  const mk = (t, n, i, r, dLat, dLng) => ({ id: uid(), title: t, note: n, from: 'Jess', reward: r, icon: i, status: 'active', sample: true,
    at: [+(base[0] + dLng).toFixed(6), +(base[1] + dLat).toFixed(6)], place: 'Nearby', created: Date.now() });
  S.quests.push(
    mk('Pick up the dry cleaning', "The blue dress. Ticket's in the glovebox.", 'shirt', 2, 0.0045, 0.0035),
    mk('Oat milk and croissants', 'Not the sweetened one!!', 'cart', 1, -0.0028, 0.0062),
    mk('Get her flowers', 'Tulips. Any colour except orange.', 'flower', 3, 0.0012, -0.0071));
  S.tracked = S.quests[0].id;
  save(); renderAll();
  S.quests.filter((q) => q.sample).forEach(async (q) => { q.place = await reverse(q.at); save(); renderAll(); });
}

// ---------- Mission card ----------
const card = $('#card');
let cardMin = false;
const tint = (name) => ['#f7a8cb', '#8fe3ff', '#ffd66b', '#9cf0b0', '#c9a8ff'][[...(name || '?')].reduce((a, c) => a + c.charCodeAt(0), 0) % 5];
function renderCard() {
  const list = active(), q = tracked();
  if (!q) {
    card.className = 'card';
    card.innerHTML = `<div class="empty"><h2>No missions</h2><p>Add an errand, pick a spot, earn hearts.</p><button class="btn pink" data-a="new">${svg('plus')}New mission</button></div>`;
    return;
  }
  const i = list.indexOf(q), d = qDist(q), here = d != null && d <= RADIUS;
  const letter = ([...(q.from || q.title).trim()][0] || '?').toUpperCase();
  card.className = 'card' + (here ? ' here' : '') + (cardMin ? ' min' : '');
  card.innerHTML = `
    <div class="ctop">
      <div class="letter" style="background:${tint(q.from)}">${esc(letter)}</div>
      <h2 class="ctitle" data-a="min">${esc(q.title)}</h2>
      ${list.length > 1 ? `<div class="nav"><button data-a="prev" aria-label="Previous mission">${svg('left')}</button><span>${i + 1}/${list.length}</span><button data-a="next" aria-label="Next mission">${svg('right')}</button></div>` : ''}
    </div>
    <div class="reward"><span class="plus">+</span><span class="hearts">${heartSolid().repeat(q.reward)}</span><span>${esc(q.from || 'Someone')} will appreciate this</span></div>
    ${q.note ? `<p class="note">${esc(q.note)}</p>` : ''}
    <div class="where">${svg('pin')}<span class="place">${esc(q.place || 'Dropped pin')}${q.sample ? '<span class="tag">Sample</span>' : ''}</span><span class="dist">${here ? "You're here" : esc(fmtDist(d))}</span></div>
    <div class="actions">
      <button class="btn grow ${routeOn ? 'on' : ''}" data-a="route">${svg('route')}${routeOn ? 'GPS on' : 'GPS'}</button>
      <button class="btn grow ${here ? 'pink' : ''}" data-a="done">${svg('check')}Done</button>
      <button class="btn" data-a="more" aria-label="More options">${svg('more')}</button>
    </div>`;
}
card.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
  const q = tracked(), list = active();
  if (a === 'new') return openEditor();
  if (!q) return;
  if (a === 'min') { cardMin = !cardMin; renderCard(); }
  if (a === 'prev' || a === 'next') {
    const i = list.indexOf(q), n = list[(i + (a === 'next' ? 1 : -1) + list.length) % list.length];
    trackQuest(n.id, true);
  }
  if (a === 'route') toggleRoute();
  if (a === 'done') complete(q.id);
  if (a === 'more') openMenu(q.id);
});
let sx = null;
card.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
card.addEventListener('touchend', (e) => {
  if (sx == null) return;
  const dx = e.changedTouches[0].clientX - sx; sx = null;
  const list = active(), q = tracked();
  if (Math.abs(dx) > 60 && list.length > 1 && q) {
    const i = list.indexOf(q); trackQuest(list[(i + (dx < 0 ? 1 : -1) + list.length) % list.length].id, true);
  }
});
new ResizeObserver(() => {
  const h = card.offsetHeight;
  document.documentElement.style.setProperty('--cardH', h + 'px');
  map.setPadding({ top: 60, bottom: h + 12, left: 0, right: 0 });
  placeBlip();
}).observe(card);

function trackQuest(id, show) {
  S.tracked = id; save();
  arrived.delete(id);
  routeGeo = null; routeInfo = null; drawRoute(); if (routeOn) fetchRoute();
  renderAll();
  const q = byId(id); if (show && q) frame(q);
}

// ---------- Routing (FOSSGIS OSRM) ----------
let routeFrom = null, routeAt = 0, routing = false;
function toggleRoute() {
  routeOn = !routeOn;
  if (routeOn) { if (!me) toast('GPS', 'Waiting for your location', 'The route appears once GPS locks on.'); fetchRoute(); }
  else { routeGeo = null; routeInfo = null; drawRoute(); }
  renderCard(); renderEta();
}
async function fetchRoute() {
  const q = tracked();
  if (!routeOn || !q || !me || routing) return;
  routing = true; routeFrom = me.slice(); routeAt = Date.now();
  const prof = { foot: 'routed-foot', bike: 'routed-bike', car: 'routed-car' }[S.settings.travel] || 'routed-foot';
  try {
    const r = await fetch(`https://routing.openstreetmap.de/${prof}/route/v1/driving/${me[0]},${me[1]};${q.at[0]},${q.at[1]}?overview=full&geometries=geojson`);
    const j = await r.json();
    const rt = j.routes && j.routes[0];
    if (!rt) throw new Error('no route');
    routeGeo = { type: 'Feature', properties: { direct: false }, geometry: rt.geometry };
    routeInfo = { d: rt.distance, s: rt.duration, direct: false };
  } catch (e) {
    routeGeo = { type: 'Feature', properties: { direct: true }, geometry: { type: 'LineString', coordinates: [me, q.at] } };
    routeInfo = { d: dist(me, q.at), s: null, direct: true };
  }
  routing = false;
  if (routeOn) { drawRoute(); renderEta(); } else { routeGeo = null; drawRoute(); }
}
function drawRoute() {
  const src = map.getSource('route');
  if (src) src.setData(routeGeo || { type: 'FeatureCollection', features: [] });
  if (map.getLayer('route-line')) {
    const [c, casing] = routeColors();
    map.setPaintProperty('route-line', 'line-color', c);
    map.setPaintProperty('route-casing', 'line-color', casing);
  }
}
map.on('style.load', drawRoute);
function maybeReroute() {
  if (!routeOn || !me) return;
  if (!routeFrom || dist(routeFrom, me) > 90 || Date.now() - routeAt > 90000) fetchRoute();
}
function renderEta() {
  const el = $('#eta'), q = tracked();
  if (!routeOn || !routeInfo || !q) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = routeInfo.direct
    ? `${svg('route')}${esc(fmtDist(routeInfo.d))}<small>straight line</small>`
    : `${svg('route')}${esc(fmtMin(routeInfo.s))}<small>${esc(fmtDist(routeInfo.d))}</small>`;
}

// ---------- Arrival & completion ----------
function checkArrivals() {
  for (const q of active()) {
    const d = dist(me, q.at);
    if (d <= RADIUS && !arrived.has(q.id)) {
      arrived.add(q.id);
      buzz([90, 60, 90]); tone([[880, 0.12], [1175, 0.22]]);
      toast('Arrived', q.title, 'Got it done?', { label: 'Mission done', fn: () => complete(q.id) });
      if (!tracked() || tracked().id !== q.id) { S.tracked = q.id; save(); renderAll(); }
    } else if (d > RADIUS * 2.5) arrived.delete(q.id);
  }
}
function complete(id) {
  const q = byId(id); if (!q || q.status !== 'active') return;
  q.status = 'done'; q.doneAt = Date.now();
  S.hearts += q.reward;
  if (S.tracked === id) { const n = active()[0]; S.tracked = n ? n.id : null; }
  routeGeo = null; routeInfo = null; routeOn = false; drawRoute();
  save(); renderAll(); closeAll();
  const el = $('#passed');
  el.innerHTML = `<div><div class="pt">Mission<br>passed</div><div class="ps">+${q.reward} ${heartSolid()}</div><div class="pn">${q.from ? esc(q.from) + ' appreciated that' : 'Nice work'}</div></div>`;
  el.classList.add('show');
  buzz([60, 40, 60, 40, 160]);
  tone([[523, 0.14, 'square', 0.05], [659, 0.14, 'square', 0.05], [784, 0.14, 'square', 0.05], [1047, 0.6, 'triangle', 0.1]]);
  clearTimeout(complete.t); complete.t = setTimeout(() => el.classList.remove('show'), 3600);
}
$('#passed').addEventListener('click', (e) => e.currentTarget.classList.remove('show'));

// ---------- Toast ----------
const toastEl = $('#toast');
function toast(kind, title, sub, action) {
  toastEl.innerHTML = `<div class="k">${esc(kind)}</div><div class="t">${esc(title)}</div>${sub ? `<div class="s">${esc(sub)}</div>` : ''}${action ? `<button class="btn pink">${esc(action.label)}</button>` : ''}`;
  if (action) toastEl.querySelector('button').onclick = () => { toastEl.classList.remove('show'); action.fn(); };
  toastEl.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('show'), action ? 9000 : 4200);
}
toastEl.addEventListener('click', (e) => { if (!e.target.closest('button')) toastEl.classList.remove('show'); });

// ---------- Sheets ----------
const stack = [];
function openSheet(id) {
  const el = $('#' + id);
  if (!stack.includes(id)) stack.push(id);
  $('#scrim').classList.add('show'); el.classList.add('show');
}
function closeSheet(id) {
  $('#' + id).classList.remove('show');
  const i = stack.indexOf(id); if (i >= 0) stack.splice(i, 1);
  if (!stack.length) $('#scrim').classList.remove('show');
  document.activeElement && document.activeElement.blur && document.activeElement.blur();
}
const closeAll = () => [...stack].forEach(closeSheet);
$('#scrim').addEventListener('click', closeAll);
$$('[data-close]').forEach((b) => { b.innerHTML = svg('x'); b.addEventListener('click', () => closeSheet(b.closest('.sheet').id)); });

// ---------- Editor ----------
let draft = null;
function openEditor(id) {
  const q = id ? byId(id) : null;
  draft = q ? { ...q, at: q.at.slice() } : { id: null, title: '', note: '', from: S.from || '', reward: 2, icon: 'star', at: null, place: '' };
  $('#eHead').textContent = q ? 'Edit mission' : 'New mission';
  $('#eSave').textContent = q ? 'Save changes' : 'Add mission';
  $('#eDel').hidden = !q;
  $('#eTitle').value = draft.title; $('#eNote').value = draft.note; $('#eFrom').value = draft.from;
  $('#eSearch').value = ''; $('#eResults').innerHTML = ''; $('#eErr').textContent = '';
  renderEditorBits();
  closeAll(); openSheet('sEdit');
}
function renderEditorBits() {
  $('#eHearts').innerHTML = [1, 2, 3, 4, 5].map((n) => `<button data-h="${n}" class="${n <= draft.reward ? 'on' : ''}" aria-label="${n} hearts">${heartSolid()}</button>`).join('');
  $('#eIcons').innerHTML = QICONS.map((n) => `<button data-i="${n}" class="${n === draft.icon ? 'on' : ''}" aria-label="${n}">${svg(n)}</button>`).join('');
  const L = $('#eLoc');
  L.className = 'loc' + (draft.at ? ' set' : '');
  L.innerHTML = draft.at ? `${svg('pin')}<span>${esc(draft.place || 'Dropped pin')}${me ? ' · ' + esc(fmtDist(dist(me, draft.at))) : ''}</span>` : `${svg('pin')}<span>No location yet</span>`;
}
const syncDraft = () => { draft.title = $('#eTitle').value.trim(); draft.note = $('#eNote').value.trim(); draft.from = $('#eFrom').value.trim(); };
$('#eHearts').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (b) { draft.reward = +b.dataset.h; renderEditorBits(); } });
$('#eIcons').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) { draft.icon = b.dataset.i; renderEditorBits(); } });
async function setDraftAt(at, place) {
  draft.at = [+at[0].toFixed(6), +at[1].toFixed(6)]; draft.place = place || 'Finding address…';
  renderEditorBits();
  if (!place) { const d = draft; d.place = await reverse(d.at); if (draft === d) renderEditorBits(); }
}
$('#eHere').addEventListener('click', () => { const c = map.getCenter(); setDraftAt(me || [c.lng, c.lat]); });
$('#ePick').addEventListener('click', () => {
  syncDraft(); closeSheet('sEdit');
  document.body.classList.add('picking');
  if (draft.at) map.jumpTo({ center: draft.at });
  setFollow(false);
});
$('#cross').innerHTML = `<div class="qpin" style="transform:scale(1.15)"><div class="body">${PINBG}${svg('plus')}</div></div>`;
function endPick(ok) {
  document.body.classList.remove('picking');
  if (ok) { const c = map.getCenter(); setDraftAt([c.lng, c.lat]); }
  openSheet('sEdit'); placeBlip();
}
$('#pickOk').addEventListener('click', () => endPick(true));
$('#pickNo').addEventListener('click', () => endPick(false));

let searchT = 0, searchN = 0;
$('#eSearch').addEventListener('input', (e) => {
  clearTimeout(searchT);
  const qs = e.target.value.trim();
  if (qs.length < 3) { $('#eResults').innerHTML = ''; return; }
  searchT = setTimeout(async () => {
    const n = ++searchN, c = map.getCenter(), bias = me || [c.lng, c.lat];
    try {
      const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(qs)}&limit=6&lat=${bias[1]}&lon=${bias[0]}`);
      const j = await r.json();
      if (n !== searchN) return;
      const feats = (j.features || []).slice(0, 6);
      $('#eResults').innerHTML = feats.length ? feats.map((f, i) => {
        const p = f.properties, sub = [p.street && p.name ? p.street : '', p.district, p.city, p.country].filter(Boolean).join(', ');
        const d = fmtDist(dist(bias, f.geometry.coordinates));
        return `<button data-r="${i}"><b>${esc(placeLabel(p))}</b><small>${esc(sub)}${d ? ' · ' + esc(d) : ''}</small></button>`;
      }).join('') : '<p class="hint">No places found.</p>';
      $('#eResults').onclick = (ev) => {
        const b = ev.target.closest('[data-r]'); if (!b) return;
        const f = feats[+b.dataset.r];
        setDraftAt(f.geometry.coordinates, placeLabel(f.properties));
        $('#eResults').innerHTML = ''; $('#eSearch').value = '';
      };
    } catch (err) { if (n === searchN) $('#eResults').innerHTML = '<p class="hint">Search needs an internet connection.</p>'; }
  }, 350);
});
$('#eSave').addEventListener('click', () => {
  syncDraft();
  if (!draft.title) { $('#eErr').textContent = 'Give the mission a name.'; $('#eTitle').focus(); return; }
  if (!draft.at) { $('#eErr').textContent = 'Set a location: Here, Pick on map, or search.'; return; }
  if (draft.from) S.from = draft.from;
  const isNew = !draft.id;
  if (isNew) {
    const q = { ...draft, id: uid(), status: 'active', created: Date.now() };
    S.quests.push(q); S.tracked = q.id;
  } else {
    const q = byId(draft.id); Object.assign(q, draft); delete q.sample;
  }
  const saved = byId(S.tracked);
  save(); closeAll();
  trackQuest(isNew ? S.tracked : draft.id, true);
  if (isNew) newMissionFx(saved);
});
$('#eDel').addEventListener('click', () => removeQuest(draft.id));
function removeQuest(id) {
  const i = S.quests.findIndex((q) => q.id === id); if (i < 0) return;
  S.quests.splice(i, 1);
  if (S.tracked === id) { const n = active()[0]; S.tracked = n ? n.id : null; routeOn = false; routeGeo = null; drawRoute(); }
  save(); closeAll(); renderAll();
}
function newMissionFx(q) {
  tone([[659, 0.12], [988, 0.3]]); buzz(40);
  toast('New mission', q.title, `${q.from ? 'From ' + q.from + ' · ' : ''}${q.place || ''}`);
}

// ---------- Menu ----------
let menuId = null;
function openMenu(id) {
  const q = byId(id); menuId = id;
  $('#mHead').textContent = q.title;
  $('#mEdit').innerHTML = svg('edit') + 'Edit';
  $('#mShare').innerHTML = svg('send') + 'Send to someone';
  $('#mDone').innerHTML = svg('check') + 'Mark as done';
  $('#mDel').innerHTML = svg('trash') + 'Delete';
  $('#mDone').onclick = null;
  openSheet('sMenu');
}
$('#mEdit').addEventListener('click', () => openEditor(menuId));
$('#mShare').addEventListener('click', () => shareQuest(menuId));
$('#mDone').addEventListener('click', () => complete(menuId));
$('#mDel').addEventListener('click', () => removeQuest(menuId));

// ---------- Share / import ----------
const b64u = (s) => { const b = new TextEncoder().encode(s); let bin = ''; b.forEach((x) => { bin += String.fromCharCode(x); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64u = (s) => { const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); };
function shareQuest(id) {
  const q = byId(id);
  const code = 'SQ1.' + b64u(JSON.stringify({ t: q.title, n: q.note, f: q.from, r: q.reward, i: q.icon, a: q.at, p: q.place }));
  const text = `New mission${q.from ? ' from ' + q.from : ''}: ${q.title} (+${q.reward} hearts)\n\nOpen Side Quest, tap Missions, Import, and paste this message:\n${code}`;
  closeAll();
  if (NA && NA.share) { NA.share(text); return; }
  if (navigator.share) { navigator.share({ text }).catch(() => {}); return; }
  $('#shText').value = text; openSheet('sShare');
}
$('#shCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('#shText').value); $('#shCopy').textContent = 'Copied'; }
  catch (e) { $('#shText').select(); $('#shCopy').textContent = 'Select and copy'; }
  setTimeout(() => { $('#shCopy').textContent = 'Copy message'; }, 1800);
});
function parseCode(text) {
  const m = /SQ1\.([A-Za-z0-9_-]+)/.exec(text || '');
  if (!m) return null;
  try {
    const o = JSON.parse(unb64u(m[1]));
    const at = Array.isArray(o.a) && o.a.length === 2 ? [Number(o.a[0]), Number(o.a[1])] : null;
    if (!o.t || !at || !at.every(isFinite) || Math.abs(at[1]) > 90 || Math.abs(at[0]) > 180) return null;
    return { id: uid(), title: String(o.t).slice(0, 60), note: String(o.n || '').slice(0, 240), from: String(o.f || '').slice(0, 24),
      reward: Math.min(5, Math.max(1, parseInt(o.r, 10) || 1)), icon: QICONS.includes(o.i) ? o.i : 'star',
      at, place: String(o.p || 'Dropped pin').slice(0, 80), status: 'active', created: Date.now() };
  } catch (e) { return null; }
}
function importText(text) {
  const q = parseCode(text);
  if (!q) return false;
  S.quests.push(q); save(); closeAll();
  trackQuest(q.id, true); newMissionFx(q);
  return true;
}
window.SQ_import = (text) => { if (!importText(text)) { $('#iText').value = text || ''; openSheet('sImport'); } };
$('#iGo').addEventListener('click', () => { if (!importText($('#iText').value)) $('#iErr').textContent = 'No mission code found in that text.'; });
$('#iPaste').addEventListener('click', async () => {
  let t = '';
  try { t = NA && NA.readClipboard ? NA.readClipboard() : await navigator.clipboard.readText(); } catch (e) {}
  if (t) $('#iText').value = t; else $('#iErr').textContent = 'Clipboard is empty. Long-press the box to paste.';
});

// ---------- List ----------
let tab = 'active';
function renderList() {
  $$('#lTabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  const items = S.quests.filter((q) => q.status === tab);
  if (tab === 'active') items.sort((a, b) => (qDist(a) ?? 0) - (qDist(b) ?? 0));
  else items.sort((a, b) => b.doneAt - a.doneAt);
  $('#lBody').innerHTML = items.length ? items.map((q) => `
    <button class="qrow" data-q="${esc(q.id)}">
      <span class="qi">${svg(q.icon)}</span>
      <span><span class="qt">${esc(q.title)}</span>${q.sample ? '<span class="tag">Sample</span>' : ''}
        <small>${tab === 'done' ? esc(new Date(q.doneAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })) + ' · ' : ''}${esc(q.place || '')}${q.from ? ' · ' + esc(q.from) : ''}</small></span>
      <span class="qd">${tab === 'done' ? '+' + q.reward + ' ' + heartSolid('') : esc(fmtDist(qDist(q)))}</span>
    </button>`).join('') : `<p class="hint">${tab === 'active' ? 'Nothing on the board. Add a mission or import one someone sent you.' : 'Finished missions show up here.'}</p>`;
}
$('#lTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; renderList(); } });
$('#lBody').addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const q = byId(b.dataset.q);
  if (q.status === 'active') { closeAll(); trackQuest(q.id, true); } else { closeAll(); openMenuDone(q); }
});
function openMenuDone(q) {
  openMenu(q.id);
  $('#mDone').innerHTML = svg('up') + 'Put back on the board';
  $('#mDone').onclick = () => { q.status = 'active'; S.hearts = Math.max(0, S.hearts - q.reward); delete q.doneAt; save(); closeAll(); trackQuest(q.id, true); };
}
$('#lImport').addEventListener('click', () => { closeAll(); $('#iText').value = ''; $('#iErr').textContent = ''; openSheet('sImport'); });
$('#lNew').addEventListener('click', () => openEditor());

// ---------- Settings ----------
function renderSettings() {
  $$('[data-set]').forEach((g) => g.querySelectorAll('button').forEach((b) => b.classList.toggle('on', S.settings[g.dataset.set] === b.dataset.v)));
  $$('[data-sw]').forEach((b) => { b.classList.toggle('on', !!S.settings[b.dataset.sw]); b.setAttribute('aria-pressed', !!S.settings[b.dataset.sw]); });
  $('#awakeRow').hidden = !(NA && NA.keepAwake);
  $('#sHearts').textContent = S.hearts;
}
$$('[data-set]').forEach((g) => g.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v]'); if (!b) return;
  S.settings[g.dataset.set] = b.dataset.v; save(); renderSettings();
  if (g.dataset.set === 'theme') setTheme(themeNow());
  if (g.dataset.set === 'travel' && routeOn) { routeFrom = null; fetchRoute(); }
  renderAll();
}));
$$('[data-sw]').forEach((b) => b.addEventListener('click', () => {
  S.settings[b.dataset.sw] = !S.settings[b.dataset.sw]; save(); renderSettings(); applyAwake();
}));
$('#sReset').addEventListener('click', (e) => {
  if (e.currentTarget.dataset.armed) { S.hearts = 0; save(); renderAll(); renderSettings(); e.currentTarget.textContent = 'Reset'; delete e.currentTarget.dataset.armed; return; }
  e.currentTarget.dataset.armed = 1; e.currentTarget.textContent = 'Tap again';
});
const applyAwake = () => { try { NA && NA.keepAwake && NA.keepAwake(!!S.settings.awake); } catch (e) {} };

// ---------- Buttons & back ----------
$('#bList').innerHTML = svg('list'); $('#bSet').innerHTML = svg('sliders'); $('#bLoc').innerHTML = svg('locate'); $('#bAdd').innerHTML = svg('plus');
$('#bList').addEventListener('click', () => { renderList(); openSheet('sList'); });
$('#bSet').addEventListener('click', () => { renderSettings(); openSheet('sSet'); });
$('#bAdd').addEventListener('click', () => openEditor());
$('#bLoc').addEventListener('click', () => { if (me) setFollow(true); else status('Waiting for GPS…'); });
window.SQ_back = () => {
  if (document.body.classList.contains('picking')) { endPick(false); return true; }
  if ($('#passed').classList.contains('show')) { $('#passed').classList.remove('show'); return true; }
  if (stack.length) { closeSheet(stack[stack.length - 1]); return true; }
  return false;
};
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') window.SQ_back(); });

function renderAll() {
  $('#heartsPill').innerHTML = `${heartSolid()}<span>${S.hearts}</span>`;
  renderMarkers(); renderCard(); placeBlip(); renderEta();
  if (stack.includes('sList')) renderList();
}

renderAll();
setFollow(true);
applyAwake();
startGPS();
if (window.SQ_pending) { window.SQ_import(window.SQ_pending); window.SQ_pending = null; }
}
