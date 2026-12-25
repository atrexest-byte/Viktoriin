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
/* vastamise aja valikud: samad redaktoris ja puldis */
const TIMES = [[45, '45 s'], [60, '1 min'], [90, '1,5 min'], [120, '2 min'], [0, 'Ilma ajata']];
const timeLabel = t => (TIMES.find(x => x[0] === t) || [0, t + ' s'])[1];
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
const mainAns = a => String(a || '').split(' → ').map(x => x.replace(/\s*\(.*\)\s*$/, '').trim()).join(' → '); /* järjestuses eemaldatakse sulud iga asja juurest eraldi */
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
  /* mitu vahekaarti kirjutavad sama localStorage'i kirjet: lukk hoiab ära, et üks kirjutus teise üle sõidaks (Firebase'is seda muret pole) */
  const write0 = f => { const t = read(); f(t); try { localStorage.setItem(K, JSON.stringify(t)); } catch (e) { console.warn(e); } bc && bc.postMessage(1); setTimeout(fire); };
  const write = f => navigator.locks ? navigator.locks.request(K, () => write0(f)) : (write0(f), Promise.resolve());
  return {
    offset: () => 0, conn: cb => cb(true), online: () => {}, onDisc: () => {}, offDisc: () => {},
    get: p => Promise.resolve(getAt(read(), p) ?? null),
    set: (p, v) => { chk(v, p); return write(t => setAt(t, p, v)); },
    update: (p, o) => { for (const k in o) chk(o[k], p + '/' + k); return write(t => { for (const k in o) setAt(t, p + '/' + k, o[k]); }); },
    push: (p, v) => { const k = Date.now().toString(36) + rid(4); return write(t => setAt(t, p + '/' + k, v)).then(() => k); },
    remove: p => write(t => setAt(t, p, null)),
    txn: (p, f) => { let ok = false; return write(t => { const r = f(getAt(t, p) ?? null); if (r === undefined) return; chk(r, p); setAt(t, p, r); ok = true; }).then(() => ok); },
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
    /* muudab ainult siis, kui serveris on endiselt oodatud seis (f tagastab undefined = jäta muutmata) */
    txn: (p, f) => db.ref(p).transaction(f).then(r => r.committed),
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
  const v = await DB.get(id.includes('/') ? `${id}/tv` : `${LIB}/media/${id}/${size}`); /* '/'-ga id: mängu enda ajutine pilt */ MEDIA[id] = MEDIA[id] || {}; MEDIA[id][size] = v; return v;
}

/* ---------- hägune pilt: 4 eraldi udust faili (5. aste on terav pilt ise) ----------
   Iga aste on väike pilt, mis on hägustatud ja siis suureks venitatud: selles failis
   pole lihtsalt rohkem detaile, mida kätte saada. Telefon saab alati ainult lubatud astme faili. */
