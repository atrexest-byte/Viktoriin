/* Veebilehe redaktor. Salvestab otse GitHubi: üks „Avalda“ = üks commit main harusse, GitHub Pages uuendab lehe ise. */
'use strict';
const REPO = 'atrexest-byte/Viktoriin', KAUST = 'veebileht/', HARU = 'main', VOTI = 'veeb-redaktor-voti';
const PIKK = 2560;               // 2K / 1440p: pildi pikem külg
const KLIPP_MB = 40;
const $ = s => document.querySelector(s);
const el = (t, o = {}, ...sisu) => { const e = document.createElement(t); for (const k in o) k in e ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...sisu.filter(x => x != null)); return e; };
let A = structuredClone(window.ANDMED), algne = JSON.stringify(A), muudetud = false;
const uued = new Map();          // failitee (veebileht/ sees) -> Blob, ootab avaldamist
const saadetud = new Map();      // äsja avaldatud pildid, mis ei pruugi veel veebis kohal olla
const eelvaated = new Map();     // pildi id -> objekti-URL
let voti = null; try { voti = localStorage.getItem(VOTI); } catch {}

const teade = (t, viga) => { $('#teade').textContent = t; $('#teade').classList.toggle('viga', !!viga); };
function muutus() { muudetud = true; kontroll(); $('#avalda').disabled = !voti; teade(voti ? 'Avaldamata muudatused.' : 'Avaldamata muudatused. Avaldamiseks ühenda GitHubiga.'); }
addEventListener('beforeunload', e => { if (muudetud) e.preventDefault(); });
const suvaline = () => [...crypto.getRandomValues(new Uint8Array(4))].map(x => (x % 36).toString(36)).join('');
const lihtne = (s, n = 48) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').slice(0, n).replace(/^-+|-+$/g, '');
const nimeId = s => (lihtne(s, 30) || 'pilt') + '-' + suvaline();
const oliOlemas = (liik, id) => (JSON.parse(algne)[liik] || []).some(x => x.id === id);

/* ---------- väljad ---------- */
function vali(silt, vaartus, muuda, o = {}) {
  const i = el(o.pikk ? 'textarea' : 'input', { value: vaartus || '', ...(o.tyyp && { type: o.tyyp }), ...(o.vihje && { placeholder: o.vihje }) });
  i.addEventListener('input', () => { muuda(i.value.trim()); muutus(); });
  return el('label', { className: o.lai ? 'lai' : '' }, silt, i, o.selgitus ? el('span', { className: 'vaike' }, o.selgitus) : null);
}
const kaks = (silt, obj, voti, o) => { if (typeof obj[voti] !== 'object' || !obj[voti]) obj[voti] = { et: obj[voti] || '', en: '' }; return [vali(silt + ' eesti keeles', obj[voti].et, v => obj[voti].et = v, o), vali(silt + ' inglise keeles', obj[voti].en, v => obj[voti].en = v, o)]; };
function valik(silt, vaartus, valikud, muuda) { const s = el('select', {}, ...valikud.map(([v, t]) => el('option', { value: v }, t))); s.value = vaartus; s.onchange = () => { muuda(s.value); muutus(); }; return el('label', {}, silt, s); }

