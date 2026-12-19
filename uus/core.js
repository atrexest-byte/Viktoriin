/* =====================================================================
   Mälumäng – ühine põhi (andmebaas, abifunktsioonid, helid, kujundus)
   ===================================================================== */
'use strict';
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDagLeUEEDqd1dVJayFP2YQVAMzPRYqIFE",
  authDomain: "jouluohtu-viktoriin.firebaseapp.com",
  databaseURL: "https://jouluohtu-viktoriin-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "jouluohtu-viktoriin",
  storageBucket: "jouluohtu-viktoriin.firebasestorage.app",
  messagingSenderId: "1030366740230",
  appId: "1:1030366740230:web:54e56fbf67d9996b486887"
};
const PIN_SALT = 'vaskna-malumang:';
const PIN_HASH = '6e03060dab04bd6741c5057797296ad0fd85f49153ee8777adad092e330a00ec';
const LIB = 'games/_lib';                 // küsimused, pildid, ajalugu, auhall
const URLP = new URLSearchParams(location.search);
const DEMO = URLP.has('demo');            // ?demo = proovimine ilma andmebaasita (ainult ühes brauseris)

/* ---------- abifunktsioonid ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const norm = s => String(s || '').toLowerCase().normalize('NFC').replace(/[^0-9a-zäöõüšž]+/g, ' ').trim();
const sameKey = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const rid = n => { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint32Array(n)); let s = ''; for (const x of r) s += c[x % c.length]; return s; };
const fmt1 = x => x.toFixed(1).replace('.', ',');
const pad2 = n => String(n).padStart(2, '0');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LS = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const SS = DEMO ? {
  get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
} : LS;
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); });
const qsize = t => t.length < 130 ? 'qs1' : t.length < 230 ? 'qs2' : t.length < 360 ? 'qs3' : 'qs4';
const mainAns = a => String(a || '').replace(/\s*\(.*\)\s*$/, '').trim();
async function sha256(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }

/* ---------- andmebaas ---------- */
function localBackend() {
  const K = 'mm-demo', bc = 'BroadcastChannel' in window ? new BroadcastChannel('mm-demo') : null, subs = [];
  /* käitub nagu Firebase: tühjad harud kaovad, numbrivõtmetega harud tulevad massiivina, undefined on keelatud */
  const fbn = v => { if (v === null || typeof v !== 'object') return v; const o = {}; for (const k in v) { const c = fbn(v[k]); if (c !== null && c !== undefined) o[k] = c; } const ks = Object.keys(o); if (!ks.length) return null;
    if (ks.every(k => /^(0|[1-9]\d*)$/.test(k))) { const mx = Math.max(...ks.map(Number)); if (ks.length * 2 > mx + 1) { const a = []; for (let i = 0; i <= mx; i++) a.push(o[i] === undefined ? null : o[i]); return a; } } return o; };
  const chk = (v, p) => { if (v === undefined) throw new Error('Firebase: undefined väärtus ' + p); if (v && typeof v === 'object') for (const k in v) { if (/[.#$\[\]]/.test(k)) throw new Error('Firebase: vigane võti ' + k); chk(v[k], p + '/' + k); } };
  const read = () => { try { return fbn(JSON.parse(localStorage.getItem(K))) || {}; } catch (e) { return {}; } };
  const getAt = (t, p) => p.split('/').reduce((o, k) => o == null ? undefined : o[k], t);
  const setAt = (t, p, v) => { const ks = p.split('/'); let o = t; for (let i = 0; i < ks.length - 1; i++) { if (typeof o[ks[i]] !== 'object' || o[ks[i]] === null) o[ks[i]] = {}; o = o[ks[i]]; } const l = ks[ks.length - 1]; if (v === null || v === undefined) delete o[l]; else o[l] = JSON.parse(JSON.stringify(v)); };
  const fire = () => { const t = read(); subs.forEach(s => s.cb(getAt(t, s.p) ?? null)); };
  if (bc) bc.onmessage = fire; else addEventListener('storage', e => { if (e.key === K) fire(); });
  const write = f => { const t = read(); f(t); try { localStorage.setItem(K, JSON.stringify(t)); } catch (e) { console.warn(e); } bc && bc.postMessage(1); setTimeout(fire); return Promise.resolve(); };
  return {
    offset: () => 0, conn: cb => cb(true), online: () => {}, onDisc: () => {}, offDisc: () => {},
    get: p => Promise.resolve(getAt(read(), p) ?? null),
    set: (p, v) => { chk(v, p); return write(t => setAt(t, p, v)); },
    update: (p, o) => { for (const k in o) chk(o[k], p + '/' + k); return write(t => { for (const k in o) setAt(t, p + '/' + k, o[k]); }); },
    push: (p, v) => { const k = Date.now().toString(36) + rid(4); return write(t => setAt(t, p + '/' + k, v)).then(() => k); },
    remove: p => write(t => setAt(t, p, null)),
    on(p, cb) { const s = { p, cb }; subs.push(s); setTimeout(() => cb(getAt(read(), p) ?? null)); return () => { const i = subs.indexOf(s); if (i >= 0) subs.splice(i, 1); }; }
  };
}
async function fbBackend(cfg) {
  await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
  await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js');
  firebase.initializeApp(cfg); const db = firebase.database(); let off = 0;
  db.ref('.info/serverTimeOffset').on('value', s => { off = s.val() || 0; });
  return {
    offset: () => off,
    conn: cb => db.ref('.info/connected').on('value', s => cb(!!s.val())),
    online: () => { try { db.goOffline(); db.goOnline(); } catch (e) {} },
    onDisc: (p, v) => { try { v === null ? db.ref(p).onDisconnect().remove() : db.ref(p).onDisconnect().set(v); } catch (e) {} },
    offDisc: p => { try { db.ref(p).onDisconnect().cancel(); } catch (e) {} },
    get: p => db.ref(p).get().then(s => s.val()),
    set: (p, v) => db.ref(p).set(v),
    update: (p, o) => db.ref(p).update(o),
    push: (p, v) => { const r = db.ref(p).push(); return r.set(v).then(() => r.key); },
    remove: p => db.ref(p).remove(),
    on(p, cb) { const r = db.ref(p), h = s => cb(s.val()); r.on('value', h); return () => r.off('value', h); }
  };
}
let DB = null;
async function initDB() { DB = DEMO ? localBackend() : await fbBackend(FIREBASE_CONFIG); return DB; }
const now = () => Date.now() + (DB ? DB.offset() : 0);

/* ---------- ühendus ---------- */
function watchConnection(msg) {
  const net = $('#net'); if (!net) return; $('#netmsg').textContent = msg;
  let online = true, everOn = false, t = null;
  DB.conn(c => { online = c; clearTimeout(t); if (c) { everOn = true; net.hidden = true; } else t = setTimeout(() => { if (!online) net.hidden = false; }, everOn ? 1500 : 6000); });
  let hid = 0;
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { hid = Date.now(); return; } if (Date.now() - hid > 1500) DB.online(); });
  addEventListener('pageshow', e => { if (e.persisted) DB.online(); });
  addEventListener('online', () => DB.online());
}

/* ---------- PIN ---------- */
async function pinGate(root, title) {
  if (LS.get('mm-pin') === PIN_HASH) return true;
  return new Promise(res => {
    root.innerHTML = `<div class="pinwrap"><div class="brand"><span class="logo">${ICONS.kuusk}</span><div><h1>${esc(title || 'Mälumäng')}</h1><p>Saatejuhi vaade</p></div></div>
      <form class="panel pinbox" id="pinf"><label for="pin">Sisesta PIN</label><input id="pin" inputmode="numeric" autocomplete="off" maxlength="8" class="pinin" required>
      <p class="err" id="pinerr" hidden>Vale PIN. Proovi uuesti.</p><button class="btn" type="submit">Ava →</button>
      <p class="muted small">Mängijad ei pea PIN-i sisestama: nemad skännivad teleris QR-koodi.</p></form></div>`;
    $('#pin').focus();
    $('#pinf').onsubmit = async e => { e.preventDefault(); const h = await sha256(PIN_SALT + $('#pin').value.trim()); if (h === PIN_HASH) { LS.set('mm-pin', h); res(true); } else { $('#pinerr').hidden = false; $('#pin').value = ''; $('#pin').focus(); } };
  });
}

/* ---------- pildid ---------- */
function resizeFile(file, max, square, q = .82) {
  return new Promise((ok, no) => {
    const r = new FileReader(); r.onerror = no;
    r.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => {
      let sw = im.width, sh = im.height, sx = 0, sy = 0;
      if (square) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; }
      const sc = Math.min(1, max / Math.max(sw, sh)), c = document.createElement('canvas');
      c.width = Math.round(sw * sc); c.height = Math.round(sh * sc);
      c.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, c.width, c.height);
      ok({ url: c.toDataURL('image/jpeg', q), w: c.width, h: c.height });
    }; im.src = r.result; };
    r.readAsDataURL(file);
  });
}
const kb = url => Math.round(String(url || '').length * .75 / 1024);
const MEDIA = {}; // vahemälu: id -> {tv, ph}
async function getMedia(id, size) {
  if (!id) return null;
  if (MEDIA[id] && MEDIA[id][size]) return MEDIA[id][size];
  const v = await DB.get(`${LIB}/media/${id}/${size}`); MEDIA[id] = MEDIA[id] || {}; MEDIA[id][size] = v; return v;
}