const BLUR_W = [20, 40, 90, 220];
function blurLevels(url) {
  return new Promise((ok, no) => { const im = new Image(); im.onerror = no; im.onload = () => {
    const out = 960, oh = Math.round(out * im.height / im.width);
    ok(BLUR_W.map(w => { const h = Math.max(1, Math.round(w * im.height / im.width)), a = document.createElement('canvas'); a.width = w; a.height = h;
      const x = a.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
      const c = document.createElement('canvas'); c.width = out; c.height = oh; const y = c.getContext('2d'); y.imageSmoothingQuality = 'high';
      y.filter = `blur(${Math.round(out / w * .9)}px)`; y.drawImage(a, -out * .04, -oh * .04, out * 1.08, oh * 1.08);
      return c.toDataURL('image/jpeg', .72); }));
  }; im.src = url; });
}
/* ---------- järjestamise küsimus: 4 sündmust ---------- */
const ORD_N = 4, ORD_INFO = 'Reasta õigesse järjekorda. Iga õigel kohal olev vastus annab 1 punkti.';
const ordA = q => (q.ord || []).map(o => `${o.t || '…'}${o.y ? ' (' + o.y + ')' : ''}`).join(' → ');
const isOrd = q => !!(q && q.ord && q.ord.length);
/* suum: 4 eraldi väljalõiget valitud kohast (5. aste on kogu pilt) */
const ZOOM_F = [.12, .2, .32, .5], ZOOM_V = 2; /* külje pikkus: pildist näha 1,5%, 4%, 10%, 25%; V suureneb, kui astmeid muudetakse: vanad pildid tehakse siis ise uuesti */
function zoomLevels(url, zc) {
  return new Promise((ok, no) => { const im = new Image(); im.onerror = no; im.onload = () => {
    const W = im.width, H = im.height, cx = (zc && zc[0] != null ? zc[0] : .5) * W, cy = (zc && zc[1] != null ? zc[1] : .5) * H, ow = Math.min(1280, W), oh = Math.round(ow * H / W);
    ok(ZOOM_F.map(f => { const cw = W * f, ch = H * f, x0 = Math.max(0, Math.min(W - cw, cx - cw / 2)), y0 = Math.max(0, Math.min(H - ch, cy - ch / 2)), c = document.createElement('canvas'); c.width = ow; c.height = oh;
      const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, x0, y0, cw, ch, 0, 0, ow, oh); return c.toDataURL('image/jpeg', .8); }));
  }; im.src = url; });
}
/* näitab hägusa küsimuse pildi sellel astmel, mis olekus on (teler: tv, telefon: ph) */
function blurSync(root, s, size) {
  root.querySelectorAll('img[data-blur]').forEach(async im => { const id = s.bm; if (!id || im.dataset.cur === id) return; im.dataset.cur = id;
    const u = await getMedia(id, size) || await getMedia(id, 'tv'); if (u && im.dataset.cur === id) { im.src = u; im.classList.toggle('sharp', (s.bl || 1) >= 5); } });
}
/* pilt teleris nii suureks kui võimalik: kõigepealt suurim laius, seda vähendatakse ainult siis, kui tekst muidu ei mahu;
   kui teksti kõrvale jääb ruumi (püstine pilt), läheb küsimuse tekst suuremaks */
function fitPic(root, sig = '') {
  const b = root.querySelector('.qbl'), l = b && b.querySelector('.qbl-l'), im = b && b.querySelector('.blurw img'); if (!l || !b.clientWidth) return;
  if (im.naturalWidth) b.style.setProperty('--ar', (im.naturalWidth / im.naturalHeight).toFixed(4));
  const k = [sig, b.clientWidth, innerHeight, b.style.getPropertyValue('--ar'), l.querySelectorAll('*').length].join('|'); if (b._fit === k) return; b._fit = k;
  const over = () => l.scrollHeight > l.clientHeight + 1 || l.scrollWidth > l.clientWidth + 1 || [...l.querySelectorAll('.mq,.agrid,.trow,.tact,.ordtv span')].some(e => e.scrollWidth > e.clientWidth + 1 || e.classList.contains('agrid') && e.scrollHeight > e.clientHeight + 1);
  const max = +(b.dataset.max || 76), min = +(b.dataset.min || 40), mid = Math.max(min, max - 14), set = (w, t, f) => { b.style.setProperty('--pw', w + 'cqw'); l.classList.toggle('tight', t); b.style.setProperty('--qf', f); };
  let t = false, w = max; set(w, t, 1); while (over() && w > mid) set(w -= 2, t, 1);
  if (over()) { t = true; w = max; set(w, t, 1); while (over() && w > min) set(w -= 2, t, 1); }
  if (!t) for (const f of [2, 1.8, 1.6, 1.4, 1.2, 1]) { set(w, t, f); if (!over()) break; }
}
const blurDots = s => { const l = s.bl || 1; if (s.tn) return `🟩 ${(s.to || []).length}/${s.tn} ruutu lahti`; return (s.bz ? '🔎 ' : '🔍 ') + [1, 2, 3, 4, 5].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('') + ` ${l}/5`; };
/* ---------- ruudud: saatejuht avab puldist ise ----------
   Pult paneb pildi kokku nii, et ainult avatud ruudud on näha, ja saadab selle ühe failina.
   Teravat pilti telefon ei saa enne, kui kõik ruudud on lahti. */
