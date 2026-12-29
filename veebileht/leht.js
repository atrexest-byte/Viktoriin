/* Leht ehitatakse failist andmed.js. Seda faili kirjutab redaktor (redaktor/). */
'use strict';
/* vanem teleribrauser */
if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function (...x) { this.textContent = ''; this.append(...x); };
const A = window.ANDMED, $ = s => document.querySelector(s);
const vaikne = matchMedia('(prefers-reduced-motion:reduce)').matches;
const el = (t, o = {}, ...sisu) => { const e = document.createElement(t); for (const k in o) k in e && k !== 'style' ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...sisu.filter(x => x != null && x !== '')); return e; };

/* ---------- keel: igal keelel on oma aadress, sõnad tulevad failist sonad.js ---------- */
const JUUR = new URL('.', document.currentScript.src).href, KODU = location.pathname + location.search.replace(/[?&]pilt=[^&]*/, '');
const keel = document.documentElement.lang, T = k => SONAD[keel][k];
const K = o => typeof o === 'string' ? o : (o && (o[keel] || o.et || o.en)) || '';

/* ---------- pildid ---------- */
const galerii = A.pildid.filter(p => p.kuju !== 'avapilt');
const jrk = [...galerii.filter(p => p.vaade === 'ylalt'), ...galerii.filter(p => p.vaade !== 'ylalt')];
const url = (p, w) => `${JUUR}pildid/${p.id}-${w}.${p.laad || 'webp'}`;
const pildiaadress = p => `${JUUR}${T('tee').pilt}${p.id}/`;
const pildinimi = p => K(p.nimi) || [T('liik')[p.vaade], K(p.koht)].filter(Boolean).join(', ');
const suurim = p => p.laiused[p.laiused.length - 1];
const srcset = p => p.laiused.map(w => `${url(p, w)} ${w}w`).join(', ');
const vahim = (p, w) => url(p, p.laiused.find(x => x >= w) || suurim(p));

function foto(p, sizes) {
  const img = el('img', { alt: [...new Set([pildinimi(p), K(p.koht)])].filter(Boolean).join(', '), width: p.w, height: p.h, loading: 'lazy', decoding: 'async' });
  img.sizes = sizes; img.srcset = srcset(p); img.src = vahim(p, 1280);
  const a = el('a', { className: 'foto', href: pildiaadress(p) }, img, el('span', { className: 'nimi', 'aria-hidden': 'true' }, pildinimi(p), kohtAasta(p) ? el('small', {}, kohtAasta(p)) : ''));
  a.dataset.id = p.id; a.style.setProperty('--r', p.w / p.h); a.style.backgroundImage = `url(${p.udu})`;
  return a;
}
const kohtAasta = p => [K(p.koht), p.aasta].filter(Boolean).join(', ');
const silt = p => el('p', { className: 'silt' }, pildinimi(p), kohtAasta(p) ? el('small', {}, kohtAasta(p)) : '');

/* Read laotakse kuvasuhte järgi, midagi ei kärbita. Laiemal ekraanil mahub ritta rohkem. */
function laoRead(koht, pildid) {
  const W = innerWidth, siht = W < 640 ? 2.1 : W < 1100 ? 3.2 : 4.3;
  let rida = [], summa = 0, solo = 0; koht.textContent = '';
  const eraldi = p => {
    const suur = p.kuju === 'suur', d = el('div', { className: 'rida ' + (suur ? 'suur' : 'solo' + (solo++ % 2 ? ' parem' : '')) });
    d.append(foto(p, suur ? '100vw' : '78vw'), silt(p)); koht.append(d);
  };
  const lao = () => {
    if (!rida.length) return;
    if (summa < siht * .5) { rida.forEach(eraldi); rida = []; summa = 0; return; }
    const d = el('div', { className: 'rida reas' });
    for (const p of rida) { const r = p.w / p.h, f = foto(p, Math.ceil(100 * r / summa) + 'vw'); f.style.flex = `${r} 1 0`; d.append(f); }
    koht.append(d); rida = []; summa = 0;
  };
  for (const p of pildid) {
    if (p.kuju === 'suur' || p.kuju === 'solo') { lao(); eraldi(p); continue; }
    rida.push(p); summa += p.w / p.h; if (summa >= siht) lao();
  }
  lao();
}