/* ---------- YouTube ---------- */
const ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/); return m ? m[1] : null; };
const toSec = s => { s = String(s || '').trim(); if (!s) return 0; const p = s.split(':').map(Number); return p.reduce((a, b) => a * 60 + (b || 0), 0); };
let ytReady = null;
function loadYT() { if (ytReady) return ytReady; ytReady = new Promise(res => { if (window.YT && YT.Player) return res(); window.onYouTubeIframeAPIReady = () => res(); loadScript('https://www.youtube.com/iframe_api').catch(() => res()); }); return ytReady; }
async function checkYT(id) {
  await loadYT(); if (!window.YT || !YT.Player) return 'unknown';
  return new Promise(res => {
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:-9999px;width:200px;height:120px'; const inner = document.createElement('div'); d.appendChild(inner); document.body.appendChild(d);
    let done = false; const fin = r => { if (done) return; done = true; try { p.destroy(); } catch (e) {} d.remove(); res(r); };
    const p = new YT.Player(inner, { videoId: id, width: 200, height: 120, playerVars: { mute: 1, autoplay: 1, playsinline: 1 },
      events: { onError: e => fin([101, 150].includes(e.data) ? 'blocked' : 'missing'), onStateChange: e => { if (e.data === 1 || e.data === 3) fin('ok'); } } });
    setTimeout(() => fin('ok'), 7000);
  });
}

