import { QUESTS, TYPES, AREAS } from './quests.js';
const $ = s => document.querySelector(s), ml = window.maplibregl;
const REVEAL = 300, KEY = 'namma-quests-v1', byId = Object.fromEntries(QUESTS.map(q => [q.id, q]));
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const CHECK = svg('<path d="m4 13 5 5L20 6" stroke-width="3"/>'), CLOSE = svg('<path d="m5 5 14 14M19 5 5 19"/>');

/* ---------- saved state ---------- */
let state = { done: {}, found: [], tracked: null };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { notice('This browser is blocking storage, so progress will be lost when you close the page.'); } };
const db = new Promise((ok, no) => {
  const r = indexedDB.open(KEY, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
db.catch(() => {});
const photos = {};
const store = async (mode, fn) => { const d = await db; return new Promise((ok, no) => {
  const t = d.transaction('photos', mode), r = fn(t.objectStore('photos')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
async function loadPhotos() {
  for (const id of Object.keys(state.done)) try {
    const b = await store('readonly', s => s.get(id)); if (b) photos[id] = URL.createObjectURL(b);
  } catch {}
}

/* ---------- helpers ---------- */
let me = null, accuracy = 0, scout = false, tab = 'map', openId = null, query = '', watch = null, centred = false;
const filters = new Set();
const metres = (a, b) => { const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) / 2 * r), y = (b.lat - a.lat) * r; return Math.hypot(x, y) * 6371000; };
const dist = q => me ? metres(me, q) : null;
const fmt = d => d == null ? '' : d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1)} km`;
const isDone = q => !!state.done[q.id];
const secret = q => q.clue && !isDone(q) && !state.found.includes(q.id);
const near = q => me && dist(q) - Math.min(accuracy, 50) <= q.radius;
const pct = list => Math.round(100 * list.filter(isDone).length / list.length);
const inArea = a => QUESTS.filter(q => q.area === a);
const color = q => secret(q) ? '#2a1d13' : TYPES[q.type].color;
const glyph = q => secret(q) ? '<b>?</b>' : svg(TYPES[q.type].icon);
const matches = q => {
  if (filters.size && (secret(q) || !filters.has(q.type))) return false;
  if (!query) return true;
  if (secret(q)) return false;
  return [q.title, q.place, q.story, TYPES[q.type].label, AREAS[q.area].name].join(' ').toLowerCase().includes(query);
};
let nt; const notice = (t, ms = 6000) => { clearTimeout(nt); $('#notice').textContent = t; $('#notice').hidden = !t; if (t && ms) nt = setTimeout(() => notice(scout ? SCOUT : '', 0), ms); };
const SCOUT = 'Scout mode: tap the map to walk there.';

/* ---------- map ---------- */
const smooth = ring => { for (let n = 0; n < 3; n++) ring = ring.flatMap((p, i) => { const b = ring[(i + 1) % ring.length], m = t => [p[0] + (b[0] - p[0]) * t, p[1] + (b[1] - p[1]) * t]; return [m(.25), m(.75)]; }); return [...ring, ring[0]]; };
const rings = Object.values(AREAS).map(a => smooth(a.ring));
const poly = coordinates => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates } });
const fc = features => ({ type: 'FeatureCollection', features });
const w = (...s) => ['interpolate', ['exponential', 1.5], ['zoom'], ...s];
const cls = (...c) => ['match', ['get', 'class'], c, true, false];
const main = cls('motorway', 'trunk', 'primary'), mid = cls('secondary', 'tertiary');
const L = (id, type, layer, paint, extra = {}) => ({ id, type, source: 'osm', 'source-layer': layer, paint, ...extra });
const ink = '#4a3320', round = { 'line-cap': 'round', 'line-join': 'round' };
const roadName = ['coalesce', ['get', 'name:en'], ['get', 'name']];
const style = {
  version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources: {
    osm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, <a href="https://openfreemap.org">OpenFreeMap</a>' },
    fog: { type: 'geojson', data: poly([[[76, 12], [79, 12], [79, 14], [76, 14], [76, 12]], ...rings]) },
    areas: { type: 'geojson', data: fc(rings.map(r => poly([r]))) },
    trail: { type: 'geojson', data: fc([]) }, reach: { type: 'geojson', data: fc([]) },
  },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#ead8ad' } },
    L('green', 'fill', 'landcover', { 'fill-color': '#bdbd83', 'fill-opacity': .75 }),
    L('trees', 'fill', 'landcover', { 'fill-pattern': 'trees', 'fill-opacity': .75 }),
    L('water', 'fill', 'water', { 'fill-color': '#a9b8a4' }),
    L('waves', 'fill', 'water', { 'fill-pattern': 'waves' }),
    L('shore', 'line', 'water', { 'line-color': ink, 'line-width': 1.4 }),
    L('stream', 'line', 'waterway', { 'line-color': '#6d8075', 'line-width': 1.2 }),
    L('houses', 'fill', 'building', { 'fill-color': '#cfb380', 'fill-opacity': .55, 'fill-outline-color': '#8a6a42' }, { minzoom: 14.5 }),
    L('path', 'line', 'transportation', { 'line-color': '#80613c', 'line-width': 1, 'line-dasharray': [3, 2] }, { minzoom: 14.5, filter: cls('path', 'track') }),
    L('minor', 'line', 'transportation', { 'line-color': '#8f7046', 'line-width': w(12, .3, 15, 1.1, 18, 4) }, { filter: cls('minor', 'service'), minzoom: 12.5, layout: round }),
    L('mid0', 'line', 'transportation', { 'line-color': ink, 'line-width': w(11, 1, 15, 6, 18, 20) }, { filter: mid, layout: round }),
    L('main0', 'line', 'transportation', { 'line-color': ink, 'line-width': w(11, 2.4, 15, 9, 18, 28) }, { filter: main, layout: round }),
    L('mid1', 'line', 'transportation', { 'line-color': '#f1e4c2', 'line-width': w(11, .3, 15, 4, 18, 17) }, { filter: mid, layout: round }),
    L('main1', 'line', 'transportation', { 'line-color': '#d9ad68', 'line-width': w(11, 1, 15, 6.4, 18, 24) }, { filter: main, layout: round }),
    L('rail', 'line', 'transportation', { 'line-color': ink, 'line-width': 1.2 }, { filter: cls('rail', 'transit') }),
    L('sleepers', 'line', 'transportation', { 'line-color': ink, 'line-width': 6, 'line-dasharray': [.2, 1.4] }, { filter: cls('rail', 'transit') }),
    { id: 'fog', type: 'fill', source: 'fog', paint: { 'fill-color': '#cdb27c', 'fill-opacity': .72 } },
    { id: 'foghatch', type: 'fill', source: 'fog', paint: { 'fill-pattern': 'hatch' } },
    { id: 'border', type: 'line', source: 'areas', paint: { 'line-color': '#9b2a1c', 'line-width': 2, 'line-dasharray': [4, 2.5] } },
    { id: 'reach', type: 'fill', source: 'reach', paint: { 'fill-color': '#9b2a1c', 'fill-opacity': .16, 'fill-outline-color': '#9b2a1c' } },
    L('names', 'symbol', 'transportation_name', { 'text-color': '#3a2716', 'text-halo-color': '#ecdcb5', 'text-halo-width': 1.6 },
      { minzoom: 13.5, layout: { 'symbol-placement': 'line', 'text-field': roadName, 'text-font': ['Noto Sans Italic'], 'text-size': 12 } }),
    L('waternames', 'symbol', 'water_name', { 'text-color': '#34483f', 'text-halo-color': '#a9b8a4', 'text-halo-width': 1.2 },
      { layout: { 'text-field': roadName, 'text-font': ['Noto Sans Italic'], 'text-size': 13, 'text-max-width': 6 } }),
    { id: 'trail', type: 'line', source: 'trail', layout: round, paint: { 'line-color': '#9b2a1c', 'line-width': 4, 'line-dasharray': [.1, 2] } },
  ],
};
function pattern(size, draw) {
  const c = document.createElement('canvas'); c.width = c.height = size * 2;
  const g = c.getContext('2d'); g.scale(2, 2); g.strokeStyle = ink; g.lineWidth = 1; g.lineCap = 'round'; draw(g);
  return g.getImageData(0, 0, size * 2, size * 2);
}
const PATTERNS = {
  trees: [44, g => { for (const [x, y, s] of [[10, 12, 1], [31, 21, 1.2], [13, 35, .9]]) { g.globalAlpha = .6; g.beginPath(); g.arc(x, y - 4 * s, 4 * s, 2.5, 6.9); g.moveTo(x, y - 2 * s); g.lineTo(x, y + 4 * s); g.moveTo(x - 3 * s, y + 4 * s); g.lineTo(x + 5 * s, y + 4 * s); g.stroke(); } }],
  waves: [36, g => { g.globalAlpha = .4; for (const [x, y] of [[4, 9], [19, 25]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - 3, x + 6, y); g.quadraticCurveTo(x + 9, y + 3, x + 12, y); g.stroke(); } }],
  hatch: [14, g => { g.globalAlpha = .2; g.beginPath(); for (const o of [-14, 0, 14]) { g.moveTo(o, 14); g.lineTo(o + 14, 0); } g.stroke(); }],
};

const bounds = rings.flat().reduce((b, p) => b.extend(p), new ml.LngLatBounds());
const wide = () => innerWidth >= 760;
const map = new ml.Map({ container: 'map', style, bounds, fitBoundsOptions: { padding: wide() ? { left: 440, top: 50, right: 90, bottom: 50 } : { left: 30, right: 30, top: 130, bottom: 60 } },
  minZoom: 10.5, maxZoom: 18, maxBounds: [[77.3, 12.75], [77.85, 13.2]], pitchWithRotate: false, dragRotate: false, attributionControl: { compact: true } });
map.touchZoomRotate.disableRotation();
map.on('styleimagemissing', e => { const p = PATTERNS[e.id]; if (p && !map.hasImage(e.id)) map.addImage(e.id, pattern(...p), { pixelRatio: 2 }); });
let tileErr = false;
map.on('error', e => { console.warn(e.error); if (!tileErr && !map.areTilesLoaded()) { tileErr = true; notice('Some of the map could not load. Check your connection.'); } });
const zoomed = () => $('#map').classList.toggle('far', map.getZoom() < 13.2);
map.on('zoom', zoomed); zoomed();

const markers = {};
for (const q of QUESTS) {
  const el = document.createElement('button'); el.className = 'mk';
  el.onclick = e => { e.stopPropagation(); openQuest(q.id); };
  markers[q.id] = { el, m: new ml.Marker({ element: el }).setLngLat([q.lng, q.lat]).addTo(map) };
}
const areaEls = Object.entries(AREAS).map(([id, a]) => {
  const el = document.createElement('button'); el.className = 'area';
  el.onclick = e => { e.stopPropagation(); map.flyTo({ center: a.at, zoom: 14.3 }); };
  new ml.Marker({ element: el, anchor: a.anchor }).setLngLat(a.label).addTo(map); return [id, el];
});
const youEl = document.createElement('div'); youEl.className = 'you'; youEl.innerHTML = '<i></i>'; youEl.setAttribute('aria-label', 'You are here');
const you = new ml.Marker({ element: youEl });

/* ---------- position ---------- */
function moveTo(p, acc = 0) {
  me = p; accuracy = acc; you.setLngLat([p.lng, p.lat]).addTo(map);
  const fresh = QUESTS.filter(q => secret(q) && dist(q) <= REVEAL);
  if (fresh.length) { state.found.push(...fresh.map(q => q.id)); save(); notice(`Hidden place found: ${fresh.map(q => q.place).join(', ')}`); }
  render(true);
}
function setScout(on) {
  scout = on; $('#scout').setAttribute('aria-pressed', on);
  if (on) {
    if (watch != null) { navigator.geolocation.clearWatch(watch); watch = null; }
    if (!me) moveTo({ lat: 12.9752, lng: 77.5985 });
    accuracy = 0; notice(SCOUT, 0); render(true);
  } else { me = null; you.remove(); notice('', 0); render(true); locate(); }
}
function locate() {
  if (scout) { map.flyTo({ center: [me.lng, me.lat], zoom: 15 }); return; }
  if (watch != null && me) { map.flyTo({ center: [me.lng, me.lat], zoom: 15 }); return; }
  if (!navigator.geolocation) return fallback('This browser has no location support.');
  if (watch != null) navigator.geolocation.clearWatch(watch);
  centred = false; notice('Finding you…', 0);
  watch = navigator.geolocation.watchPosition(({ coords: c }) => {
    if (scout) return;
    const p = { lat: c.latitude, lng: c.longitude };
    if (metres(p, { lat: 12.972, lng: 77.594 }) > 40000) return fallback('You’re outside Bengaluru.');
    if (!centred) notice('', 0);
    moveTo(p, c.accuracy);
    if (!centred) { centred = true; map.flyTo({ center: [p.lng, p.lat], zoom: 14.5 }); }
  }, e => { if (e.code === 1 || !me) fallback(e.code === 1 ? 'Location is turned off for this page.' : 'Couldn’t find your location.'); },
  { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 });
}
function fallback(why) { setScout(true); notice(`${why} ${SCOUT}`, 9000); }
map.on('click', e => { if (scout) moveTo({ lat: e.lngLat.lat, lng: e.lngLat.lng }); });

/* ---------- views ---------- */
const meter = (name, p, big) => `<div class="meter ${big ? 'big' : ''}"><div><span>${name}</span><span>${p}%</span></div><i style="--p:${p}%"></i></div>`;
const closeBtn = `<button class="close" data-act="close" aria-label="Close">${CLOSE}</button>`;

function questView(q) {
  const d = dist(q), got = state.done[q.id];
  if (secret(q)) return `${closeBtn}<div class="quest"><p class="kind">Hidden place</p><h2>Something Worth Finding</h2><p class="story">${esc(q.clue)}</p><p class="hint">Get within ${REVEAL} m to reveal it.${d != null ? ` You’re ${fmt(d)} away.` : ''}</p><div class="actions">${trackBtn(q, 'primary')}</div></div>`;
  let act;
  if (got) act = `<p class="hint">${got.scout ? 'Scouted' : 'Completed'} on ${new Date(got.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p><div class="actions"><button class="second" data-act="photo">${photos[q.id] ? 'Change photo' : 'Add a photo'}</button><button class="plain" data-act="undo">Undo completion</button></div>`;
  else {
    const dir = `<a class="second" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${q.lat},${q.lng}">Directions</a>`;
    act = near(q) ? `<p class="hint">You’re here.</p><div class="actions"><button class="primary" data-act="finish">Complete quest</button>${dir}</div>`
      : `<p class="hint">${d == null ? '' : `${fmt(d)} away. `}Get within ${q.radius} m to complete it.</p><div class="actions">${trackBtn(q, 'primary')}${dir}</div>`;
  }
  return `${closeBtn}<div class="quest" style="--c:${color(q)}"><p class="kind">${svg(TYPES[q.type].icon)}${TYPES[q.type].label}</p><h2>${esc(q.title)}</h2><p class="place">${esc(q.place)}, ${AREAS[q.area].name}</p><p class="story">${esc(q.story)}</p>${photos[q.id] ? `<img class="shot" src="${photos[q.id]}" alt="Your photo of ${esc(q.place)}">` : ''}${act}</div>`;
}
const trackBtn = (q, c) => `<button class="${c}" data-act="track">${state.tracked === q.id ? 'Stop tracking' : 'Track quest'}</button>`;

function listView() {
  const list = QUESTS.filter(matches).sort((a, b) => isDone(a) - isDone(b) || (me ? dist(a) - dist(b) : 0));
  return `${closeBtn}<h2 class="sheet-title">${me ? 'Nearest quests' : 'All quests'}</h2>` + (list.map(q => `<button class="row" data-open="${q.id}" style="--c:${color(q)}"><span class="disc">${isDone(q) ? CHECK : glyph(q)}</span><span><strong>${secret(q) ? 'Hidden place' : esc(q.title)}</strong><em>${secret(q) ? AREAS[q.area].name : esc(q.place)}</em></span><span>${isDone(q) ? 'Done' : fmt(dist(q))}</span></button>`).join('')
    || `<p class="empty">No quests match. Try another word or clear the type filters.</p><button class="second" data-act="clear">Clear search and filters</button>`);
}
function journalView() {
  const done = QUESTS.filter(isDone).sort((a, b) => state.done[b.id].at - state.done[a.id].at);
  return `${closeBtn}<h2 class="sheet-title">Journal</h2>${meter('Bengaluru', pct(QUESTS), true)}${Object.entries(AREAS).map(([id, a]) => meter(a.name, pct(inArea(id)))).join('')}` +
    (done.length ? `<div class="entries">${done.map(q => `<button class="entry" data-open="${q.id}" style="--c:${color(q)}">${photos[q.id] ? `<img class="frame" src="${photos[q.id]}" alt="">` : `<span class="frame">${svg(TYPES[q.type].icon)}</span>`}<strong>${esc(q.title)}</strong><small>${esc(q.place)}${state.done[q.id].scout ? ' (scouted)' : ''}</small></button>`).join('')}</div><button class="plain" data-act="reset">Erase all progress</button>`
      : `<p class="empty">Nothing here yet. Places you visit are recorded in these pages, along with any photos you take.</p><button class="primary" data-tab="quests">Find a quest</button>`);
}

let last = '';
function render(moved) {
  for (const q of QUESTS) {
    const { el } = markers[q.id], s = secret(q);
    el.style.display = matches(q) || q.id === openId || q.id === state.tracked ? '' : 'none'; el.style.setProperty('--c', color(q));
    for (const [c, v] of [['got', isDone(q)], ['secret', s], ['near', !isDone(q) && !s && near(q)], ['on', q.id === openId]]) el.classList.toggle(c, !!v);
    const html = `<span>${isDone(q) ? CHECK : glyph(q)}</span>`; if (el.dataset.h !== html) el.innerHTML = el.dataset.h = html;
    el.setAttribute('aria-label', s ? 'Hidden place' : `${q.title}, ${q.place}${isDone(q) ? ', completed' : ''}`);
  }
  for (const [id, el] of areaEls) { el.innerHTML = `${AREAS[id].short} <b>${pct(inArea(id))}%</b>`; el.setAttribute('aria-label', `${AREAS[id].name}, ${pct(inArea(id))}% explored`); }
  $('#total').innerHTML = `${pct(QUESTS)}%<small>explored</small>`;
  document.querySelectorAll('#bar button').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));

  const p = $('#panel'), view = openId ? questView(byId[openId]) : tab === 'quests' ? listView() : tab === 'journal' ? journalView() : '';
  p.hidden = !view; p.classList.toggle('tall', !openId);
  if (view !== last) { const y = p.scrollTop, f = p.contains(document.activeElement) && document.activeElement.dataset; const key = f && (f.act ? `[data-act="${f.act}"]` : f.open ? `[data-open="${f.open}"]` : '');
    p.innerHTML = last = view; p.scrollTop = moved ? y : 0; if (key) p.querySelector(key)?.focus({ preventScroll: true }); }

  const t = byId[state.tracked], tr = $('#tracker'); tr.hidden = !t || openId === t?.id || (!wide() && !!view);
  if (t) {
    const ang = me ? Math.atan2((t.lng - me.lng) * Math.cos(t.lat * Math.PI / 180), t.lat - me.lat) * 180 / Math.PI : 0;
    tr.innerHTML = `<svg viewBox="0 0 24 24" style="transform:rotate(${ang}deg)" aria-hidden="true"><path d="M12 3 19 20l-7-4-7 4Z" fill="currentColor"/></svg><span>${secret(t) ? 'Hidden place' : esc(t.title)}</span><b>${near(t) && !secret(t) ? 'Here' : fmt(dist(t))}</b>`;
  }
  const line = t && me ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[me.lng, me.lat], [t.lng, t.lat]] } }] : [];
  map.getSource('trail')?.setData(fc(line));
  const o = byId[openId];
  map.getSource('reach')?.setData(fc(o && !secret(o) && !isDone(o) ? [circle(o)] : []));
}
const circle = q => { const r = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * 2 * Math.PI; r.push([q.lng + Math.cos(a) * q.radius / 111320 / Math.cos(q.lat * Math.PI / 180), q.lat + Math.sin(a) * q.radius / 110574]); } return poly([r]); };
map.on('load', () => render(true));