/* Lemmikud: kuni 8 pilti enne suurt galeriid */
function laoLemmikud() {
  const l = jrk.filter(p => p.lemmik).slice(0, 8); $('#lemmikud').hidden = l.length < 2;
  $('#rada').replaceChildren(...l.map(p => el('li', {}, foto(p, `${Math.round(70 * p.w / p.h)}vh`), silt(p))));
  $('#lemmikud').style.setProperty('--pikkus', '0px'); $('#lemmikud').style.setProperty('--pikkus', Math.max(0, $('#rada').scrollWidth - innerWidth) + 'px');
}
const kleebib = () => getComputedStyle($('.lemmik-kleep')).position === 'sticky';
/* fookus (klaviatuur, pult) toob pildi nähtavale ka siis, kui rida liigub kerimisega */
function tooEtte(f, sujuv = true) {
  f.closest('.rida')?.classList.add('nahtud');
  const behavior = sujuv && !vaikne ? 'smooth' : 'instant', s = $('#lemmikud');
  if (!f.closest('#rada') || !kleebib()) return f.scrollIntoView({ block: 'center', inline: 'center', behavior });
  const li = f.parentElement, max = s.offsetHeight - innerHeight, x = li.offsetLeft + li.offsetWidth / 2 - innerWidth / 2;
  scrollTo({ top: s.getBoundingClientRect().top + scrollY + Math.max(0, Math.min(max, x)), behavior });
}

/* ---------- taustatoon ekraani keskel olevast pildist ---------- */
const jalgija = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { const p = A.pildid.find(p => p.id === e.target.dataset.id); if (p) varvi(p); } }, { rootMargin: '-48% 0px -48% 0px' });
function varvi(p) { const s = document.documentElement.style; s.setProperty('--toon', p.toon); s.setProperty('--valgus', p.valgus); $('meta[name=theme-color]').content = p.toon; }

/* ---------- galerii paigutus. Tekstid, menüü ja jalus on juba HTML-is (ehita.js) ---------- */
function paigutus() {
  jalgija.disconnect(); laoLemmikud();
  const lopp = jrk.find(p => p.kuju === 'lopp'), muud = jrk.filter(p => p !== lopp);
  laoRead($('#read-ylalt'), muud.filter(p => p.vaade === 'ylalt'));
  laoRead($('#read-maalt'), muud.filter(p => p.vaade !== 'ylalt'));
  document.querySelectorAll('.foto').forEach(f => jalgija.observe(f));
  if (ilmuja) document.querySelectorAll('.rida').forEach(r => ilmuja.observe(r));
}

/* Varuvariant brauseritele, kus CSS-i kerimisanimatsioone veel pole (vanem Safari, telerid) */
const kerib = CSS.supports('animation-timeline', 'view()');
const ilmuja = kerib || vaikne ? null : new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('nahtud'); ilmuja.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px' });
if (ilmuja) document.documentElement.classList.add('ilmuvad');
function liigutaRada() { if (kerib || vaikne) return; const s = $('#lemmikud'), r = $('#rada'); if (!kleebib()) { r.style.transform = ''; return; } const max = s.offsetHeight - innerHeight; r.style.transform = `translateX(${-Math.max(0, Math.min(max, -s.getBoundingClientRect().top))}px)`; }

/* ---------- kerimine: kõrgusmõõdik ja päis ---------- */
let ootab = false;
function keris() {
  ootab = false;
  const y = scrollY, maa = $('#minust').offsetTop, osa = Math.min(1, Math.max(0, y / Math.max(1, maa)));
  $('#korgusnr').firstChild.textContent = Math.round(120 * (1 - osa)) + ' m';
  $('#korgusnr').style.top = osa * 100 + '%';
  $('#korgus').classList.toggle('maas', y > maa + innerHeight * .35);
  $('#avatekst').style.opacity = Math.max(0, 1 - y / (innerHeight * .4));
  $('#pais').classList.toggle('alla', y > innerHeight * .9);
  liigutaRada(); markeeri();
}
/* menüü joon: osa, mis on ekraani keskel */
let praegu;
function markeeri(uuesti) {
  const kesk = innerHeight / 2, on = id => { const e = $(id); if (!e || e.hidden) return false; const r = e.getBoundingClientRect(); return r.top <= kesk && r.bottom > kesk; };
  const siin = ['#film', '#lood', '#minust', '#kirjuta'].find(on) || ($('#galerii').getBoundingClientRect().top <= kesk && $('#kirjuta').getBoundingClientRect().top > kesk ? '#galerii' : $('#kirjuta').getBoundingClientRect().bottom <= kesk ? '#kirjuta' : '');
  if (siin === praegu && !uuesti) return; praegu = siin; $('#keel').hash = siin;
  const m = $('#menuu'); let link = null; for (const a of m.querySelectorAll('a:not(#keel)')) { if (a.hash === siin) { a.setAttribute('aria-current', 'true'); link = a; } else a.removeAttribute('aria-current'); }
  if (!link) return m.style.setProperty('--l', 0);
  const cs = getComputedStyle(link), v = parseFloat(cs.paddingLeft); m.style.setProperty('--x', link.offsetLeft + v + 'px'); m.style.setProperty('--l', (link.offsetWidth - 2 * v) / 100);
}
addEventListener('scroll', () => { if (!ootab) { ootab = true; requestAnimationFrame(keris); } }, { passive: true });