/* ---------- kujundus: teemad ja ikoonid ---------- */
const treesURL = (fill, op) => { let sd = 3, x = -20, p = ''; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647; while (x < 1660) { const w = 30 + r() * 50, h = 60 + r() * 90; p += `<path d='M${x | 0} 160L${(x + w / 2) | 0} ${(160 - h) | 0}L${(x + w) | 0} 160Z'/>`; x += w * .6 + r() * 15; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 160' preserveAspectRatio='none'><g fill='${fill}' fill-opacity='${op}'>${p}</g></svg>`)}") bottom center/100% 16% no-repeat`; };
const SNOW = 'radial-gradient(circle at 20% 30%,rgba(255,255,255,.22) 0 1px,transparent 1.6px) 0 0/46px 46px,radial-gradient(circle at 65% 70%,rgba(255,255,255,.13) 0 1.4px,transparent 2px) 0 0/73px 73px,radial-gradient(circle at 40% 85%,rgba(255,255,255,.09) 0 2px,transparent 2.6px) 0 0/121px 121px';
const THEMES = {
  joul: { n: 'Jõuluöö', acc: '#d8433a', pan: '#16241f', bg: () => `${SNOW},${treesURL('#07100d', .75)},radial-gradient(110% 70% at 50% 0%,#1a3a30 0%,#0c1613 70%)`, base: '#0c1613' },
  talv: { n: 'Talveöö', acc: '#3d8bfd', pan: '#14223a', bg: () => `${SNOW},${treesURL('#050b16', .8)},radial-gradient(110% 70% at 50% 0%,#24476e 0%,#0a1220 70%)`, base: '#0a1220' },
  jaan: { n: 'Jaaniõhtu', acc: '#f2762e', pan: '#2a1a33', bg: () => `radial-gradient(circle at 30% 40%,rgba(255,200,90,.35) 0 1.2px,transparent 2px) 0 0/37px 37px,${treesURL('#120a18', .9)},radial-gradient(70% 45% at 50% 100%,rgba(240,120,50,.75) 0%,transparent 70%),linear-gradient(#1a1030,#3b1e3c)`, base: '#1a1030' },
  meri: { n: 'Meri', acc: '#e8a32c', pan: '#0e3550', bg: () => 'radial-gradient(circle at 50% 50%,rgba(255,255,255,.07) 0 1px,transparent 1.6px) 0 0/30px 30px,radial-gradient(120% 60% at 50% 110%,#1d7a99 0%,transparent 60%),radial-gradient(100% 70% at 50% 0%,#11577a 0%,#06283d 75%)', base: '#06283d' },
  klass: { n: 'Klassika', acc: '#d8433a', pan: '#1e2125', bg: () => 'radial-gradient(100% 70% at 50% 0%,#262a30 0%,#131518 70%)', base: '#131518' }
};
const W_ = '#fff';
const ICONS = {
  kuusk: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3.5l1.9 4 4.4.5-3.3 3 .9 4.3L24 13.1l-3.9 2.2.9-4.3-3.3-3 4.4-.5z" fill="#f2c14e"/><path d="M24 15 13 28h5l-8 9h28l-8-9h5z" fill="#fff"/><path d="M24 15l-5.5 6.5h11z" fill="#fff" opacity=".85"/><rect x="21" y="37" width="6" height="6" rx="1" fill="#fff" opacity=".9"/><circle cx="19" cy="31" r="1.6" fill="#ff5b3a"/><circle cx="28.5" cy="26" r="1.5" fill="#f2c14e"/><circle cx="30" cy="34" r="1.6" fill="#f2c14e"/><circle cx="22" cy="24.5" r="1.3" fill="#ff5b3a"/></svg>',
  taht: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5l5.6 11.6 12.8 1.8-9.3 9 2.3 12.7L24 34.1 12.6 40.1l2.3-12.7-9.3-9 12.8-1.8z" fill="${W_}"/></svg>`,
  helves: `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="${W_}" stroke-width="3" stroke-linecap="round" fill="none"><path d="M24 6v36M8.4 15l31.2 18M8.4 33l31.2-18"/><path d="M19 9l5 5 5-5M19 39l5-5 5 5M9 21l6-2-2-6M39 27l-6 2 2 6M9 27l6 2-2 6M39 21l-6-2 2-6"/></g></svg>`,
  tuli: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5c2 7 11 11 11 22a11 11 0 0 1-22 0c0-6 4-9 5-14 2 3 2 6 4 7 1-5 0-10 2-15z" fill="${W_}"/><path d="M24 28c1.5 3 5.5 4.5 5.5 8.5a5.5 5.5 0 0 1-11 0c0-3.5 3.5-4.5 5.5-8.5z" fill="#ffb347"/></svg>`,
  lill: `<svg viewBox="0 0 48 48" aria-hidden="true"><g fill="${W_}"><circle cx="24" cy="13" r="7.5"/><circle cx="35" cy="24" r="7.5"/><circle cx="24" cy="35" r="7.5"/><circle cx="13" cy="24" r="7.5"/></g><circle cx="24" cy="24" r="5.5" fill="#f0c45a"/></svg>`,
  kysi: `<svg viewBox="0 0 48 48" aria-hidden="true"><text x="24" y="37" text-anchor="middle" font-family="Playfair Display,Georgia,serif" font-size="36" font-weight="700" fill="${W_}">?</text></svg>`,
  raamat: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 12c6.5-2 11.5-1 16 2v24c-4.5-3-9.5-4-16-2z" fill="${W_}"/><path d="M41 12c-6.5-2-11.5-1-16 2v24c4.5-3 9.5-4 16-2z" fill="${W_}" opacity=".78"/></svg>`,
  pall: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16" fill="${W_}"/><path d="M24 8v32M8 24h32M13 12.5c5.5 6 5.5 17 0 23M35 12.5c-5.5 6-5.5 17 0 23" stroke="#c8432f" stroke-width="2" fill="none"/></svg>`
};
const ICN = { kuusk: 'Kuusk', taht: 'Täht', helves: 'Lumehelves', tuli: 'Jaanituli', lill: 'Lill', kysi: 'Küsimärk', raamat: 'Raamat', pall: 'Pall' };
const LOGO = ICONS.kuusk;
function iconHTML(s) { return s && s.ic === 'oma' && s.icimg ? `<img src="${esc(s.icimg)}" alt="">` : (ICONS[s && s.ic] || LOGO); }
/* teema rakendamine: muutujad dokumendile või elemendile */
function applyTheme(s, el = document.documentElement, bgUrl = null) {
  const t = THEMES[s && s.th] || THEMES.joul;
  const bg = s && s.th === 'oma' && bgUrl ? `linear-gradient(rgba(5,10,8,.55),rgba(5,10,8,.55)),url("${bgUrl}") center/cover` : (s && s.th === 'oma' ? THEMES.joul.bg() : t.bg());
  el.style.setProperty('--tbg', bg);
  el.style.setProperty('--acc', s && s.th === 'oma' ? '#d8433a' : t.acc);
  el.style.setProperty('--panel', s && s.th === 'oma' ? 'rgba(16,24,22,.95)' : t.pan);
  el.style.setProperty('--bgbase', s && s.th === 'oma' ? '#0c1613' : t.base);
}

/* ---------- jõuluhelid ---------- */
const SFX = (() => {
  let AC = null, OUT = null, NB = null, muted = LS.get('mm-mute') === '1', mb = [];
  const unlock = () => { try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); const c = AC.createDynamicsCompressor(); OUT = AC.createGain(); OUT.gain.value = .65; OUT.connect(c); c.connect(AC.destination); } if (AC.state === 'suspended') AC.resume(); } catch (e) {} };
  const tone = (f, t, dur, vol = .2, type = 'sine', f2 = null, att = .006) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(OUT); o.start(t); o.stop(t + dur + .05); };
  const bell = (f, t, dur = 1.3, vol = .2) => { tone(f, t, dur, vol); tone(f * 2.76, t, dur * .45, vol * .32); tone(f * 5.4, t, dur * .22, vol * .14); };
  const tubular = (f, t, vol = .2) => { tone(f, t, 3.2, vol); tone(f * 2.01, t, 2.4, vol * .5); tone(f * 3.03, t, 1.7, vol * .3); tone(f * 4.17, t, 1.1, vol * .2); };
  const nb = () => { if (!NB) { NB = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NB; };
  const noise = (t, dur, f = 3000, vol = .1, q = 1, type = 'bandpass', f2 = null) => { const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nb(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.05, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(OUT); s.start(t, Math.random()); s.stop(t + dur + .05); };
  const jingle = (t, v = .16) => { noise(t, .13, 7000, v, 1, 'highpass'); [3100, 4300, 5500, 6900].forEach(f => tone(f * (1 + Math.random() * .03), t + Math.random() * .012, .2, v * .22)); };
  const sleigh = (t, n = 8, st = .11) => { for (let i = 0; i < n; i++) jingle(t + i * st, i % 2 ? .09 : .17); };
  const roll = (t, dur) => { const n = Math.round(dur / .035); for (let i = 0; i < n; i++) noise(t + i * .035, .07, 900 + i * 4, .03 + .17 * i / n, .8); };
  const crash = t => { noise(t, 1.8, 4500, .22, 1, 'highpass'); tone(70, t, .5, .5); tone(110, t, .4, .3); };
  const NOTE = { C4: 261.6, D4: 293.7, E4: 329.6, F4: 349.2, G4: 392, A4: 440, B4: 493.9, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const S = {
    join: t => { jingle(t); bell(1568, t + .04, 1, .14); },
    question: t => { sleigh(t, 6); bell(784, t + .12); bell(1047, t + .26); bell(1319, t + .4, 1.6); },
    tick: t => { tone(980, t, .07, .32, 'triangle'); noise(t, .03, 2600, .14, 3); },
    tickhi: t => { tone(1500, t, .07, .36, 'triangle'); noise(t, .03, 2600, .16, 3); },
    done: t => { [1568, 1319, 1047, 784].forEach((f, i) => bell(f, t + i * .13, 1.4, .2)); jingle(t + .6, .1); },
    joker: t => { for (let i = 0; i < 14; i++) bell(1200 * 2 ** (i / 8), t + i * .045, .6, .09); jingle(t + .65, .14); bell(2093, t + .7, 1.2, .15); },
    secret: t => { tubular(220, t, .18); tubular(261.6, t + .55, .14); tubular(207.7, t + 1.1, .18); },
    place: t => { roll(t, 1.4); crash(t + 1.45); bell(1047, t + 1.45, 1.4, .22); bell(1568, t + 1.45, 1.4, .12); },
    winner: t => { roll(t, 2.5); crash(t + 2.55); const b = .25, mel = [['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['E5', 1], ['E5', 2], ['E5', 1], ['G5', 1], ['C5', 1.5], ['D5', .5], ['E5', 4], ['F5', 1], ['F5', 1], ['F5', 1.5], ['F5', .5], ['F5', 1], ['E5', 1], ['E5', 1], ['E5', .5], ['E5', .5], ['E5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 2], ['G5', 2]];
      let x = t + 2.8; mel.forEach(([n, d]) => { bell(NOTE[n], x, Math.max(.6, d * b * 2), .24); x += d * b; }); for (let i = 0; i < 16; i++) jingle(t + 2.8 + i * b * 2, .11); [523.25, 659.25, 783.99, 1046.5].forEach(f => bell(f, x + .05, 2.4, .16)); sleigh(x + .05, 10, .08); },
    pop: t => tone(820, t, .09, .09, 'sine', 1300),
    twinkle: t => { [1568, 2093, 2637].forEach((f, i) => bell(f, t + i * .06, .5, .05)); },
    creak: t => { tone(96, t, .42, .05, 'sawtooth', 68, .06); noise(t, .42, 650, .05, 7, 'bandpass', 480); noise(t + .4, .03, 2600, .13, 2); },
    giftpop: t => { for (let i = 0; i < 9; i++) noise(t + Math.random() * .4, .05 + Math.random() * .05, 2500 + Math.random() * 3000, .07 + Math.random() * .06, 1.4); tone(600, t + .45, .1, .1, 'sine', 1250); bell(1568, t + .5, .7, .06); },
    shake: t => { [0, .13, .26].forEach(d => noise(t + d, .11, 5000, .09, .7, 'highpass')); [2349, 2793, 3136, 3729].forEach((f, i) => bell(f, t + .45 + i * .08, .8, .045)); },
    boing: t => { tone(250, t, .28, .12, 'sine', 640); for (let i = 0; i < 6; i++) { noise(t + .05 + i * .07, .1, 7000, .06, 1, 'highpass'); tone(3300 + Math.random() * 900, t + .05 + i * .07, .15, .025); } },
    gliss: t => { [1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637].forEach((f, i) => bell(f, t + i * .07, .7, .05)); },
    whoosh: t => { noise(t, .42, 500, .16, .9, 'bandpass', 3200); tone(170, t + .34, .14, .12); }
  };
  const play = k => { if (muted || !AC || AC.state !== 'running' || !S[k]) return; try { S[k](AC.currentTime + .04); } catch (e) {} };
  const musicbox = (reps = 1) => { if (muted || !AC) return 23 * reps; stopMusic(); const N = NOTE;
    const m = [['G4', 1.5], ['A4', .5], ['G4', 1], ['E4', 3], ['G4', 1.5], ['A4', .5], ['G4', 1], ['E4', 3], ['D5', 2], ['D5', 1], ['B4', 3], ['C5', 2], ['C5', 1], ['G4', 3], ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', .5], ['A4', 1], ['G4', 1.5], ['A4', .5], ['G4', 1], ['E4', 3], ['A4', 2], ['A4', 1], ['C5', 1.5], ['B4', .5], ['A4', 1], ['G4', 1.5], ['A4', .5], ['G4', 1], ['E4', 3], ['D5', 2], ['D5', 1], ['F5', 1.5], ['D5', .5], ['B4', 1], ['C5', 3], ['E5', 3], ['C5', 1], ['G4', 1], ['E4', 1], ['G4', 1.5], ['F4', .5], ['D4', 1], ['C4', 6]];
    const b = .32, t0 = AC.currentTime + .2; let x = t0; for (let r = 0; r < reps; r++) m.forEach(([n, d]) => { const at = x; mb.push(setTimeout(() => { if (AC && !muted) bell(N[n] * 2, AC.currentTime + .01, Math.max(.8, d * b * 2.2), .09); }, (at - AC.currentTime) * 1000)); x += d * b; });
    return x - t0; };
  const stopMusic = () => { mb.forEach(clearTimeout); mb = []; };
  return { unlock, play, musicbox, stopMusic, get muted() { return muted; }, setMuted(v) { muted = v; LS.set('mm-mute', v ? '1' : '0'); if (v) stopMusic(); } };
})();

/* ---------- efektid ---------- */
function burst(n = 70) { const b = document.createElement('div'); b.className = 'burst'; b.innerHTML = Array.from({ length: n }, () => `<i style="left:${(Math.random() * 100).toFixed(1)}%;animation-delay:${(Math.random() * 1.8).toFixed(2)}s;transform:scale(${(.5 + Math.random()).toFixed(2)})"></i>`).join(''); document.body.appendChild(b); setTimeout(() => b.remove(), 6000); }
function fireworks(box, count = 7) { const cols = ['#f0c45a', '#e8574e', '#5bd6a0', '#7cb7ff', '#fff']; for (let k = 0; k < count; k++) setTimeout(() => { if (!box.isConnected) return; const f = document.createElement('div'); f.className = 'fw'; f.style.left = (12 + Math.random() * 76) + '%'; f.style.top = (12 + Math.random() * 45) + '%'; const c = cols[k % cols.length]; f.innerHTML = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, r = 6 + Math.random() * 4; return `<i style="background:${c};--x:${(Math.cos(a) * r).toFixed(1)}em;--y:${(Math.sin(a) * r).toFixed(1)}em"></i>`; }).join(''); box.appendChild(f); SFX.play('twinkle'); setTimeout(() => f.remove(), 1500); }, k * 650); }
let wakeLock = null;
async function keepAwake() { try { if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } } catch (e) {} }
const fsOK = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const isFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function toggleFS() { try { const d = document, e = d.documentElement; const r = isFS() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (e.requestFullscreen || e.webkitRequestFullscreen).call(e); if (r && r.catch) r.catch(() => {}); } catch (e) {} }