/* ---------- foto töötlemine ---------- */
/* EXIF-ist loetakse ainult tootja (drooni äratundmiseks) ja aasta. Faili sisse metaandmeid ei jäeta. */
async function exif(fail) {
  const r = {};
  try {
    const d = new DataView(await fail.slice(0, 262144).arrayBuffer()); if (d.getUint16(0) !== 0xFFD8) return r;
    for (let p = 2; p < d.byteLength - 10;) {
      const m = d.getUint16(p), pikkus = d.getUint16(p + 2);
      if (m === 0xFFE1 && d.getUint32(p + 4) === 0x45786966) {
        const t = p + 10, le = d.getUint16(t) === 0x4949, u2 = o => d.getUint16(o, le), u4 = o => d.getUint32(o, le);
        const tekst = o => { const n = u4(o + 4), a = n > 4 ? t + u4(o + 8) : o + 8; let s = ''; for (let i = 0; i < n - 1; i++) s += String.fromCharCode(d.getUint8(a + i)); return s; };
        const loe = a => { for (let i = 0, n = u2(a); i < n; i++) { const o = a + 2 + i * 12, g = u2(o); if (g === 0x010F) r.tootja = tekst(o); if (g === 0x9003) r.aasta = tekst(o).slice(0, 4); if (g === 0x8769) loe(t + u4(o + 8)); } };
        loe(t + u4(t + 4)); break;
      }
      if ((m & 0xFF00) !== 0xFF00) break; p += 2 + pikkus;
    }
  } catch {}
  return r;
}
function kahanda(allikas, w, h) {
  let sw = allikas.width, sh = allikas.height, c = allikas;
  do { const nw = Math.max(w, Math.round(sw / 2)), nh = Math.max(h, Math.round(sh / 2)), k = el('canvas', { width: nw, height: nh }), g = k.getContext('2d', { willReadFrequently: nw === w }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, nw, nh); c = k; sw = nw; sh = nh; } while (sw > w);
  return c;
}
const blobiks = (c, liik, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('Pilti ei saanud salvestada.')), liik, q));
function toonid(c) {
  const d = kahanda(c, 48, 48).getContext('2d').getImageData(0, 0, 48, 48).data; let x = 0, y = 0, kaal = 0;
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255], M = Math.max(r, g, b), m = Math.min(r, g, b), v = M - m, l = (M + m) / 2;
    const s = v ? v / (1 - Math.abs(2 * l - 1)) : 0, H = v ? (M === r ? ((g - b) / v + 6) % 6 : M === g ? (b - r) / v + 2 : (r - g) / v + 4) / 6 : 0, k = s * (1 - Math.abs(2 * l - 1)) + 1e-4;
    x += k * Math.cos(H * 2 * Math.PI); y += k * Math.sin(H * 2 * Math.PI); kaal += k;
  }
  const H = ((Math.atan2(y, x) / (2 * Math.PI)) + 1) % 1, S = Math.min(1, kaal / 2304 * 2.2);
  const hex = (l, s) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + H * 12) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
  return { toon: hex(.062, .16 + .3 * S), valgus: hex(.76, .25 + .45 * S) };
}
/* Vesimärk: väike, all paremas nurgas. Heledal taustal tume, tumedal hele. */
let allkirjaPilt = null;
async function vesimark(c) {
  await document.fonts.load('600 40px "Ysabeau Office"');
  const g = c.getContext('2d'), s = Math.max(9, Math.round(Math.max(c.width, c.height) * .0115)), aar = Math.round(s * 1.5), tekst = '© ' + A.nimi;
  g.font = `600 ${s}px "Ysabeau Office",sans-serif`;
  const h = allkirjaPilt ? s * 2.6 : s, w = allkirjaPilt ? h * allkirjaPilt.width / allkirjaPilt.height : g.measureText(tekst).width, x = c.width - aar - w, y = c.height - aar - h;
  const d = g.getImageData(Math.max(0, x), Math.max(0, y), Math.max(1, w), Math.max(1, h)).data; let l = 0; for (let i = 0; i < d.length; i += 4) l += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; l /= d.length / 4;
  const varv = l > 135 ? '#000' : '#fff'; g.save(); g.globalAlpha = l > 135 ? .26 : .3;
  if (allkirjaPilt) { const k = el('canvas', { width: Math.ceil(w), height: Math.ceil(h) }), q = k.getContext('2d'); q.drawImage(allkirjaPilt, 0, 0, w, h); q.globalCompositeOperation = 'source-in'; q.fillStyle = varv; q.fillRect(0, 0, w, h); g.drawImage(k, x, y); }
  else { g.fillStyle = varv; g.textBaseline = 'bottom'; g.fillText(tekst, x, c.height - aar); }
  g.restore();
}
async function tootle(fail) {
  let b; try { b = await createImageBitmap(fail, { imageOrientation: 'from-image' }); } catch { throw new Error(`Faili „${fail.name}“ ei saa brauser lugeda. Salvesta see JPG-na ja proovi uuesti.`); }
  const x = await exif(fail), nimi = fail.name.replace(/\.[^.]+$/, ''), kaameranimi = /^(dji|dsc|img|p\d|_|\d|gopr|pano)/i.test(nimi), id = nimeId(kaameranimi ? 'pilt' : nimi);
  const k = Math.min(1, PIKK / Math.max(b.width, b.height)), W = Math.round(b.width * k), H = Math.round(b.height * k);
  const laiused = [640, 1280].filter(w => w < W * .95).concat(W); let laad = 'webp', toon;
  const suur = kahanda(b, W, H); b.close?.(); toon = toonid(suur);
  const tv = kahanda(suur, 20, Math.max(1, Math.round(20 * H / W)));
  for (const w of laiused) {
    const c = kahanda(suur, w, Math.round(H * w / W)); await vesimark(c);
    let f = await blobiks(c, 'image/' + laad, .82); if (laad === 'webp' && f.type !== 'image/webp') { laad = 'jpg'; f = await blobiks(c, 'image/jpeg', .85); }
    uued.set(`pildid/${id}-${w}.${laad}`, f); if (w === laiused[0]) eelvaated.set(id, URL.createObjectURL(f));
  }
  return { id, nimi: { et: kaameranimi ? '' : nimi.replace(/[-_]+/g, ' '), en: '' }, vaade: /dji|autel|parrot|skydio/i.test(x.tootja || '') || /^dji/i.test(nimi) ? 'ylalt' : 'maalt', w: W, h: H, laiused, ...toon, udu: tv.toDataURL('image/jpeg', .5), ...(laad !== 'webp' && { laad }), ...(/^(19|20)\d\d$/.test(x.aasta || '') && { aasta: x.aasta }) };
}
async function lisaFailid(failid) {
  const l = [...failid]; let n = 0, vead = [];
  for (const f of l) { teade(`Töötlen pilti ${++n}/${l.length}…`); try { const p = await tootle(f); const i = A.pildid.findIndex(q => q.vaade === p.vaade && q.kuju !== 'avapilt'); A.pildid.splice(i < 0 ? A.pildid.length : i, 0, p); joonistaPildid(); } catch (e) { vead.push(e.message); } }
  if (n > vead.length) muutus(); if (vead.length) teade(vead.join(' '), true);
}
const kuk = $('#kukuta'); $('#failid').onchange = e => { lisaFailid(e.target.files); e.target.value = ''; };
addEventListener('dragover', e => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); kuk.classList.add('ule'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) kuk.classList.remove('ule'); });
addEventListener('drop', e => { if (e.dataTransfer?.files.length) { e.preventDefault(); kuk.classList.remove('ule'); lisaFailid(e.dataTransfer.files); } });