const tileGrid = (w, h) => w >= h ? [5, 4] : [4, 5];
const tileLevel = (n, N) => n >= N ? 5 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4; /* 0–2 lahti: 5 p … kõik lahti: 1 p */
function tileCompose(url, open) {
  return new Promise((ok, no) => { const im = new Image(); im.onerror = no; im.onload = () => {
    const W = Math.min(1280, im.width), H = Math.round(W * im.height / im.width), [C, R] = tileGrid(im.width, im.height), c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d'), set = new Set(open || []), lw = Math.max(2, W / 400);
    x.fillStyle = '#10241b'; x.fillRect(0, 0, W, H);
    for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) { const i = r * C + k, x0 = Math.round(k * W / C), y0 = Math.round(r * H / R), x1 = Math.round((k + 1) * W / C), y1 = Math.round((r + 1) * H / R);
      if (set.has(i)) { x.drawImage(im, x0 * im.width / W, y0 * im.height / H, (x1 - x0) * im.width / W, (y1 - y0) * im.height / H, x0, y0, x1 - x0, y1 - y0); continue; }
      const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, '#1d3b2d'); g.addColorStop(1, '#12271d'); x.fillStyle = g; x.fillRect(x0, y0, x1 - x0, y1 - y0);
      x.strokeStyle = 'rgba(240,196,90,.45)'; x.lineWidth = lw; x.strokeRect(x0 + lw / 2, y0 + lw / 2, x1 - x0 - lw, y1 - y0 - lw);
      x.fillStyle = 'rgba(240,196,90,.35)'; x.font = `${Math.round((x1 - x0) * .22)}px serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✦', (x0 + x1) / 2, (y0 + y1) / 2); }
    ok({ url: c.toDataURL('image/jpeg', .8), C, R });
  }; im.src = url; });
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
/* ikoonid: iga ikoon on oma värvi ja taustaga märk */
const BD = (bg, inner) => `<svg class="bd" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${bg}"/><circle cx="12" cy="6" r="26" fill="#fff" opacity=".09"/>${inner}</svg>`;
const SPK = (x, y, s, c = '#fff', o = 1) => `<path d="M${x} ${y - s}l${s * .3} ${s * .7} ${s * .7} ${s * .3}-${s * .7} ${s * .3}-${s * .3} ${s * .7}-${s * .3}-${s * .7}-${s * .7}-${s * .3} ${s * .7}-${s * .3}z" fill="${c}" opacity="${o}"/>`;
const ICONS = {
  kuusk: BD('#1f7a4d', `<rect x="22" y="38" width="4" height="6" rx="1" fill="#7a4a2a"/><path d="M24 9 14 22h5l-8 10h6l-8 8h30l-8-8h6l-8-10h5z" fill="#43c776"/><path d="M24 9l10 13h-5l8 10h-6l8 8H24z" fill="#000" opacity=".14"/><path d="M24 2.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6L24 10.7l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#ffd34d"/><circle cx="19" cy="28" r="1.9" fill="#ff4d5e"/><circle cx="28" cy="23.5" r="1.7" fill="#ffd34d"/><circle cx="30.5" cy="35" r="1.9" fill="#4dc3ff"/><circle cx="18.5" cy="36" r="1.7" fill="#ffd34d"/><circle cx="25" cy="31" r="1.6" fill="#ff4d5e"/>`),
  taht: BD('#8e2d7a', `${SPK(10, 11, 4)}${SPK(39, 38, 3.5)}<circle cx="38" cy="10" r="1.3" fill="#fff"/><circle cx="9" cy="37" r="1" fill="#fff"/><path d="M24 8l4.9 10 11 1.6-8 7.8 1.9 11L24 33.2l-9.8 5.2 1.9-11-8-7.8 11-1.6z" fill="#ffc83d"/><path d="M24 8v25.2l-9.8 5.2 1.9-11-8-7.8 11-1.6z" fill="#fff" opacity=".28"/>`),
  helves: BD('#3f97dd', `<circle cx="24" cy="24" r="17" fill="#fff" opacity=".12"/><g stroke="#fff" stroke-width="2.8" stroke-linecap="round" fill="none"><path d="M24 7v34M9.3 15.5l29.4 17M9.3 32.5l29.4-17"/><path d="M19.5 10l4.5 4.5 4.5-4.5M19.5 38l4.5-4.5 4.5 4.5M9.6 21.5l6.1-1.6-1.6-6.1M38.4 26.5l-6.1 1.6 1.6 6.1M9.6 26.5l6.1 1.6-1.6 6.1M38.4 21.5l-6.1-1.6 1.6-6.1"/></g><circle cx="24" cy="24" r="3.2" fill="#dff1ff"/>`),
  tuli: BD('#3a1747', `${SPK(9, 10, 2.5, '#ffb02e', .8)}${SPK(39, 14, 2, '#ffb02e', .7)}<path d="M11 41l26-6M11 35l26 6" stroke="#9a6236" stroke-width="4.5" stroke-linecap="round"/><path d="M24 5c2 7 11 11 11 21a11 11 0 0 1-22 0c0-6 4-9 5-14 2 3 2 6 4 7 1-5 0-9 2-14z" fill="#ff5d2b"/><path d="M24 17c1.5 4 7 7 7 12.5a7 7 0 0 1-14 0c0-4 3-6 4-9 1 2 1.5 3 2.5 3.5.5-2.5 0-5 .5-7z" fill="#ffb02e"/><path d="M24 27c1 2 4 3.5 4 6a4 4 0 0 1-8 0c0-2.5 3-3.5 4-6z" fill="#fff3b0"/>`),
  lill: BD('#e45c8b', `<g fill="#fff"><circle cx="24" cy="15" r="7"/><circle cx="32.6" cy="21.2" r="7"/><circle cx="29.3" cy="31.3" r="7"/><circle cx="18.7" cy="31.3" r="7"/><circle cx="15.4" cy="21.2" r="7"/></g><g fill="#ffc2d6"><circle cx="24" cy="17" r="3.5"/><circle cx="30.7" cy="21.8" r="3.5"/><circle cx="28.1" cy="29.7" r="3.5"/><circle cx="19.9" cy="29.7" r="3.5"/><circle cx="17.3" cy="21.8" r="3.5"/></g><circle cx="24" cy="24" r="5.5" fill="#ffcc33"/><circle cx="22.5" cy="22.5" r="1.6" fill="#fff" opacity=".7"/>`),
  kysi: BD('#11867c', `<g fill="none" stroke-linecap="round" stroke-width="5.5"><path d="M17.5 18.5a8 8 0 1 1 12.5 6.6c-2.6 1.8-4.5 3.2-4.5 6.4v1.5" stroke="#0a4f49"/><path d="M16 17a8 8 0 1 1 12.5 6.6c-2.6 1.8-4.5 3.2-4.5 6.4v1.5" stroke="#ffd84d"/></g><circle cx="25.5" cy="40" r="3.2" fill="#0a4f49"/><circle cx="24" cy="38.5" r="3.2" fill="#ffd84d"/>`),
  raamat: BD('#8a5a2b', `<path d="M6 16v23c6-1.6 12-1 18 2.5 6-3.5 12-4.1 18-2.5V16z" fill="#4a2c14"/><path d="M8 14c5.5-1.8 10.5-1 15 2v22c-4.5-3-9.5-3.8-15-2z" fill="#fff8e7"/><path d="M40 14c-5.5-1.8-10.5-1-15 2v22c4.5-3 9.5-3.8 15-2z" fill="#f1e2bf"/><path d="M11 20.5c3.5-.8 6.5-.4 9 .8M11 25c3.5-.8 6.5-.4 9 .8M11 29.5c3.5-.8 6.5-.4 9 .8M28 21.3c2.5-1.2 5.5-1.6 9-.8M28 25.8c2.5-1.2 5.5-1.6 9-.8M28 30.3c2.5-1.2 5.5-1.6 9-.8" stroke="#c9ad7a" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M33 13.6v9l2-1.5 2 1.5v-9.4z" fill="#e63950"/>`),
  pall: BD('#f2762e', `<circle cx="25.5" cy="25.5" r="14.5" fill="#000" opacity=".15"/><circle cx="24" cy="24" r="14.5" fill="#fff"/><path d="M24 19l4.8 3.5-1.9 5.6h-5.8l-1.9-5.6z" fill="#23262b"/><path d="M24 19v-9.5M28.8 22.5l9-2.9M26.9 28.1l5.6 7.6M21.1 28.1l-5.6 7.6M19.2 22.5l-9-2.9" stroke="#23262b" stroke-width="1.6"/><path d="M19.5 10.3 24 9.5l4.5.8-1 2.6h-7zM37.7 19l.8 4.4-.7 4.3-2.4-1.2-.8-5.7zM10.3 19l-.8 4.4.7 4.3 2.4-1.2.8-5.7zM14 35.8l3.8 2.5 4 .9.3-2.7-3.7-4zM34 35.8l-3.8 2.5-4 .9-.3-2.7 3.7-4z" fill="#23262b"/><circle cx="24" cy="24" r="14.5" fill="none" stroke="#23262b" stroke-width="1.4"/>`),
  kingitus: BD('#f5b324', `<rect x="10" y="22" width="28" height="18" rx="2" fill="#d7263d"/><rect x="10" y="22" width="28" height="3" fill="#000" opacity=".16"/><rect x="8" y="16" width="32" height="7" rx="2" fill="#ef3d55"/><rect x="21.5" y="16" width="5" height="24" fill="#fff"/><path d="M24 16.5c-3-6-11-7.5-10.5-2.2.4 3 6.5 3 10.5 2.2zM24 16.5c3-6 11-7.5 10.5-2.2-.4 3-6.5 3-10.5 2.2z" fill="#fff"/><circle cx="24" cy="16" r="2.4" fill="#f3f3f3"/>`),
  myts: BD('#1e3a5f', `${SPK(10, 10, 3)}<circle cx="40" cy="8" r="1.2" fill="#fff"/><circle cx="8" cy="22" r="1" fill="#fff"/><path d="M11 35C14 22 20 12 30 10c5-1 8 2 9 6-3-2-6-1-7 2 1 5 3 11 4 17z" fill="#e0303f"/><path d="M30 10c5-1 8 2 9 6-3-2-6-1-7 2 1 5 3 11 4 17h-5c0-7-1-14-1-25z" fill="#000" opacity=".14"/><rect x="8" y="33" width="31" height="8" rx="4" fill="#fff"/><circle cx="39" cy="17.5" r="4.3" fill="#fff"/>`),
  kell: BD('#b8323a', `<path d="M24 11c-6.5 0-10 5-10 11v7l-3 5h26l-3-5v-7c0-6-3.5-11-10-11z" fill="#ffc83d"/><path d="M24 11c6.5 0 10 5 10 11v7l3 5H24z" fill="#000" opacity=".1"/><path d="M18.5 16c-1.5 2-2 4-2 7v5" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55" fill="none"/><rect x="10" y="33" width="28" height="3" rx="1.5" fill="#e39a12"/><circle cx="24" cy="38.5" r="3" fill="#e39a12"/><path d="M24 10c-4-4.5-9.5-4.5-11.5-2 3 0 5.5 2 6.5 4 2-1 3-1.2 5-2zM24 10c4-4.5 9.5-4.5 11.5-2-3 0-5.5 2-6.5 4-2-1-3-1.2-5-2z" fill="#2fae5d"/><circle cx="22.3" cy="9.8" r="2.1" fill="#ff4d5e"/><circle cx="25.7" cy="9.8" r="2.1" fill="#ff4d5e"/>`),
  piparkook: BD('#9fd3ef', `<g stroke="#c0793a" stroke-linecap="round"><path d="M18.5 22.5 11 26.5M29.5 22.5l7.5 4" stroke-width="6"/><path d="M20.5 30l-4 9M27.5 30l4 9" stroke-width="6.5"/></g><rect x="17" y="17" width="14" height="16" rx="5.5" fill="#c0793a"/><circle cx="24" cy="12" r="6.5" fill="#c0793a"/><circle cx="21.8" cy="11.3" r="1.1" fill="#3a2010"/><circle cx="26.2" cy="11.3" r="1.1" fill="#3a2010"/><path d="M21.3 14.2q2.7 2.2 5.4 0M10.5 24.5l1.5 2.5M37.5 24.5 36 27M15.5 36.5l2.5 1M32.5 36.5l-2.5 1" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="24" cy="21.5" r="1.4" fill="#ff4d6d"/><circle cx="24" cy="26" r="1.4" fill="#3ddc84"/>`),
  kuu: BD('#0b1430', `<circle cx="22" cy="26" r="13.5" fill="#ffe8a3"/><circle cx="29.5" cy="20.5" r="11.5" fill="#0b1430"/><circle cx="15" cy="30" r="1.8" fill="#e8cf82"/><circle cx="20" cy="35" r="1.2" fill="#e8cf82"/>${SPK(37, 9, 3.5, '#ffe8a3')}${SPK(40, 32, 2.5, '#fff')}<circle cx="9" cy="10" r="1.1" fill="#fff"/><circle cx="33" cy="40" r="1" fill="#fff"/>`),
  pokaal: BD('#2b3440', `<path d="M15 10h18v8a9 9 0 0 1-18 0z" fill="#ffc83d"/><path d="M15 13h-3.5c0 5 2 8 5 8.5M33 13h3.5c0 5-2 8-5 8.5" stroke="#ffc83d" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M24 10h9v8a9 9 0 0 1-9 9z" fill="#000" opacity=".12"/><rect x="22" y="26" width="4" height="6" fill="#e39a12"/><rect x="16" y="32" width="16" height="4" rx="1" fill="#ffc83d"/><rect x="14" y="36" width="20" height="5" rx="1.2" fill="#7a5230"/><path d="M24 12.5l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#fff" opacity=".9"/><path d="M18.5 12v5.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".5"/>`),
  rakett: BD('#5a4fcf', `${SPK(10, 12, 3)}${SPK(38, 36, 2.5)}<circle cx="39" cy="11" r="1.2" fill="#fff"/><circle cx="9" cy="33" r="1" fill="#fff"/><path d="M19.5 32h9l-1 5-3.5 5-3.5-5z" fill="#ffb02e"/><path d="M21.5 32h5l-.8 3.5L24 39l-1.7-3.5z" fill="#fff3b0"/><path d="M17 25l-5 7v4l5-3zM31 25l5 7v4l-5-3z" fill="#ff5b5b"/><path d="M24 6c5 4 7 10 7 17v10H17V23c0-7 2-13 7-17z" fill="#f4f6fb"/><path d="M24 6c5 4 7 10 7 17v10h-7z" fill="#000" opacity=".08"/><path d="M24 6c2.2 1.8 3.8 3.8 5 6H19c1.2-2.2 2.8-4.2 5-6z" fill="#ff5b5b"/><circle cx="24" cy="20" r="3.6" fill="#4dc3ff" stroke="#2b3440" stroke-width="1.5"/>`),
  noot: BD('#a3d65c', `<path d="M21 13l17.6-3.5v5L21 18z" fill="#1d2b3a"/><rect x="21" y="13" width="2.6" height="21" fill="#1d2b3a"/><rect x="36" y="9.5" width="2.6" height="21" fill="#1d2b3a"/><ellipse cx="18" cy="34" rx="5.2" ry="3.9" transform="rotate(-20 18 34)" fill="#1d2b3a"/><ellipse cx="33" cy="30.5" rx="5.2" ry="3.9" transform="rotate(-20 33 30.5)" fill="#1d2b3a"/>${SPK(10, 14, 3, '#fff', .9)}<circle cx="40" cy="39" r="1.3" fill="#fff"/>`)
};
const ICN = { kuusk: 'Kuusk', taht: 'Täht', helves: 'Lumehelves', tuli: 'Jaanituli', lill: 'Lill', kysi: 'Küsimärk', raamat: 'Raamat', pall: 'Pall', kingitus: 'Kingitus', myts: 'Päkapiku müts', kell: 'Kelluke', piparkook: 'Piparkook', kuu: 'Kuu', pokaal: 'Karikas', rakett: 'Rakett', noot: 'Noodid' };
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
  /* Helid on välja lülitatud: mängus ei kõla midagi. Tagasi lülitamiseks pane OFF = false. */
  const OFF = true;
  const play = k => { if (OFF || muted || !AC || AC.state !== 'running' || !S[k]) return; try { S[k](AC.currentTime + .04); } catch (e) {} };
  const musicbox = (reps = 1) => { if (OFF || muted || !AC) return 23 * reps; stopMusic(); const N = NOTE;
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
  /* nimeta kirje võib tekkida, kui eemaldatud mängija telefon ühenduse katkestab: seda ei loeta mängijaks */
  players: G => Object.entries((G && G.players) || {}).filter(([, p]) => p && p.name).sort((a, b) => (a[1].t || 0) - (b[1].t || 0)),
  ans: (G, i, id) => { const v = G && G.answers && G.answers[i] && G.answers[i][id]; return v == null || String(v).trim() === '' ? null : String(v); },
  mark: (G, i, id) => { const v = G && G.marks && G.marks[i] && G.marks[i][id]; return v == null ? null : +v; },
  jok: (G, id, i) => !!(G && G.jokers && G.jokers[id] && G.jokers[id][i]),
  jokUsed: (G, id) => Object.values((G && G.jokers && G.jokers[id]) || {}).filter(Boolean).length,
  isBlur: (G, i) => !!(G && G.qs && G.qs[i] && G.qs[i].bl),
  alv: (G, i, id) => { const v = G && G.alv && G.alv[i] && G.alv[i][id]; return v ? +v : 5; }, /* mis astmel vastas */
  blurPts: (G, i, id) => 6 - Game.alv(G, i, id),
  qmax: (G, i) => { const x = (G && G.qs && G.qs[i]) || {}; return x.bl ? 5 : x.ot ? ORD_N : 3; }, /* küsimuse täispunktid */
  pts: (G, i, id) => (Game.mark(G, i, id) || 0) * (Game.jok(G, id, i) ? 2 : 1),
  lastScored: G => { const s = Game.S(G); if (['vote', 'voteres', 'reveal', 'credits', 'end'].includes(s.phase)) return Game.N(G) - 1; return s.phase === 'grading' || s.phase === 'board' ? s.q : s.q - 1; },
  table(G, upto) {
    const m = upto ?? Game.lastScored(G), s = Game.S(G);
    const rows = Game.players(G).map(([id, p]) => { let sc = 0; for (let i = 0; i <= m; i++) sc += Game.pts(G, i, id); return { id, p, name: p.name || '?', s: sc, t: p.t || 0, g: s.phase === 'grading' || s.phase === 'board' ? Game.pts(G, s.q, id) : 0 }; });
    rows.sort((x, y) => y.s - x.s || x.t - y.t);
    let pl = 0, prev = -1; rows.forEach((r, i) => { if (r.s !== prev) { pl = i + 1; prev = r.s; } r.pl = pl; });
    return rows;
  },
  avatar: p => p && p.self ? p.self : (AVU[(p && p.av) || 'rebane'] || AVU.rebane),
  groups(G, q) { // täpselt samad vastused koos
    const g = [], bl = Game.isBlur(G, q); Game.players(G).forEach(([id, p]) => { const a = Game.ans(G, q, id); const k = a == null ? '\u0000' + id : sameKey(a) + (bl ? '\u0001' + Game.alv(G, q, id) : ''); let x = g.find(y => y.k === k); if (!x) { x = { k, a, ids: [] }; g.push(x); } x.ids.push(id); });
    return g;
  },
  stats(G) {
    const ps = Game.players(G), last = Game.N(G) - 1; if (!ps.length || last < 0) return null;
    const best = f => ps.map(([id, p]) => ({ id, name: p.name, p, v: f(id) })).sort((a, b) => b.v - a.v)[0];
    const threes = best(id => { let c = 0; for (let i = 0; i <= last; i++) if ((Game.mark(G, i, id) || 0) >= Game.qmax(G, i)) c++; return c; });
    const streak = best(id => { let b = 0, c = 0; for (let i = 0; i <= last; i++) { if ((Game.mark(G, i, id) || 0) > 0) { c++; b = Math.max(b, c); } else c = 0; } return b; });
    const rankAt = q => { const r = ps.map(([id]) => { let c = 0; for (let i = 0; i <= q; i++) c += Game.pts(G, i, id); return { id, c }; }).sort((a, b) => b.c - a.c); const m = {}; r.forEach((x, i) => m[x.id] = i + 1); return m; };
    const r1 = rankAt(Math.floor(last / 2)), r2 = rankAt(last), climb = best(id => r1[id] - r2[id]);
    const jb = best(id => { let s = 0; const jj = (G.jokers && G.jokers[id]) || {}; Object.keys(jj).forEach(i => { if (jj[i]) s += (Game.mark(G, +i, id) || 0); }); return s; });
    const qs = []; for (let i = 0; i <= last; i++) { const v = ps.map(([id]) => Game.mark(G, i, id) || 0); qs.push({ i, avg: v.reduce((a, b) => a + b, 0) / v.length }); } const rel = x => x.avg / Game.qmax(G, x.i); qs.sort((a, b) => rel(a) - rel(b));
    let total = 0, answers = 0, maxp = 0; ps.forEach(([id]) => { for (let i = 0; i <= last; i++) { total += Game.pts(G, i, id); maxp += Game.qmax(G, i) * (Game.jok(G, id, i) ? 2 : 1); if (Game.ans(G, i, id) != null) answers++; } });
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

/* ---------- vastuse avamine: rahulik kaart ja väike jõulukaunistus (5 vaheldumisi, ilma helita) ---------- */
const REVEAL = (() => {
  const ST = [['Kuuseoks', '', 1300], ['Lumehelbed', '', 1300], ['Täht', '', 1300], ['Küünal', '', 1300], ['Tuled', '', 1300]];
  const FLAKE = (x, y, r, o) => `<g transform="translate(${x} ${y}) scale(${r})" opacity="${o}" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M0-9V9M-7.8-4.5 7.8 4.5M-7.8 4.5 7.8-4.5"/><path d="M-2.5-6.5 0-4 2.5-6.5M-2.5 6.5 0 4 2.5 6.5"/></g>`;
  const DEC = [
    '<svg viewBox="0 0 120 70"><path d="M6 16C34 6 80 8 114 12" stroke="#2e6b47" stroke-width="3" fill="none" stroke-linecap="round"/><g stroke="#3f8a5c" stroke-width="2" stroke-linecap="round">' + [14, 26, 38, 50, 70, 82, 94, 106].map((x, i) => `<path d="M${x} ${13 - (i % 2)}l-5 ${i % 2 ? -6 : 6}M${x} ${13 - (i % 2)}l5 ${i % 2 ? -6 : 6}"/>`).join('') + '</g><path d="M60 11v14" stroke="#c9a54a" stroke-width="1.4"/><rect x="56" y="24" width="8" height="5" rx="1" fill="#c9a54a"/><g class="sw"><circle cx="60" cy="43" r="14" fill="#b8323a"/><circle cx="55" cy="38" r="4" fill="#fff" opacity=".35"/></g></svg>',
    '<svg viewBox="0 0 120 70">' + FLAKE(24, 26, 1.3, .8) + FLAKE(60, 18, 1.7, 1) + FLAKE(96, 30, 1.1, .7) + FLAKE(42, 52, .8, .5) + FLAKE(80, 54, .9, .55) + '</svg>',
    '<svg viewBox="0 0 120 70"><circle cx="60" cy="33" r="24" fill="#f0c45a" class="tw"/><path d="M60 13l6.2 13.3 14.6 1.7-10.8 9.9 2.9 14.4L60 45.1l-12.9 7.2 2.9-14.4-10.8-9.9 14.6-1.7z" fill="#f0c45a"/><path d="M60 13v32.1l-12.9 7.2 2.9-14.4-10.8-9.9 14.6-1.7z" fill="#fff" opacity=".22"/></svg>',
    '<svg viewBox="0 0 120 70"><ellipse cx="60" cy="20" rx="10" ry="14" fill="#f0c45a" class="tw"/><path class="fl" d="M60 10c3 5 5 8 5 11a5 5 0 0 1-10 0c0-3 2-6 5-11z" fill="#f6b03c"/><path d="M60 16c1.4 2.4 2.4 4 2.4 5.4a2.4 2.4 0 0 1-4.8 0c0-1.4 1-3 2.4-5.4z" fill="#fff3c4"/><rect x="53" y="30" width="14" height="34" rx="2" fill="#f3e6c8"/><path d="M53 36c4 2 10 2 14 0" stroke="#d9c79f" stroke-width="1.5" fill="none"/><path d="M60 26v4" stroke="#3a2a1a" stroke-width="1.5"/><path d="M38 66c8-5 36-5 44 0" stroke="#2e6b47" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="46" cy="63" r="2.4" fill="#b8323a"/><circle cx="74" cy="63" r="2.4" fill="#b8323a"/></svg>',
    '<svg viewBox="0 0 120 70"><path d="M4 14C24 34 40 34 60 22S96 10 116 30" stroke="#2b3a33" stroke-width="2" fill="none"/>' + [[16, 25, '#e8574e'], [36, 31, '#f0c45a'], [60, 22, '#5bd6a0'], [84, 17, '#7cb7ff'], [104, 24, '#f0c45a']].map(([x, y, c], i) => `<g class="bl" style="animation-delay:${(i * .35).toFixed(2)}s"><circle cx="${x}" cy="${y + 9}" r="9" fill="${c}" opacity=".22"/><rect x="${x - 2.5}" y="${y}" width="5" height="4" rx="1" fill="#556"/><ellipse cx="${x}" cy="${y + 9}" rx="4.5" ry="6" fill="${c}"/></g>`).join('') + '</svg>'
  ];
  const style = (q, N) => Math.min(4, Math.floor(q * 5 / Math.max(1, N)));
  const html = (i, a, n, e) => `<div class="rv2 v${i}"><div class="rv2d">${DEC[i]}</div><div class="rv2c"><small>ÕIGE VASTUS</small><span class="ansT">${esc(a)}</span>${e ? `<p class="rvx">${esc(e)}</p>` : ''}</div></div>`;
  return { ST, style, html };
})();