/* ---------- mängu arvutused (sama teler, pult ja mängija) ---------- */
const Game = {
  N: G => (G && G.qs ? Object.keys(G.qs).length : 0),
  S: G => (G && G.state) || { phase: 'lobby', q: 0 },
  set: G => (G && G.meta && G.meta.set) || {},
  hide: G => { const n = Game.N(G), p = (Game.set(G).pub ?? 75) / 100; return p >= 1 ? n : Math.max(1, Math.floor(n * p)); },
  players: G => Object.entries((G && G.players) || {}).sort((a, b) => (a[1].t || 0) - (b[1].t || 0)),
  ans: (G, i, id) => { const v = G && G.answers && G.answers[i] && G.answers[i][id]; return v == null || String(v).trim() === '' ? null : String(v); },
  mark: (G, i, id) => { const v = G && G.marks && G.marks[i] && G.marks[i][id]; return v == null ? null : +v; },
  jok: (G, id, i) => !!(G && G.jokers && G.jokers[id] && G.jokers[id][i]),
  jokUsed: (G, id) => Object.values((G && G.jokers && G.jokers[id]) || {}).filter(Boolean).length,
  pts: (G, i, id) => (Game.mark(G, i, id) || 0) * (Game.jok(G, id, i) ? 2 : 1),
  lastScored: G => { const s = Game.S(G); if (['vote', 'voteres', 'reveal', 'credits', 'end'].includes(s.phase)) return Game.N(G) - 1; return s.phase === 'grading' ? s.q : s.q - 1; },
  table(G, upto) {
    const m = upto ?? Game.lastScored(G), s = Game.S(G);
    const rows = Game.players(G).map(([id, p]) => { let sc = 0; for (let i = 0; i <= m; i++) sc += Game.pts(G, i, id); return { id, p, name: p.name || '?', s: sc, t: p.t || 0, g: s.phase === 'grading' ? Game.pts(G, s.q, id) : 0 }; });
    rows.sort((x, y) => y.s - x.s || x.t - y.t);
    let pl = 0, prev = -1; rows.forEach((r, i) => { if (r.s !== prev) { pl = i + 1; prev = r.s; } r.pl = pl; });
    return rows;
  },
  avatar: p => p && p.self ? p.self : (AVU[(p && p.av) || 'rebane'] || AVU.rebane),
  groups(G, q) { // täpselt samad vastused koos
    const g = []; Game.players(G).forEach(([id, p]) => { const a = Game.ans(G, q, id); const k = a == null ? '\u0000' + id : sameKey(a); let x = g.find(y => y.k === k); if (!x) { x = { k, a, ids: [] }; g.push(x); } x.ids.push(id); });
    return g;
  },
  stats(G) {
    const ps = Game.players(G), last = Game.N(G) - 1; if (!ps.length || last < 0) return null;
    const best = f => ps.map(([id, p]) => ({ id, name: p.name, p, v: f(id) })).sort((a, b) => b.v - a.v)[0];
    const threes = best(id => { let c = 0; for (let i = 0; i <= last; i++) if (Game.mark(G, i, id) === 3) c++; return c; });
    const streak = best(id => { let b = 0, c = 0; for (let i = 0; i <= last; i++) { if ((Game.mark(G, i, id) || 0) > 0) { c++; b = Math.max(b, c); } else c = 0; } return b; });
    const rankAt = q => { const r = ps.map(([id]) => { let c = 0; for (let i = 0; i <= q; i++) c += Game.pts(G, i, id); return { id, c }; }).sort((a, b) => b.c - a.c); const m = {}; r.forEach((x, i) => m[x.id] = i + 1); return m; };
    const r1 = rankAt(Math.floor(last / 2)), r2 = rankAt(last), climb = best(id => r1[id] - r2[id]);
    const jb = best(id => { let s = 0; const jj = (G.jokers && G.jokers[id]) || {}; Object.keys(jj).forEach(i => { if (jj[i]) s += (Game.mark(G, +i, id) || 0); }); return s; });
    const qs = []; for (let i = 0; i <= last; i++) { const v = ps.map(([id]) => Game.mark(G, i, id) || 0); qs.push({ i, avg: v.reduce((a, b) => a + b, 0) / v.length }); } qs.sort((a, b) => a.avg - b.avg);
    let total = 0, answers = 0; ps.forEach(([id]) => { for (let i = 0; i <= last; i++) { total += Game.pts(G, i, id); if (Game.ans(G, i, id) != null) answers++; } });
    const maxp = ps.length * (last + 1) * 3;
    return { threes, streak, climb, jb, hard: qs[0], easy: qs[qs.length - 1], total, answers, maxp };
  },
  series(G) { const N = Game.N(G); return Game.players(G).map(([id, p]) => { let c = 0; const pts = [0]; for (let i = 0; i < N; i++) { c += Game.pts(G, i, id); pts.push(c); } return { name: p.name, pts }; }); }
};
const COLORS = ['#f0c45a', '#e8574e', '#5bd6a0', '#7cb7ff', '#d59cff', '#ff9f5a', '#9ad0c2', '#c9c2b0', '#f78fb3', '#a3d977'];
function chartSVG(ser) {
  if (!ser.length) return ''; const last = ser[0].pts.length - 1; if (last < 1) return '';
  const fin = x => x.pts[x.pts.length - 1], max = Math.max(1, ...ser.map(fin));
  const W = 640, H = 250, L = 34, R = 96, T = 12, Bm = 28, X = i => L + i * (W - L - R) / last, Y = v => H - Bm - v * (H - T - Bm) / max;
  const rank = ser.slice().sort((a, b) => fin(b) - fin(a)); let g = '';
  const step = max > 80 ? 20 : max > 40 ? 10 : 5; for (let v = 0; v <= max; v += step) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2a3d35"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end" fill="#a6b3ab" font-size="11">${v}</text>`;
  [...new Set([1, Math.ceil(last / 2), last])].forEach(i => { g += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" fill="#a6b3ab" font-size="11">${i}.</text>`; });
  const lab = []; rank.forEach((s, k) => { const col = COLORS[k % COLORS.length]; g += `<path d="${s.pts.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ')}" fill="none" stroke="${col}" stroke-width="${k < 3 ? 3 : 2}" stroke-linejoin="round" opacity="${k < 6 ? 1 : .5}"/>`;
    if (k < 8) { let y = Y(fin(s)); while (lab.some(o => Math.abs(o - y) < 13)) y += 13; lab.push(y); g += `<circle cx="${X(last)}" cy="${Y(fin(s))}" r="4" fill="${col}"/><text x="${X(last) + 9}" y="${y + 4}" fill="${col}" font-size="13" font-weight="600">${esc(s.name)}</text>`; } });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Punktide kulg">${g}</svg>`;
}

