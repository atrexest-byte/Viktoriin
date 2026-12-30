/* =====================================================================
   Ajajoone mäng – ühendus: andmebaas, telefonid, pildid, PIN.
   Andmed on samas Firebase'i projektis, mis mälumängul, aga eraldi harus JUUR.
   Kõik väärtused hoitakse JSON-tekstina, sest Firebase kaotab tühjad loendid ja nullid ära.
   ===================================================================== */
'use strict';
const YH = (() => {
  const CFG = {
    apiKey: 'AIzaSyDagLeUEEDqd1dVJayFP2YQVAMzPRYqIFE',
    authDomain: 'jouluohtu-viktoriin.firebaseapp.com',
    databaseURL: 'https://jouluohtu-viktoriin-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'jouluohtu-viktoriin',
    appId: '1:1030366740230:web:54e56fbf67d9996b486887'
  };
  const JUUR = 'games/_ajajoon';
  /* sama PIN, mis mälumängus: kes seal on sisse saanud, saab ka siin */
  const PIN_SALT = 'vaskna-malumang:', PIN_HASH = '6e03060dab04bd6741c5057797296ad0fd85f49153ee8777adad092e330a00ec';
  /* ainult oma arvutis testimiseks: ?emu=9000 kasutab kohalikku testandmebaasi */
  const URLP = new URLSearchParams(location.search), emu = location.hostname === 'localhost' && URLP.get('emu');
  if (emu) CFG.databaseURL = `http://localhost:${+emu}?ns=${URLP.get('ns') || 'proov'}`;

  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const rid = () => Math.random().toString(36).slice(2, 12);
  const parse = s => { try { return typeof s === 'string' ? JSON.parse(s) : null; } catch (e) { return null; } };
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)); }; document.head.appendChild(s); });
  const oota = ms => new Promise(r => { const t = setTimeout(r, ms); addEventListener('online', () => { clearTimeout(t); r(); }, { once: true }); });

  let DB = null, onOn = false;
  const kuulajad = [];
  const valmis = (async () => {
    while (!DB) {
      try {
        if (!window.firebase) await script('teegid/firebase-app-compat.js');
        if (!firebase.database) await script('teegid/firebase-database-compat.js');
        firebase.initializeApp(CFG); DB = firebase.database();
      } catch (e) { await oota(8000); }
    }
    DB.ref('.info/connected').on('value', s => { onOn = !!s.val(); kuulajad.forEach(f => f(onOn)); });
    return DB;
  })();
  const ref = async p => (await valmis).ref(JUUR + '/' + p);

  /* telefon ärkab unest: vana ühendus võib olla surnud, kuigi keegi pole seda veel märganud */
  let peidus = 0;
  const uuesti = () => { if (DB) { DB.goOffline(); DB.goOnline(); } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') peidus = Date.now(); else if (peidus && Date.now() - peidus > 1500) uuesti(); });
  addEventListener('pageshow', e => { if (e.persisted) uuesti(); });

  /* ---------- andmed; viimane seis jääb ka seadmesse, et mäng käiks ilma internetita ---------- */
  const doc = p => ({
    set: d => ref(p).then(r => r.set(JSON.stringify(d))),
    delete: () => ref(p).then(r => r.remove()),
    onSnapshot(cb, err) {
      const anna = (v, vana) => cb({ exists: v != null, data: () => v, metadata: { fromCache: !!vana } }), K = 'ajajoon-db-' + p, meelde = p !== 'live/state';
      const c = meelde && parse(ls.get(K)); if (c) anna(c, 1);
      ref(p).then(r => r.on('value', s => { const v = parse(s.val()); if (meelde) ls.set(K, JSON.stringify(v)); anna(v); }, err));
    }
  });
  const collection = p => ({
    onSnapshot(cb, err) {
      const anna = (o, vana) => cb({ docs: Object.keys(o).map(id => ({ id, data: () => o[id] })), metadata: { fromCache: !!vana } }), K = 'ajajoon-db-' + p;
      const c = parse(ls.get(K)); if (c) anna(c, 1);
      ref(p).then(r => r.on('value', s => { const o = {}; s.forEach(x => { const v = parse(x.val()); if (v) o[x.key] = v; }); ls.set(K, JSON.stringify(o)); anna(o); }, err));
    }
  });

  /* ---------- tuba: kes on kohal ja mida ta vastas; ühenduse kadumisel kustutab server kirje ise ---------- */
  const mina = rid(); let olek = {}, kirjas = false;
  const kirjuta = async () => {
    const r = await ref('room/' + mina), on = Object.keys(olek).length > 0;
    if (!onOn) return;
    if (on) { r.onDisconnect().remove(); r.set(JSON.stringify(olek)).catch(() => {}); kirjas = true; }
    else if (kirjas) { r.onDisconnect().cancel(); r.remove().catch(() => {}); kirjas = false; }
  };
  let teised = [];
  const room = {
    presence(o) { olek = { ...olek, ...o }; for (const k in olek) if (olek[k] == null) delete olek[k]; kirjuta(); },
    peers: () => teised,
    onPeers(cb, err) {
      ref('room').then(r => r.on('value', s => { const a = []; s.forEach(x => { const p = parse(x.val()); if (p) a.push({ id: x.key, kind: 'viewer', sameTab: x.key === mina, presence: p }); }); teised = a; cb(a); }, err));
    },
    emit: (k, d) => ref('cmd').then(r => r.push(JSON.stringify({ n: k, d }))),
    /* käsu kustutab see seade, kes selle täitis */
    on(k, cb) { ref('cmd').then(r => r.on('child_added', s => { const m = parse(s.val()); if (m && m.n === k && cb({ data: m.d })) s.ref.remove().catch(() => {}); })); }
  };
  kuulajad.push(c => { if (c) kirjuta(); });
  const esimest = new Promise(ok => kuulajad.push(c => c && ok(room)));

  /* ---------- pildid ja videod: failid on andmebaasis, seadmes hoitakse koopiat ---------- */
  const BLOB = {}, tuleb = {};
  const loe = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
  const vaiksemaks = async (f, max, png) => {
    const url = await loe(f), im = new Image();
    await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('Seda pilti ei saa avada. Proovi JPG- või PNG-faili.')); im.src = url; });
    const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .82);
  };
  const HOID = 'ajajoon-pildid', aadr = id => new URL('_pilt/' + id, document.baseURI).href;
  async function pilt(id) {
    if (BLOB[id]) return BLOB[id];
    return tuleb[id] = tuleb[id] || (async () => {
      let u = null; const h = window.caches ? await caches.open(HOID).catch(() => null) : null;
      if (h) { const r = await h.match(aadr(id)); if (r) u = await r.text(); }
      if (!u) { u = (await (await ref('media/' + id)).once('value')).val(); if (u && h) h.put(aadr(id), new Response(u)).catch(() => {}); }
      if (!/^data:(image|video)\//.test(u || '')) { delete tuleb[id]; return null; }
      return BLOB[id] = u.startsWith('data:video') ? URL.createObjectURL(await (await fetch(u)).blob()) : u;
    })().catch(() => { delete tuleb[id]; return null; });
  }
  const assets = {
    async upload(f, { max = 1280, png = false } = {}) {
      let u;
      if (/^video\//.test(f.type)) { if (f.size > 6 * 1048576) throw new Error('Video on liiga suur. Piir on 6 MB, umbes 10 sekundit.'); u = await loe(f); }
      else if (f.type === 'image/gif' && f.size < 3 * 1048576) u = await loe(f);
      else u = await vaiksemaks(f, max, png);
      const id = 'p' + rid() + rid(); await (await ref('media/' + id)).set(u);
      BLOB[id] = u; if (u.startsWith('data:video')) BLOB[id] = URL.createObjectURL(f);
      return { id, contentType: u.slice(5, u.indexOf(';')) };
    },
    kustuta: id => ref('media/' + id).then(r => r.remove()).catch(() => {})
  };

  /* ---------- PIN ---------- */
  const luba = () => ls.get('mm-pin') === PIN_HASH;
  async function pin(t) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(PIN_SALT + t.trim()));
    const h = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
    if (h !== PIN_HASH) return false;
    ls.set('mm-pin', h); return true;
  }

  return { db: { doc, collection }, room: esimest, assets, BLOB, pilt, luba, pin, yhendus: f => { kuulajad.push(f); } };
})();