/* ---------- pildikaardid ---------- */
const pisi = p => eelvaated.get(p.id) || `../pildid/${p.id}-${p.laiused[0]}.${p.laad || 'webp'}`;
const KUJU = { '': 'Tavaline', suur: 'Täislaiuses', solo: 'Omaette', avapilt: 'Avapilt', lopp: '„Minust“ kõrval' };
const onNaidiseid = () => [...A.pildid, ...A.filmid, ...(A.lood || []), A.avaklipp].some(x => x?.naidis);
let lohistan = null;
function joonistaPildid() {
  $('#naidiseteade').hidden = !onNaidiseid(); $('#naidised').hidden = !(onNaidiseid() && A.pildid.some(p => !p.naidis));
  for (const v of ['ylalt', 'maalt']) {
    const l = A.pildid.filter(p => p.vaade === v);
    $('#k-' + v).replaceChildren(...l.map((p, i) => {
      const nihe = d => { const q = l[i + d]; if (!q) return; const a = A.pildid.indexOf(p), b = A.pildid.indexOf(q); [A.pildid[a], A.pildid[b]] = [q, p]; muutus(); joonistaPildid(); $(`[data-id="${p.id}"] div button:nth-child(${d < 0 ? 1 : 3})`)?.focus(); };
      const ava = el('button', { type: 'button', onclick: () => detail(p) }, el('img', { src: pisi(p), alt: '', loading: 'lazy' })); ava.setAttribute('aria-label', 'Muuda: ' + (p.nimi.et || 'nimetu pilt'));
      const k = el('li', { className: 'kaart', draggable: true }, ava, el('p', {}, p.nimi.et || 'Nimi puudub', el('br'), el('small', {}, [p.naidis && 'näidis', p.lemmik && 'lemmik', p.jaga && 'jagamispilt', p.kuju && KUJU[p.kuju], p.aasta].filter(Boolean).join(', '))),
        el('div', {}, el('button', { type: 'button', onclick: () => nihe(-1), ariaLabel: 'Ettepoole' }, '←'), el('button', { type: 'button', onclick: () => detail(p) }, 'Muuda'), el('button', { type: 'button', onclick: () => nihe(1), ariaLabel: 'Tahapoole' }, '→')));
      k.dataset.id = p.id;
      k.ondragstart = e => { lohistan = p; k.classList.add('lohises'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', p.id); };
      k.ondragend = () => { lohistan = null; k.classList.remove('lohises'); };
      k.ondragover = e => { if (lohistan && lohistan !== p) { e.preventDefault(); k.classList.add('sihtmark'); } };
      k.ondragleave = () => k.classList.remove('sihtmark');
      k.ondrop = e => { if (!lohistan || lohistan === p) return; e.preventDefault(); const q = lohistan, a = A.pildid.indexOf(q), taha = a < A.pildid.indexOf(p); A.pildid.splice(a, 1); q.vaade = p.vaade; A.pildid.splice(A.pildid.indexOf(p) + (taha ? 1 : 0), 0, q); muutus(); joonistaPildid(); };
      return k;
    }));
  }
}
function detail(p) {
  $('#d-pilt').src = pisi(p);
  $('#d-valjad').replaceChildren(...kaks('Nimi', p, 'nimi'), ...kaks('Koht', p, 'koht', { vihje: '' }), vali('Aasta', p.aasta, v => p.aasta = v), valik('Vaade', p.vaade, [['ylalt', 'Ülalt'], ['maalt', 'Maalt']], v => p.vaade = v),
    valik('Suurus lehel', p.kuju || '', Object.entries(KUJU), v => { if (v === 'avapilt' || v === 'lopp') A.pildid.forEach(q => { if (q.kuju === v) delete q.kuju; }); if (v) p.kuju = v; else delete p.kuju; }), valik('Lemmikute reas avalehel', p.lemmik ? '1' : '', [['', 'Ei'], ['1', 'Jah']], v => { if (v) p.lemmik = true; else delete p.lemmik; if (A.pildid.filter(q => q.lemmik).length > 8) teade('Lemmikute ritta mahub 8 pilti, ülejäänud jäävad sealt välja.', true); }), valik('Pilt, mis ilmub lehe linki jagades', p.jaga ? '1' : '', [['', 'Ei'], ['1', 'Jah']], v => { A.pildid.forEach(q => delete q.jaga); if (v) p.jaga = true; }), ...kaks('Kuidas selle tegin', p, 'jutt', { pikk: true }));
  $('#d-kustuta').onclick = () => { if (!confirm('Kas kustutan selle pildi lehelt?')) return; eemalda(p); muutus(); $('#detail').close(); };
  $('#detail').showModal();
}
$('#detail').addEventListener('close', joonistaPildid);
const eemalda = p => { A.pildid.splice(A.pildid.indexOf(p), 1); for (const l of A.lood || []) l.pildid = (l.pildid || []).filter(i => i !== p.id); };
$('#naidised').onclick = () => { if (!confirm('Kas eemaldan kõik näidispildid, näidisklipid ja näidisloo? Sinu enda pildid ja lood jäävad alles.')) return; A.pildid.filter(p => p.naidis).forEach(eemalda); A.lood = (A.lood || []).filter(l => !l.naidis); A.filmid = A.filmid.filter(f => !f.naidis); if (A.avaklipp?.naidis) A.avaklipp = null; muutus(); joonista(); };

/* ---------- videoklipid ---------- */
async function klipp(fail) {
  if (fail.size > KLIPP_MB * 1048576) throw new Error(`Klipp on ${Math.round(fail.size / 1048576)} MB, lubatud on kuni ${KLIPP_MB} MB. Lõika see lühemaks või pane YouTube’i.`);
  const sisu = new TextDecoder('latin1').decode(await fail.arrayBuffer());
  if (/hvc1|hev1/.test(sisu)) throw new Error('See klipp on H.265 vormingus ja paljud brauserid seda ei mängi. Salvesta see videoprogrammis MP4 (H.264) failina.');
  const v = el('video', { muted: true, playsInline: true, preload: 'auto', src: URL.createObjectURL(fail) });
  await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('Seda videot brauser ei mängi. Salvesta see MP4 (H.264) failina.')); });
  const w = Math.min(1280, v.videoWidth), c = el('canvas', { width: w, height: Math.round(v.videoHeight * w / v.videoWidth) }); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
  const id = nimeId(fail.name.replace(/\.[^.]+$/, '')), p = await blobiks(c, 'image/jpeg', .8), r = { klipp: `${id}.${/webm/.test(fail.type) ? 'webm' : 'mp4'}`, poster: id + '.jpg' };
  uued.set('filmid/' + r.klipp, fail); uued.set('filmid/' + r.poster, p); URL.revokeObjectURL(v.src); return { ...r, mb: fail.size / 1048576 };
}
function klipivali(silt, olemas, sea) {
  const s = el('span', {}, olemas ? 'Klipp on olemas.' : 'Klippi pole.'), i = el('input', { type: 'file', accept: 'video/mp4,video/webm' });
  i.onchange = async () => { const f = i.files[0]; if (!f) return; teade('Kontrollin klippi…'); try { const r = await klipp(f); sea(r); muutus(); if (r.mb > 12) teade(`Klipp on ${Math.round(r.mb)} MB. See töötab, aga telefonis avaneb leht aeglasemalt. Hea suurus on alla 12 MB.`); s.textContent = f.name; } catch (e) { teade(e.message, true); i.value = ''; } };
  const x = el('button', { type: 'button', className: 'b', onclick: () => { sea(null); s.textContent = 'Klippi pole.'; i.value = ''; muutus(); } }, 'Eemalda');
  return el('div', { className: 'lai' }, el('label', {}, silt, el('span', { className: 'fail' }, i, s)), x);
}
function joonistaFilmid() {
  $('#filmid').replaceChildren(...A.filmid.map((f, i) => {
    const nihe = d => { const j = i + d; if (j < 0 || j >= A.filmid.length) return; [A.filmid[i], A.filmid[j]] = [A.filmid[j], A.filmid[i]]; muutus(); joonistaFilmid(); };
    return el('li', {}, el('div', { className: 'valjad' }, ...kaks('Nimi', f, 'nimi'), vali('YouTube’i link', f.youtube, v => f.youtube = v, { lai: true, tyyp: 'url', vihje: 'https://youtu.be/…' }), klipivali('Lühike klipp taustaks (MP4)', f.klipp, r => { f.klipp = r?.klipp || ''; f.poster = r?.poster || ''; delete f.naidis; })),
      el('button', { className: 'b', onclick: () => nihe(-1) }, 'Ülespoole'), el('button', { className: 'b', onclick: () => nihe(1) }, 'Allapoole'), el('button', { className: 'b oht', onclick: () => { if (confirm('Kas eemaldan selle filmi?')) { A.filmid.splice(i, 1); muutus(); joonistaFilmid(); } } }, 'Eemalda'));
  }));
}
$('#uusfilm').onclick = () => { A.filmid.push({ nimi: { et: '', en: '' }, youtube: '', klipp: '', poster: '' }); muutus(); joonistaFilmid(); $('#filmid li:last-child input').focus(); };