/* ---------- hiir pildil ---------- */
if (matchMedia('(hover:hover) and (pointer:fine)').matches && !vaikne && CSS.supports('scale', '1')) {
  const kursor = $('#kursor'); document.body.classList.add('kursor-olemas');
  let foto = null;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    kursor.style.translate = `${e.clientX}px ${e.clientY}px`;
    const f = V.open ? null : e.target.closest?.('.foto');
    if (f !== foto) { foto?.closest('.galerii')?.classList.remove('sees'); foto = f; f?.closest('.galerii')?.classList.add('sees'); kursor.classList.toggle('on', !!f); }
    if (f) { const r = f.getBoundingClientRect(); f.style.setProperty('--hx', ((e.clientX - r.left) / r.width - .5) * -5 + '%'); f.style.setProperty('--hy', ((e.clientY - r.top) / r.height - .5) * -5 + '%'); }
  }, { passive: true });
  document.addEventListener('click', () => { kursor.classList.remove('on'); foto?.closest('.galerii')?.classList.remove('sees'); foto = null; });
}

/* ---------- film ---------- */
let film = 0;
const ytId = s => (String(s || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) || [])[1];
const lava = $('#lava');
function valiFilm(i, mangi = true) {
  film = i; const f = A.filmid[i]; if (!f) return;
  document.querySelectorAll('#filmid button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const yt = ytId(f.youtube); lava.parentElement.classList.add('vahetub');
  setTimeout(() => {
    lava.poster = f.poster ? JUUR + 'filmid/' + f.poster : yt ? `https://i.ytimg.com/vi/${yt}/maxresdefault.jpg` : '';
    if (f.klipp) { lava.src = JUUR + 'filmid/' + f.klipp; if (mangi && !vaikne) lava.play().catch(() => {}); } else { lava.removeAttribute('src'); lava.load(); }
    lava.parentElement.classList.remove('vahetub');
  }, vaikne || !mangi ? 0 : 320);
}
document.querySelectorAll('#filmid button').forEach((b, i) => { b.onclick = () => valiFilm(i); });
if (A.filmid.length) {
  let laetud = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !laetud) { laetud = true; valiFilm(0); }
    else if (laetud && lava.src && !vaikne) e.isIntersecting ? lava.play().catch(() => {}) : lava.pause();
  }, { rootMargin: '25% 0px' }).observe(lava);
}
const taisekraan = e => { const f = e.requestFullscreen || e.webkitRequestFullscreen; if (f) try { Promise.resolve(f.call(e)).catch(() => {}); } catch {} };
const taisekraanist = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
if (lava) $('#vaatafilmi').onclick = () => {
  const f = A.filmid[film], yt = ytId(f.youtube);
  $('#kinosisu').replaceChildren(yt ? el('iframe', { src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`, allow: 'autoplay; fullscreen; encrypted-media; picture-in-picture', allowFullscreen: true, title: K(f.nimi) })
    : el('video', { src: JUUR + 'filmid/' + f.klipp, controls: true, autoplay: true, loop: true, playsInline: true }));
  $('#kino').showModal(); if (!yt) taisekraan($('#kino')); lava.pause();
};
$('#kinokinni').onclick = () => $('#kino').close();
$('#kino').addEventListener('close', () => { $('#kinosisu').textContent = ''; taisekraanist(); if (!vaikne && lava.src) lava.play().catch(() => {}); });

/* ---------- vaataja ---------- */
const V = $('#vaataja'), VP = $('#vpilt'), VL = $('#vlava');
let kohal = -1, suum = 1, nx = 0, ny = 0, esitus = 0, ekraanilukk = null, avatudSiit = false;
let avaja = null; /* pilt, millelt vaataja avati: lemmik võib olla lehel kahes kohas */
const pisi = p => avaja?.isConnected && avaja.dataset.id === p.id ? avaja : document.querySelector(`.galerii .foto[data-id="${CSS.escape(p.id)}"],.minust .foto[data-id="${CSS.escape(p.id)}"]`);
const mahuta = () => { const p = jrk[kohal]; if (!p) return; const cs = getComputedStyle(VL), W = VL.clientWidth, H = VL.clientHeight - parseFloat(cs.paddingTop), k = Math.min(W / p.w, H / p.h); if (k > 0) { VP.style.width = Math.round(p.w * k) + 'px'; VP.style.height = Math.round(p.h * k) + 'px'; } };
new ResizeObserver(mahuta).observe(VL);
const paiguta = () => { VP.style.transform = suum === 1 && !nx ? '' : `translate(${nx}px,${ny}px) scale(${suum})`; VL.classList.toggle('suum', suum > 1); };
function naita(i) {
  kohal = (i + jrk.length) % jrk.length; const p = jrk[kohal];
  suum = 1; nx = ny = 0; if (VP.getAnimations) VP.getAnimations().forEach(a => a.cancel()); paiguta();
  VP.width = p.w; VP.height = p.h; VP.alt = pildinimi(p); VP.style.backgroundImage = `url(${p.udu})`;
  const eel = pisi(p)?.querySelector('img'); VP.removeAttribute('srcset'); VP.src = eel && eel.complete && eel.currentSrc || vahim(p, 640);
  VP.sizes = '100vw'; const suur = new Image(); suur.sizes = '100vw'; suur.srcset = srcset(p); suur.onload = () => { if (jrk[kohal] === p) VP.srcset = srcset(p); };
  varvi(p); requestAnimationFrame(mahuta);
  $('#vnimi').textContent = pildinimi(p);
  $('#vkoht').textContent = kohtAasta(p);
  const read = [K(p.jutt), p.naidis ? `${T('naidispilt')}: ${p.naidis.autor}, CC BY 2.0` : ''].filter(Boolean);
  $('#vlisa').replaceChildren(...read.flatMap((r, k) => k ? [el('br'), r] : [r]));
  for (const d of [1, -1]) { const q = jrk[(kohal + d + jrk.length) % jrk.length], im = new Image(); im.sizes = '100vw'; im.srcset = srcset(q); }
}
const kiire = () => matchMedia('(max-width:640px)').matches ? 300 : 480;
function lend(pilt, tagasi) {
  if (vaikne || !pilt) return Promise.resolve();
  const a = pilt.getBoundingClientRect(), b = VP.getBoundingClientRect(); if (!b.width) return Promise.resolve();
  const alt = { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width},${a.height / b.height})` };
  const an = VP.animate(tagasi ? [{ transform: 'none' }, alt] : [alt, { transform: 'none' }], { duration: kiire(), easing: 'cubic-bezier(.2,.8,.2,1)' });
  return new Promise(ok => { an.onfinish = an.oncancel = ok; setTimeout(ok, kiire() + 200); });
}
function ava(i) {
  const p = jrk[i]; naita(i); if (V.open) return;
  V.classList.add('avaneb'); V.showModal(); mahuta(); document.documentElement.style.overflow = 'hidden';
  lend(pisi(p)).then(() => V.classList.remove('avaneb'));
}
async function sulge() {
  if (!V.open) return; peata(); const f = pisi(jrk[kohal]); suum = 1; nx = ny = 0; paiguta();
  document.documentElement.style.overflow = '';
  if (f) { const r = f.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60 || r.right < 40 || r.left > innerWidth - 40) tooEtte(f, false); }
  V.classList.add('avaneb'); V.style.background = 'transparent'; $('.v-alus').style.opacity = 0;
  await lend(f, true); V.close(); V.style.background = ''; $('.v-alus').style.opacity = ''; V.classList.remove('avaneb'); f?.focus({ preventScroll: true });
}
/* avatud pildi aadress on selle pildi oma leht: nii saab linki jagada ja Google leiab iga pildi eraldi */
const lehenimi = document.title;
function loeAadress() { const i = jrk.findIndex(p => location.pathname === new URL(pildiaadress(p)).pathname); document.title = i >= 0 ? `${pildinimi(jrk[i])} | ${A.nimi}` : lehenimi; if (i >= 0) { if (!V.open || kohal !== i) ava(i); } else if (V.open) sulge(); }
addEventListener('popstate', loeAadress);
const mine = i => { naita(i); history.replaceState(null, '', pildiaadress(jrk[kohal])); document.title = `${pildinimi(jrk[kohal])} | ${A.nimi}`; };
const lahku = () => { if (avatudSiit) { avatudSiit = false; history.back(); } else { history.replaceState(null, '', KODU); document.title = lehenimi; sulge(); } };
document.addEventListener('click', e => {
  const f = e.target.closest('.foto'); if (!f || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault(); avatudSiit = true; avaja = f; history.pushState(null, '', f.getAttribute('href')); loeAadress();
});
V.addEventListener('cancel', e => { e.preventDefault(); lahku(); });
$('#vkinni').onclick = lahku; $('#veel').onclick = () => { mine(kohal - 1); kell(); }; $('#vjarg').onclick = () => { mine(kohal + 1); kell(); };

/* esitlus: pildid vahetuvad ise, mõeldud ka telerile */
let peitja = 0;
function kell() { if (!esitus) return; clearInterval(esitus); esitus = setInterval(() => mine(kohal + 1), 8000); }
function elav() { V.classList.remove('rahu'); clearTimeout(peitja); peitja = setTimeout(() => V.classList.add('rahu'), 4200); }
async function esita() { V.classList.add('esitab'); esitus = 1; $('#vesita').setAttribute('aria-label', T('al_peata')); $('#vesitasilt').textContent = T('peata'); $('#vjuhis').textContent = T(matchMedia('(pointer:coarse)').matches ? 'juhis_sorm' : 'juhis_klahv'); kell(); elav(); taisekraan(V); try { ekraanilukk = await navigator.wakeLock?.request('screen'); } catch {} }
function peata() { if (!esitus) return; clearInterval(esitus); esitus = 0; clearTimeout(peitja); V.classList.remove('esitab', 'rahu'); $('#vesita').setAttribute('aria-label', T('al_esita')); $('#vesitasilt').textContent = T('esita'); ekraanilukk?.release().catch(() => {}); ekraanilukk = null; taisekraanist(); }
$('#vesita').onclick = () => esitus ? peata() : esita();
$('#esitlus').onclick = () => { avatudSiit = true; history.pushState(null, '', pildiaadress(jrk[0])); loeAadress(); esita(); };
V.addEventListener('pointermove', () => esitus && elav());

/* sõrm ja hiir: libista, suumi, lohista */
const napud = new Map(); let algus = null, liikus = false, viimane = 0;
const piira = () => { const r = VL.getBoundingClientRect(), w = VP.offsetWidth * suum, h = VP.offsetHeight * suum, x = Math.max(0, (w - r.width) / 2), y = Math.max(0, (h - r.height) / 2); nx = Math.min(x, Math.max(-x, nx)); ny = Math.min(y, Math.max(-y, ny)); };
const keskelt = (x, y) => { const r = VL.getBoundingClientRect(); return [x - r.left - r.width / 2, y - r.top - r.height / 2]; };
function suumi(s, x, y) { const [cx, cy] = keskelt(x, y), k = s / suum; nx = cx - (cx - nx) * k; ny = cy - (cy - ny) * k; suum = s; if (suum <= 1.02) { suum = 1; nx = ny = 0; } else piira(); paiguta(); }
VL.addEventListener('pointerdown', e => { if (e.button) return; VL.setPointerCapture(e.pointerId); napud.set(e.pointerId, e); liikus = false; const n = [...napud.values()]; algus = { x: e.clientX, y: e.clientY, nx, ny, suum, vahe: n[1] ? Math.hypot(n[0].clientX - n[1].clientX, n[0].clientY - n[1].clientY) : 0 }; });
VL.addEventListener('pointermove', e => {
  if (!napud.has(e.pointerId)) return; napud.set(e.pointerId, e); const n = [...napud.values()];
  if (n[1] && algus.vahe) { liikus = true; suumi(Math.min(5, Math.max(1, algus.suum * Math.hypot(n[0].clientX - n[1].clientX, n[0].clientY - n[1].clientY) / algus.vahe)), (n[0].clientX + n[1].clientX) / 2, (n[0].clientY + n[1].clientY) / 2); return; }
  const dx = e.clientX - algus.x, dy = e.clientY - algus.y; if (Math.hypot(dx, dy) > 8) liikus = true;
  if (suum > 1) { nx = algus.nx + dx; ny = algus.ny + dy; piira(); paiguta(); } else if (liikus) VP.style.transform = Math.abs(dy) > Math.abs(dx) && dy > 0 ? `translateY(${dy}px) scale(${1 - Math.min(.2, dy / 2000)})` : `translateX(${dx}px)`;
});
function lahti(e) {
  if (!napud.delete(e.pointerId)) return;
  if (napud.size) { const r = [...napud.values()][0]; algus = { x: r.clientX, y: r.clientY, nx, ny, suum, vahe: 0 }; return; }
  const dx = e.clientX - algus.x, dy = e.clientY - algus.y;
  if (suum > 1 && liikus) return;
  if (!liikus && e.type === 'pointerup') { /* hiirega klõps suumib, sõrmega topeltpuudutus */
    const nyyd = Date.now(); if (e.pointerType === 'mouse' || nyyd - viimane < 320) { suumi(suum > 1 ? 1 : 2.4, e.clientX, e.clientY); viimane = 0; } else viimane = nyyd; return;
  }
  if (algus.suum > 1) { paiguta(); return; }
  if (dy > 110 && dy > Math.abs(dx)) return lahku();
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) {
    const s = Math.sign(dx); mine(kohal - s); kell(); if (!vaikne) VP.animate([{ transform: `translateX(${-s * 40}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' });
  } else { VP.style.transform = ''; if (!vaikne) VP.animate([{ transform: `translate(${dx}px,${Math.max(0, dy)}px)` }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); }
}
VL.addEventListener('pointerup', lahti); VL.addEventListener('pointercancel', lahti);
VL.addEventListener('wheel', e => { e.preventDefault(); suumi(Math.min(5, Math.max(1, suum * Math.exp(-e.deltaY * .0022))), e.clientX, e.clientY); }, { passive: false });

/* nooleklahvid ja teleripult */
addEventListener('keydown', e => {
  if (V.open) {
    if (esitus) elav();
    if (e.key === 'ArrowLeft') { mine(kohal - 1); kell(); } else if (e.key === 'ArrowRight') { mine(kohal + 1); kell(); }
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { esitus ? peata() : esita(); } else return;
    e.preventDefault(); return;
  }
  const f = document.activeElement?.closest?.('.foto'); if (!f || !e.key.startsWith('Arrow')) return;
  const a = f.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, piki = /Left|Right/.test(e.key), s = /Right|Down/.test(e.key) ? 1 : -1;
  let parim = null, hind = Infinity;
  for (const g of document.querySelectorAll('.foto')) { const b = g.getBoundingClientRect(), dx = b.left + b.width / 2 - ax, dy = b.top + b.height / 2 - ay, ette = (piki ? dx : dy) * s, korvale = Math.abs(piki ? dy : dx); if (g === f || ette < 8 || (piki && korvale > a.height * .6)) continue; const h = ette + korvale * 1.6; if (h < hind) { hind = h; parim = g; } }
  if (parim) { e.preventDefault(); parim.focus({ preventScroll: true }); tooEtte(parim); }
});

/* ---------- kontaktivorm ---------- */
const vorm = $('#kiri'); let vormipilt = null;
const saabSaata = () => A.vormivoti || A.epost;
function ehitaVorm() {
  const s = vorm.elements.teema, vana = s.selectedIndex;
  s.replaceChildren(...(vormipilt ? [T('pildist')(pildinimi(vormipilt))] : []).concat(T('teemad')).map(t => el('option', {}, t)));
  s.selectedIndex = Math.max(0, Math.min(vana, s.length - 1));
  vorm.querySelector('[type=submit]').disabled = !saabSaata();
  $('#vormiteade').textContent = saabSaata() ? '' : T('ootel');
}
$('#vkysi').onclick = e => { e.preventDefault(); vormipilt = jrk[kohal]; ehitaVorm(); vorm.elements.teema.selectedIndex = 0; peata(); V.close(); document.documentElement.style.overflow = ''; avatudSiit = false; history.replaceState(null, '', KODU + '#kirjuta'); document.title = lehenimi; $('#kirjuta').scrollIntoView(); vorm.elements.nimi.focus({ preventScroll: true }); };
$('#pakkumine')?.addEventListener('click', () => { vormipilt = null; ehitaVorm(); vorm.elements.teema.selectedIndex = 2; });
if (!CSS.supports('field-sizing', 'content')) for (const x of [vorm.elements.nimi, vorm.elements.epost]) { const sea = () => { x.size = Math.max(9, x.value.length + 1); }; sea(); x.addEventListener('input', sea); vorm.addEventListener('reset', () => setTimeout(sea)); }
vorm.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); vorm.classList.remove('lendas'); });
vorm.addEventListener('submit', async e => {
  e.preventDefault(); const f = vorm.elements, teade = $('#vormiteade');
  const vigased = [f.nimi, f.epost, f.sonum].filter(x => { const v = !x.value.trim() || !x.checkValidity(); x.toggleAttribute('aria-invalid', false); if (v) x.setAttribute('aria-invalid', 'true'); return v; });
  if (vigased.length) { teade.textContent = T('puudu'); vigased[0].focus(); return; }
  if (f.botcheck.checked) return;
  const pilt = vormipilt && f.teema.selectedIndex === 0 ? pildiaadress(vormipilt) : '';
  if (!A.vormivoti) { location.href = `mailto:${A.epost}?subject=${encodeURIComponent(f.nimi.value + ': ' + f.teema.value)}&body=${encodeURIComponent([f.sonum.value, pilt, f.nimi.value, f.epost.value].filter(Boolean).join('\n\n'))}`; teade.textContent = T('avasin'); return; }
  const nupp = vorm.querySelector('[type=submit]'); nupp.disabled = true; teade.textContent = T('saadan');
  try {
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: A.vormivoti, subject: `Veebileht: ${f.teema.value}`, name: f.nimi.value, email: f.epost.value, message: f.sonum.value, ...(pilt && { pilt }) }) });
    if (!r.ok || !(await r.json()).success) throw 0;
    vorm.classList.add('lendas'); teade.textContent = T('saadetud');
    setTimeout(() => { vormipilt = null; vorm.reset(); vorm.classList.remove('lendas'); ehitaVorm(); teade.textContent = T('saadetud'); }, vaikne ? 0 : 1300);
  } catch { teade.textContent = T('viga'); }
  nupp.disabled = false;
});

/* ---------- käivitus ---------- */
const avapilt = A.pildid.find(p => p.kuju === 'avapilt') || jrk[0], avaklipp = A.avaklipp?.klipp ? A.avaklipp : null;
if (avapilt || avaklipp) {
  if (avapilt) $('#algus').dataset.id = avapilt.id;
  let video = null;
  if (avaklipp && !vaikne && !navigator.connection?.saveData) { video = el('video', { muted: true, loop: true, playsInline: true, preload: 'auto', src: JUUR + 'filmid/' + avaklipp.klipp }); video.play().catch(() => {}); }
  Ava.kaivita({ canvas: $('#louend'), img: $('#avapilt'), video, toon: avapilt?.toon || '#0d1114', algus: $('#algus') });
}
if (A.allkiri && !vaikne && !location.hash) {
  let nahtud; try { nahtud = sessionStorage.getItem('veeb-sisse'); sessionStorage.setItem('veeb-sisse', '1'); } catch {}
  if (!nahtud) { const a = el('span', { className: 'allkiri' }), d = el('div', { className: 'sisse' }, a); a.style.webkitMaskImage = a.style.maskImage = `url(${JUUR}pildid/${A.allkiri})`; d.onanimationend = e => { if (e.target === d) d.remove(); }; document.body.append(d); }
}
paigutus();
/* pildi lehelt „Küsi selle pildi kohta“ */
vormipilt = jrk.find(p => p.id === new URLSearchParams(location.search).get('pilt')) || null; ehitaVorm();
if (vormipilt) history.replaceState(null, '', KODU + location.hash);
if (location.hash === '#kirjuta') $('#kirjuta').scrollIntoView({ behavior: 'instant' });
if (!navigator.languages.some(l => /^et/i.test(l)) && keel === 'et') $('#keel').textContent = 'English';
let laius = innerWidth; addEventListener('resize', () => { if (innerWidth !== laius) { laius = innerWidth; const y = scrollY / document.body.scrollHeight; paigutus(); scrollTo({ top: y * document.body.scrollHeight, behavior: 'instant' }); markeeri(true); } keris(); });
keris(); document.fonts.ready.then(() => { laoLemmikud(); document.querySelectorAll('#rada .foto').forEach(f => jalgija.observe(f)); markeeri(true); });