function openQuest(id) {
  openId = id; tab = 'map'; render();
  const q = byId[id], h = $('#panel').offsetHeight;
  map.easeTo({ center: [q.lng, q.lat], zoom: Math.max(map.getZoom(), 15), offset: wide() ? [200, 0] : [0, 55 - h / 2], duration: 500 });
}
function setTab(t) { tab = t; openId = null; render(); }

/* ---------- completing ---------- */
let photoFor = null;
function finish(q) {
  if (!near(q) || isDone(q)) return;
  const before = pct(inArea(q.area)); state.done[q.id] = { at: Date.now(), ...(scout && { scout: true }) };
  if (state.tracked === q.id) state.tracked = null;
  save(); render();
  const after = pct(inArea(q.area)), el = $('#done');
  el.innerHTML = `<div class="finish"><p>${esc(q.title)}</p><h1 id="dt">Quest Completed</h1>${meter(AREAS[q.area].name, after)}${after === 100 ? '<p>Every quest in this area is done.</p>' : ''}<button class="primary" data-act="photo">Add a photo</button><button class="plain" data-act="continue">Continue without one</button></div>`;
  const bar = el.querySelector('.meter i'); bar.style.setProperty('--p', before + '%');
  el.hidden = false; el.querySelector('button').focus(); bar.offsetWidth; bar.style.setProperty('--p', after + '%');
  navigator.vibrate?.([60, 40, 120]);
}
async function shrink(file) {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('encode failed')), 'image/jpeg', .82));
}
$('#photo').onchange = async e => {
  const f = e.target.files[0], id = photoFor; e.target.value = ''; if (!f || !id) return;
  try {
    const b = await shrink(f); await store('readwrite', s => s.put(b, id));
    if (photos[id]) URL.revokeObjectURL(photos[id]); photos[id] = URL.createObjectURL(b);
    $('#done').hidden = true; openId = id; render();
  } catch (err) { console.warn(err); $('#done').hidden = true; notice('That photo couldn’t be saved. Try a JPEG or PNG.'); }
};

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-open],[data-tab]'); if (!b) return;
  if (b.dataset.tab) return setTab(b.dataset.tab);
  if (b.dataset.open) return openQuest(b.dataset.open);
  const q = byId[openId];
  ({
    close: () => setTab('map'),
    track: () => { state.tracked = state.tracked === q.id ? null : q.id; save();
      if (state.tracked) { setTab('map'); if (me) map.fitBounds(new ml.LngLatBounds([me.lng, me.lat], [me.lng, me.lat]).extend([q.lng, q.lat]), { padding: wide() ? { left: 460, top: 90, right: 110, bottom: 90 } : { left: 50, right: 90, top: 210, bottom: 90 }, maxZoom: 16 }); } else render(); },
    finish: () => finish(q),
    photo: () => { photoFor = openId; $('#photo').click(); },
    continue: () => { $('#done').hidden = true; setTab('map'); },
    undo: () => { if (!confirm(photos[q.id] ? 'Undo this quest and delete its photo?' : 'Undo this quest?')) return; delete state.done[q.id]; drop(q.id); save(); render(); },
    reset: () => { if (!confirm('Erase all completed quests and photos from this device?')) return; Object.keys(state.done).forEach(drop); state = { done: {}, found: [], tracked: null }; save(); render(); },
    clear: () => { query = $('#search').value = ''; filters.clear(); drawFilters(); render(); },
  })[b.dataset.act]?.();
});
function drop(id) { if (photos[id]) { URL.revokeObjectURL(photos[id]); delete photos[id]; } store('readwrite', s => s.delete(id)).catch(console.warn); }
function drawFilters() { document.querySelectorAll('#filters button').forEach(b => b.setAttribute('aria-pressed', filters.has(b.dataset.type))); }
$('#filters').innerHTML = Object.entries(TYPES).map(([k, t]) => `<button data-type="${k}">${svg(t.icon)}${t.label}</button>`).join(''); drawFilters();
$('#filters').onclick = e => { const k = e.target.closest('button')?.dataset.type; if (!k) return; filters.has(k) ? filters.delete(k) : filters.add(k); openId = null; drawFilters(); render(); };
$('#search').oninput = e => { query = e.target.value.trim().toLowerCase(); openId = null; tab = query ? 'quests' : 'map'; render(); };
$('#tracker').onclick = () => openQuest(state.tracked);
$('#scout').onclick = () => setScout(!scout);
$('#locate').onclick = locate;
$('#begin').onclick = () => { $('#welcome').hidden = true; locate(); };
$('#beginScout').onclick = () => { $('#welcome').hidden = true; setScout(true); };
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('#done').hidden) $('#done').hidden = true; else if ($('#welcome').hidden) setTab('map'); });

render(); loadPhotos().then(() => render(true));
window.questApp = { map, moveTo, setScout, get state() { return state; } }; // for debugging in the console