/* ---------- vastuse avamise stiilid (5, vahetuvad iga viiendiku järel) ---------- */
const REVEAL = (() => {
  const ST = [['Advendikalendri luuk', 'creak', 1500], ['Kingipakk ja silt', 'giftpop', 1450], ['Lumekera', 'shake', 1500], ['Päkapikk sildiga', 'boing', 1150], ['Langev täht', 'gliss', 1550]];
  const HOLLY = '<svg class="holly" viewBox="0 0 60 40"><path d="M30 22 C22 10 8 12 4 4 C6 14 2 18 6 24 C12 20 20 26 30 22Z" fill="#2e7d4f"/><path d="M30 22 C38 10 52 12 56 4 C54 14 58 18 54 24 C48 20 40 26 30 22Z" fill="#3f9a5f"/><circle cx="27" cy="25" r="4.2" fill="#d3303a"/><circle cx="34" cy="26" r="4.2" fill="#c0262f"/><circle cx="30.5" cy="19.5" r="4" fill="#e04048"/></svg>';
  const BOW = '<svg class="bow" viewBox="0 0 120 60"><path d="M60 40 C40 10 10 6 12 26 C14 42 40 44 60 40Z" fill="#2e9a5a"/><path d="M60 40 C80 10 110 6 108 26 C106 42 80 44 60 40Z" fill="#27874f"/><path d="M56 40 L44 60 L52 58 L58 44Z M64 40 L76 60 L68 58 L62 44Z" fill="#2e9a5a"/><ellipse cx="60" cy="40" rx="8" ry="7" fill="#1f7a45"/></svg>';
  const GLOBE = '<svg viewBox="0 0 200 216"><defs><radialGradient id="gg" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#e9f6ff" stop-opacity=".55"/><stop offset=".6" stop-color="#9fc8e6" stop-opacity=".28"/><stop offset="1" stop-color="#5d8fb8" stop-opacity=".5"/></radialGradient><clipPath id="gc"><circle cx="100" cy="92" r="88"/></clipPath><linearGradient id="gb" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b07a45"/><stop offset="1" stop-color="#6b4423"/></linearGradient></defs><g clip-path="url(#gc)"><rect width="200" height="200" fill="#1b3c5c"/><ellipse cx="100" cy="168" rx="120" ry="42" fill="#eef5fa"/><path d="M58 150 L70 118 L82 150Z M62 136 L70 112 L78 136Z" fill="#2e7d4f"/><rect x="68" y="150" width="4" height="8" fill="#6b4423"/><path d="M104 148 L104 126 L124 110 L144 126 L144 148Z" fill="#c8312f"/><path d="M100 128 L124 106 L148 128" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="118" y="132" width="12" height="16" fill="#6b4423"/><rect x="132" y="128" width="8" height="8" fill="#ffd56b"/></g><circle cx="100" cy="92" r="88" fill="url(#gg)" stroke="rgba(255,255,255,.55)" stroke-width="2"/><path d="M44 46 A72 72 0 0 1 96 22" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/><path d="M38 172 L162 172 L176 212 L24 212Z" fill="url(#gb)"/><rect x="34" y="168" width="132" height="10" rx="4" fill="#d9a441"/></svg>';
  const HEAD = '<svg class="head" viewBox="0 0 120 130"><path d="M22 92 L4 78 L24 108Z" fill="#f2c6a0"/><path d="M98 92 L116 78 L96 108Z" fill="#f2c6a0"/><circle cx="60" cy="96" r="36" fill="#f2c6a0"/><path d="M18 70 C24 40 46 16 96 6 C82 26 82 46 92 70Z" fill="#c8312f"/><circle cx="97" cy="8" r="9" fill="#f6f2ea"/><rect x="14" y="62" width="92" height="16" rx="8" fill="#f6f2ea"/><ellipse cx="47" cy="96" rx="3.6" ry="4.6" fill="#2a1c17"/><ellipse cx="73" cy="96" rx="3.6" ry="4.6" fill="#2a1c17"/><circle cx="48.2" cy="94.6" r="1.2" fill="#fff"/><circle cx="74.2" cy="94.6" r="1.2" fill="#fff"/><circle cx="37" cy="107" r="6" fill="#ec8f86" opacity=".75"/><circle cx="83" cy="107" r="6" fill="#ec8f86" opacity=".75"/><ellipse cx="60" cy="104" rx="4" ry="3.2" fill="#e8a982"/><path d="M50 114 Q60 122 70 114" stroke="#7a3b2e" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';
  const HILLS = '<svg class="hills" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 60 C60 30 120 50 200 40 C280 30 340 50 400 36 V100 H0Z" fill="#cfe0ec"/><path d="M0 76 C80 56 160 80 240 66 C310 56 360 70 400 62 V100 H0Z" fill="#eef5fa"/><path d="M60 62 L60 48 L72 40 L84 48 L84 62Z" fill="#7a4a2a"/><rect x="66" y="50" width="6" height="6" fill="#ffd56b"/><path d="M300 56 L300 42 L314 32 L328 42 L328 56Z" fill="#6b3e22"/><rect x="306" y="44" width="7" height="7" fill="#ffd56b"/><rect x="316" y="44" width="7" height="7" fill="#ffd56b"/><path d="M140 70 L148 52 L156 70Z M246 66 L254 46 L262 66Z" fill="#2e7d4f"/></svg>';
  const STAR = '<svg class="sstar" viewBox="0 0 48 48"><path d="M24 3 l5.6 12.4 13.4 1.4-10 9 2.9 13.2L24 32.2 12.1 39l2.9-13.2-10-9 13.4-1.4Z" fill="#ffd56b" stroke="#fff3c4" stroke-width="1.5"/></svg>';
  const style = (q, N) => Math.min(4, Math.floor(q * 5 / Math.max(1, N)));
  const html = (i, a, n) => { const T = `<small>ÕIGE VASTUS</small><span class="ansT">${esc(a)}</span>`;
    if (i === 0) return `<div class="adv"><div class="sd"><div class="smd">7</div><div class="smd g">🕯️</div></div><div class="advd"><div class="advin"><div>${T}</div></div><div class="advdoor"><div class="fr">${HOLLY}${HOLLY.replace('class="holly"', 'class="holly r"')}<b>${n}</b><span class="knob"></span></div></div></div><div class="sd"><div class="smd g">18</div><div class="smd">3</div></div></div>`;
    if (i === 1) return `<div class="gstage"><div class="gf"><div class="body"><div class="rv"></div></div><div class="gtag">${T}</div><div class="lid"><div class="rv"></div>${BOW}</div><div class="spk">${Array.from({ length: 10 }, (_, k) => `<i style="--x:${(Math.cos(k / 10 * 6.28) * 12).toFixed(1)}cqw;--y:${(Math.sin(k / 10 * 6.28) * 9 - 4).toFixed(1)}cqw"></i>`).join('')}</div></div></div>`;
    if (i === 2) return `<div class="glw"><div class="glb">${GLOBE}<div class="gsnow">${Array.from({ length: 26 }, (_, k) => `<i style="left:${(k * 37) % 100}%;animation-duration:${3 + (k % 5) * .6}s;animation-delay:-${(k * .37) % 3}s;transform:scale(${.5 + (k % 4) / 5})"></i>`).join('')}</div></div><div class="bnr">${T}</div></div>`;
    if (i === 3) return `<div class="estage"><div class="elf">${HEAD}<span class="hand" style="left:6%"></span><span class="hand" style="right:6%"></span><div class="sign"><span class="nail" style="left:3%"></span><span class="nail" style="right:3%"></span><div>${T}</div></div></div><div class="mound"></div></div>`;
    return `<div class="nsky">${HILLS}${STAR}<div class="ans5"><small>ÕIGE VASTUS</small>${[...a].map((c, k) => `<span class="ltr" style="transition-delay:${(.15 + k / Math.max(1, a.length) * .95).toFixed(2)}s">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</div></div>`; };
  return { ST, style, html };
})();