/* ---------- lood ---------- */
let lahtiLugu = null;
function joonistaLood() {
  A.lood ||= [];
  $('#loolist').replaceChildren(...A.lood.map(l => {
    l.pildid ||= []; const pildid = A.pildid.filter(p => p.kuju !== 'avapilt'), nupud = el('ul', { className: 'valipildid' });
    const joonista = () => nupud.replaceChildren(...pildid.map(p => { const n = l.pildid.indexOf(p.id), b = el('button', { type: 'button', onclick: () => { n < 0 ? l.pildid.push(p.id) : l.pildid.splice(n, 1); delete l.naidis; muutus(); joonista(); [...nupud.querySelectorAll('button')][pildid.indexOf(p)]?.focus(); } }, el('img', { src: pisi(p), alt: p.nimi.et || 'Nimetu pilt', loading: 'lazy' }), n < 0 ? null : el('b', {}, String(n + 1))); b.setAttribute('aria-pressed', n >= 0); return el('li', {}, b); })); joonista();
    const kokku = el('summary', {}), silt = () => kokku.replaceChildren(l.pealkiri?.et || l.pealkiri?.en || 'Pealkiri puudub', el('small', {}, [l.naidis && 'näidis', l.mustand && 'mustand', l.kuup].filter(Boolean).join(', ')));
    const d = el('details', { open: lahtiLugu === l }, kokku, el('div', { className: 'valjad' }, ...kaks('Pealkiri', l, 'pealkiri'), vali('Kuupäev', l.kuup, v => l.kuup = v, { tyyp: 'date' }), valik('Olek', l.mustand ? '1' : '', [['', 'Avalik'], ['1', 'Mustand']], v => { if (v) l.mustand = true; else delete l.mustand; }), ...kaks('Lugu', l, 'sisu', { pikk: true, selgitus: 'Lõikude vahele jäta tühi rida.' }),
      el('div', { className: 'lai' }, el('p', { className: 'vaike' }, 'Pildid: esimene tuleb suurelt pealkirja alla, teised lõikude vahele valimise järjekorras.'), nupud)),
      el('button', { type: 'button', className: 'b oht', onclick: () => { if (confirm('Kas kustutan selle loo?')) { A.lood.splice(A.lood.indexOf(l), 1); muutus(); joonistaLood(); } } }, 'Kustuta lugu'));
    d.ontoggle = () => { if (d.open) lahtiLugu = l; }; d.addEventListener('input', () => { delete l.naidis; silt(); }); d.addEventListener('change', silt); silt();
    return el('li', {}, d);
  }));
}
$('#uuslugu').onclick = () => { const l = { id: 'lugu-' + suvaline(), kuup: new Date().toISOString().slice(0, 10), pealkiri: { et: '', en: '' }, sisu: { et: '', en: '' }, pildid: [] }; A.lood.unshift(l); lahtiLugu = l; muutus(); joonistaLood(); $('#loolist input').focus(); };

/* ---------- leitavus: mis on tehtud ja mis veel aitaks ---------- */
function kontroll() {
  const omad = A.pildid.filter(p => !p.naidis && p.kuju !== 'avapilt'), ilma = f => omad.filter(p => !f(p)).length, mitu = (n, ks, m) => n === 1 ? `Ühel pildil puudub ${ks}.` : `${n} pildil puudub ${m || ks}.`, r = [];
  const lisa = (korras, hea, halb, link) => r.push(el('li', { className: korras ? 'korras' : '' }, korras ? hea : link ? el('a', { href: link }, halb) : halb));
  lisa(!onNaidiseid(), 'Leht on Google’ile avatud.', 'Leht on Google’i eest peidus, kuni näidised on eemaldatud.', '#pildid');
  if (omad.length) { let n; lisa(!(n = ilma(p => p.nimi?.et)), 'Kõigil piltidel on nimi.', mitu(n, 'nimi'), '#pildid'); lisa(!(n = ilma(p => p.koht?.et)), 'Kõigil piltidel on koht.', mitu(n, 'koht'), '#pildid'); lisa(!(n = ilma(p => p.jutt?.et)), 'Kõigil piltidel on lugu.', mitu(n, 'selgitus, kuidas see sündis', 'selgitus, kuidas need sündisid'), '#pildid'); lisa(!(n = ilma(p => p.nimi?.en)), 'Kõigil piltidel on ingliskeelne nimi.', mitu(n, 'ingliskeelne nimi'), '#pildid'); }
  lisa((A.lood || []).some(l => !l.naidis && !l.mustand && l.pealkiri?.et && l.sisu?.et), 'Lehel on vähemalt üks lugu.', 'Lisa esimene lugu.', '#lood');
  lisa(A.pildid.some(p => p.jaga && !p.naidis), 'Lehe jagamispilt on valitud.', 'Vali pilt, mis ilmub, kui keegi jagab lehe linki. Ava pilt ja vali „Pilt, mis ilmub lehe linki jagades“.', '#pildid');
  lisa((A.sotsiaal || []).every(s => /^https:\/\//.test(s.link)), 'Sotsiaalmeedia lingid on olemas. Pane sinna vastu ka selle lehe aadress.', 'Lisa sotsiaalmeedia lingid.', '#lingid');
  lisa(!!A.otsing?.google, 'Google Search Console’i kood on lisatud.', 'Lisa Google Search Console’i kood, siis saad lehe ise Google’ile esitada.');
  $('#kontroll').replaceChildren(...r);
}

/* ---------- allkiri: tindist tehakse läbipaistev mask, et see sobiks igale taustale ---------- */
async function allkiri(fail) {
  const b = await createImageBitmap(fail), k = Math.min(1, 1000 / b.width), c = kahanda(b, Math.round(b.width * k), Math.round(b.height * k)), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data;
  let labi = false; for (let i = 3; i < a.length; i += 4) if (a[i] < 20) { labi = true; break; }
  const l = i => a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11, heleTaust = l(0) + l(a.length - 4) > 255; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let i = 0; i < a.length; i += 4) { let v = labi ? a[i + 3] : heleTaust ? 255 - l(i) : l(i); if (!labi) v = Math.max(0, Math.min(255, (v - 45) * 1.7)); a[i] = a[i + 1] = a[i + 2] = 255; a[i + 3] = v; if (v > 40) { const x = i / 4 % c.width, y = Math.floor(i / 4 / c.width); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  if (x1 <= x0) throw new Error('Allkirja ei leidnud. Proovi pilti, kus tume allkiri on heledal taustal.');
  g.putImageData(d, 0, 0); const r = el('canvas', { width: x1 - x0 + 1, height: y1 - y0 + 1 }); r.getContext('2d').drawImage(c, -x0, -y0);
  const nimi = `allkiri-${suvaline()}.png`, f = await blobiks(r, 'image/png'); uued.set('pildid/' + nimi, f); A.allkiri = nimi; allkirjaPilt = r; eelvaated.set('allkiri', URL.createObjectURL(f));
}
function allkirjavali() {
  const eel = el('div', { className: 'allkiri-eel', hidden: !A.allkiri }), naita = () => { const u = `url(${eelvaated.get('allkiri') || '../pildid/' + A.allkiri})`; eel.hidden = !A.allkiri; eel.style.mask = eel.style.webkitMask = u + ' left center/contain no-repeat'; };
  const i = el('input', { type: 'file', accept: 'image/*' }); i.onchange = async () => { if (!i.files[0]) return; try { await allkiri(i.files[0]); naita(); muutus(); } catch (e) { teade(e.message || 'Seda faili ei saanud lugeda.', true); } }; naita();
  return el('label', { className: 'lai' }, 'Allkiri (tume allkiri heledal või läbipaistval taustal)', i, el('span', { className: 'vaike' }, 'Tuleb päisesse, „Minust“ alla ja edaspidi lisatavate piltide vesimärgiks. Pane allkiri enne piltide lisamist.'), eel);
}

/* ---------- kogu vaade ---------- */
function joonista() {
  joonistaPildid(); joonistaFilmid(); joonistaLood(); A.sotsiaal ||= []; A.otsing ||= {};
  $('#v-ava').replaceChildren(klipivali('Taustavideo (lühike MP4, ilma helita, soovitavalt 10–20 sekundit)', A.avaklipp, r => A.avaklipp = r ? { klipp: r.klipp, poster: r.poster } : null), ...kaks('Lause nime all', A, 'lause'), ...kaks('Mõte enne galeriid', A, 'mote'), el('p', { className: 'vaike lai' }, 'Kui videot pole, näitab leht avapilti. Selle valid pildi juurest: „Suurus lehel“ → „Avapilt“.'));
  $('#v-tekst').replaceChildren(vali('Nimi', A.nimi, v => A.nimi = v), allkirjavali(), ...kaks('Minust', A, 'minust', { pikk: true }), ...kaks('Droonivõtete pealkiri (tühjana peidus)', A.tellimus ||= {}, 'nimi'), ...kaks('Droonivõtete tekst', A.tellimus, 'jutt', { pikk: true }));
  $('#v-link').replaceChildren(...A.sotsiaal.map(s => vali(s.nimi, s.link, v => s.link = v, { tyyp: 'url', vihje: 'https://…' })), vali('E-post (on lehel kõigile näha)', A.epost, v => A.epost = v, { tyyp: 'email' }),
    vali('Kontaktivormi võti', A.vormivoti, v => A.vormivoti = v, { selgitus: 'Sisesta oma e-post lehel web3forms.com ja kleebi siia võti, mille nad sulle saadavad. Siis tulevad kirjad vormist otse sulle. Ilma võtmeta avab vorm kirjutaja enda e-posti programmi.' }),
    vali('Uudiskirja liitumislehe aadress', A.uudiskiri, v => A.uudiskiri = v, { tyyp: 'url', vihje: 'https://…', selgitus: 'Tee tasuta konto näiteks lehel mailerlite.com, loo seal liitumisleht ja kleebi selle aadress siia. Lehe jalusesse tuleb üks vaikne rida. Ilma aadressita rida ei näidata.' }));
  const o = A.otsing, abi = el('div', { className: 'lai vaike' }, el('p', {}, 'Koodi saad nii:'), el('ol', {}, ...['Ava search.google.com/search-console ja vali URL-i eesliide (URL prefix).', 'Sisesta aadress ' + A.aadress, 'Vali HTML-märgend (HTML tag), kopeeri see ja kleebi siia.', 'Avalda leht, oota minut ja vajuta Google’is „Kinnita“ (Verify).', 'Ava Google’is „Saidiplaanid“ (Sitemaps) ja lisa sinna sitemap.xml.'].map(t => el('li', {}, t))));
  $('#v-otsing').replaceChildren(vali('Google Search Console’i kood', o.google, v => o.google = (v.match(/content=["']([^"']+)/) || [, v])[1], { lai: true }), abi, ...kaks('Pealkiri Google’is', o, 'pealkiri', { selgitus: 'Kuni 60 tähemärki.' }), ...kaks('Kirjeldus Google’is', o, 'kirjeldus', { pikk: true, selgitus: 'Kuni 155 tähemärki.' }), ...kaks('Tutvustus lehe jaluses', o, 'tutvustus', { pikk: true, selgitus: 'Lehel nähtav lause, milles on peamised märksõnad.' }), ...kaks('Märksõnad, komadega', o, 'marksonad', { pikk: true }));
  kontroll();
}

/* ---------- GitHub ---------- */
async function gh(tee, o = {}) {
  let r; try { r = await fetch(`https://api.github.com/repos/${REPO}${tee}`, { method: o.keha ? 'POST' : 'GET', cache: 'no-store', ...o, headers: { Authorization: 'Bearer ' + voti, Accept: 'application/vnd.github+json', ...(o.keha && { 'Content-Type': 'application/json' }) }, body: o.keha ? JSON.stringify(o.keha) : undefined }); } catch { throw new Error('GitHubiga ei saanud ühendust. Kontrolli internetti.'); }
  if (r.ok) return r.json();
  const e = new Error(r.status === 401 ? 'Võti ei kehti enam. Tee uus võti.' : r.status === 403 || r.status === 404 ? 'Võtmel pole õigust seda lehte muuta. Kontrolli, et valitud on Viktoriin ja Contents: Read and write.' : `GitHub vastas veaga ${r.status}. Proovi uuesti.`); e.status = r.status; throw e;
}
const EES = 'window.ANDMED = ', b64tekst = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
const serverist = async () => JSON.parse(b64tekst((await gh(`/contents/${KAUST}andmed.js?ref=${HARU}`)).content).slice(EES.length).trim().replace(/;$/, ''));
async function uhenda(kontrolli) {
  if (kontrolli) await gh('/git/blobs', { keha: { content: 'kontroll', encoding: 'utf-8' } });
  const s = await serverist(); if (JSON.stringify(s) !== algne) { if (muudetud) throw new Error('Leht on vahepeal mujal muutunud. Laadi redaktor uuesti ja tee muudatused uue versiooni peale.'); A = s; algne = JSON.stringify(s); await laeAllkiri(); joonista(); }
  $('#uhendus').hidden = true; $('#avalda').disabled = !muudetud;
}
$('#votmelink').href = 'https://github.com/settings/personal-access-tokens/new?' + new URLSearchParams({ name: 'Veebilehe redaktor', description: 'Lubab redaktoril veebilehte uuendada', target_name: REPO.split('/')[0], expires_in: '365', contents: 'write' });
$('#votmevorm').onsubmit = async e => { e.preventDefault(); voti = $('#voti').value.trim(); if (!voti) return; teade('Ühendan…'); try { await uhenda(true); try { localStorage.setItem(VOTI, voti); } catch {} $('#voti').value = ''; teade(muudetud ? 'Ühendatud. Avaldamata muudatused.' : 'Ühendatud.'); } catch (x) { voti = null; teade(x.message, true); } };
const b64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
/* failid, millele andmed viitavad */
function kasutusel(a) { const s = new Set(); for (const p of a.pildid) for (const w of p.laiused) s.add(`pildid/${p.id}-${w}.${p.laad || 'webp'}`); for (const f of [...a.filmid, a.avaklipp].filter(Boolean)) for (const k of [f.klipp, f.poster]) if (k) s.add('filmid/' + k); for (const f of [a.allkiri, a.jagamispilt]) if (f) s.add('pildid/' + f); return s; }
/* uued pildid ja lood saavad failinime ja aadressi oma nime järgi. Avaldatud aadress enam ei muutu. */
function nimeta() {
  for (const p of A.pildid) {
    if (p.naidis || oliOlemas('pildid', p.id)) continue; const alus = lihtne([p.nimi?.et || p.nimi?.en, p.koht?.et].filter(Boolean).join(' ')); if (!alus) continue;
    const vana = p.id, uus = alus + '-' + vana.split('-').pop(); if (uus === vana) continue;
    for (const w of p.laiused) { const l = `-${w}.${p.laad || 'webp'}`, f = uued.get(`pildid/${vana}${l}`); if (f) { uued.delete(`pildid/${vana}${l}`); uued.set(`pildid/${uus}${l}`, f); } }
    eelvaated.set(uus, eelvaated.get(vana)); p.id = uus; for (const l of A.lood || []) l.pildid = l.pildid.map(i => i === vana ? uus : i);
  }
  for (const l of A.lood || []) { if (oliOlemas('lood', l.id)) continue; const alus = lihtne(l.pealkiri?.et || l.pealkiri?.en || '', 60); if (!alus) continue; let id = alus; for (let n = 2; A.lood.some(x => x !== l && x.id === id); n++) id = `${alus}-${n}`; l.id = id; }
}
/* pilt, mis ilmub lehe linki jagades: avapilt, muidu esimene lemmik või esimene oma pilt */
async function jagamine() {
  const omad = A.pildid.filter(p => !p.naidis), p = omad.find(p => p.jaga) || omad.find(p => p.kuju === 'avapilt') || omad.find(p => p.lemmik) || omad[0], nimi = p && `jagamine-${p.id}.jpg`;
  if (!p) { delete A.jagamispilt; return; } if (A.jagamispilt === nimi) return;
  try {
    const t = `pildid/${p.id}-${p.laiused.at(-1)}.${p.laad || 'webp'}`, b = await createImageBitmap(uued.get(t) || saadetud.get(t) || await (await fetch('../' + t)).blob()), k = Math.max(1200 / b.width, 630 / b.height), v = kahanda(b, Math.round(b.width * k), Math.round(b.height * k)), c = el('canvas', { width: 1200, height: 630 });
    c.getContext('2d').drawImage(v, (1200 - v.width) / 2, (630 - v.height) / 2); uued.set('pildid/' + nimi, await blobiks(c, 'image/jpeg', .84)); A.jagamispilt = nimi;
  } catch { delete A.jagamispilt; }
}
/* valmis lehed tehakse alati main harus oleva ehitajaga, et vana lahti jäänud redaktor uuemat kujundust üle ei kirjutaks */
async function lehed() {
  const kood = await Promise.all(['sonad.js', 'ehita.js'].map(async f => b64tekst((await gh(`/contents/${KAUST}${f}?ref=${HARU}`)).content))); for (const k of kood) (0, eval)(k);
  return [Ehita(JSON.parse(algne)), Ehita(A)];
}
async function avalda() {
  $('#avalda').disabled = true;
  try {
    teade('Kontrollin…'); if (JSON.stringify(await serverist()) !== algne) throw new Error('Leht on vahepeal mujal muutunud. Laadi redaktor uuesti ja tee muudatused uue versiooni peale.');
    nimeta(); await jagamine(); A.versioon = Date.now(); const [vanadLehed, uuedLehed] = await lehed(); const vana = kasutusel(JSON.parse(algne)), uus = kasutusel(A), puu = [], ootel = [...uued].filter(([t]) => uus.has(t)); let n = 0;
    const tee = async () => { for (let x; (x = ootel.shift());) { const [t, f] = x, { sha } = await gh('/git/blobs', { keha: { content: await b64(f), encoding: 'base64' } }); puu.push({ path: KAUST + t, mode: '100644', type: 'blob', sha }); teade(`Laen üles: ${++n} faili valmis, ${ootel.length} ootel…`); } };
    await Promise.all([tee(), tee(), tee()]);
    for (const t of vana) if (!uus.has(t)) puu.push({ path: KAUST + t, mode: '100644', type: 'blob', sha: null });
    for (const t in uuedLehed) if (uuedLehed[t] !== vanadLehed[t]) puu.push({ path: KAUST + t, mode: '100644', type: 'blob', content: uuedLehed[t] });
    for (const t in vanadLehed) if (!(t in uuedLehed)) puu.push({ path: KAUST + t, mode: '100644', type: 'blob', sha: null });
    puu.push({ path: KAUST + 'andmed.js', mode: '100644', type: 'blob', content: EES + JSON.stringify(A, null, 1) + ';\n' });
    for (let katse = 0; ; katse++) {
      const pea = (await gh(`/git/ref/heads/${HARU}`)).object.sha, alus = (await gh(`/git/commits/${pea}`)).tree.sha, t = await gh('/git/trees', { keha: { base_tree: alus, tree: puu } }), c = await gh('/git/commits', { keha: { message: 'Veebileht: uuendus redaktorist', tree: t.sha, parents: [pea] } });
      try { await gh(`/git/refs/heads/${HARU}`, { method: 'PATCH', keha: { sha: c.sha, force: false } }); break; } catch (e) { if (e.status !== 422 || katse > 1) throw e; }
    }
    algne = JSON.stringify(A); muudetud = false; for (const [t, f] of uued) if (t.startsWith('pildid/')) saadetud.set(t, f); uued.clear(); joonistaPildid(); joonistaLood(); $('#vaata').href = '../?v=' + A.versioon; teade('Salvestatud. Leht uueneb umbes minuti pärast…'); oota(A.versioon);
  } catch (e) { teade(e.message || 'Avaldamine ei õnnestunud. Proovi uuesti.', true); $('#avalda').disabled = false; }
}
async function oota(v) {
  for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 6000)); if (muudetud) return; try { if ((await (await fetch('../andmed.js?v=' + Date.now(), { cache: 'no-store' })).text()).includes(`"versioon": ${v}`)) return teade('Leht on uuendatud.'); } catch {} }
  teade('Salvestatud, aga leht pole veel uuenenud. Vaata mõne minuti pärast uuesti.');
}
$('#avalda').onclick = avalda;
async function laeAllkiri() { allkirjaPilt = null; if (A.allkiri) try { allkirjaPilt = await createImageBitmap(await (await fetch('../pildid/' + A.allkiri)).blob()); } catch {} }

joonista(); laeAllkiri();
if (voti) uhenda(false).catch(e => { teade(e.message, true); if (e.status === 401) voti = null; });
