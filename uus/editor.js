'use strict';
/* =====================================================================
   AVALEHT JA REDAKTOR: mälumängude nimekiri, küsimuste muutmine, seaded,
   kleepimine, ajalugu, mängu ja proovimängu käivitamine, auhall
   ===================================================================== */
const fit = t => t.length < 230 ? ['ok', 'Mahub teleris suure kirjaga'] : t.length < 360 ? ['mid', 'Pikk küsimus: kiri läheb väiksemaks'] : t.length < 480 ? ['mid', 'Väga pikk küsimus: kiri on teleris üsna väike'] : ['bad', 'Liiga pikk, seda on teleris raske lugeda'];
function fmtTime(t) { if (!t) return 'ammu'; const d = new Date(t), n = new Date(), hm = pad2(d.getHours()) + ':' + pad2(d.getMinutes()); const day = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); const diff = (day(n) - day(d)) / 864e5; return diff === 0 ? 'täna ' + hm : diff === 1 ? 'eile ' + hm : `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()} ${hm}`; }

async function startEditor(root) {
  applyTheme({ th: 'joul' });
  document.title = 'Mälumängud';
  root.innerHTML = `<div class="app" id="app"><div class="scr"><p class="muted">Laadin mälumänge…</p></div></div>`;
  const app = $('#app');
  watchConnection('Ühendan uuesti… Muudatused salvestuvad, kui ühendus tuleb.');
  let quizzes = await Lib.ensureSeed(), hall = await Lib.hall().catch(() => []), live = null, liveG = null;
  let cur = null, sel = 0, scr = 'list', pvMode = 'tv', delArm = false, openEd = false, testN = 6, svT = null, lastAct = 'muudatus', burst = { t: 0, act: '' }, ytChk = {};
  const Z = () => quizzes[cur];
  const order = () => Object.values(quizzes).sort((a, b) => (b.edited || 0) - (a.edited || 0));

  /* ---------- kujundus ---------- */
  const tc = z => z.th === 'oma' && z.bgimg ? 't-oma-' + z.id : 't-' + (THEMES[z.th] ? z.th : 'joul');
  const icon = z => iconHTML(z);
  function themeCSS() {
    let c = ''; for (const k in THEMES) c += `.t-${k}{--tbg:${THEMES[k].bg()};--tacc:${THEMES[k].acc};--tpan:${THEMES[k].pan}}\n`;
    Object.values(quizzes).forEach(z => { const u = z.bgimg && MEDIA[z.bgimg] && MEDIA[z.bgimg].tv; if (u) c += `.t-oma-${z.id}{--tbg:linear-gradient(rgba(5,10,8,.55),rgba(5,10,8,.55)),url("${u}") center/cover;--tacc:#d8433a;--tpan:rgba(16,24,22,.95)}\n`; });
    $('#thcss').textContent = c;
  }
  await Promise.all(Object.values(quizzes).filter(z => z.bgimg).map(z => getMedia(z.bgimg, 'tv').catch(() => null)));
  themeCSS();
  const lobbyMini = z => `<div class="mlob"><div class="mlh"><span class="logo tacc">${icon(z)}</span><div><b>${esc(z.title)}</b><small>${esc(z.sub || '')}${z.sub ? ' · ' : ''}${z.qs.length} küsimust</small></div></div><div class="mlb"><div class="mlp c"><i class="qrph"></i><span>Skänni QR-kood ja kirjuta oma nimi</span></div><div class="mlp"><b>Mängijad: 3</b><div class="mch"><span>Mari</span><span>Jaan</span><span>Kati</span></div><span class="mbtn">Alusta mängu →</span></div></div></div>`;

  /* ---------- salvestamine ja ajalugu ---------- */
  const histPath = z => `${LIB}/hist/${z.id}`;
  async function snapshot(z, what) {
    const k = String(Date.now()); await DB.set(`${histPath(z)}/${k}`, { t: Date.now(), what, z: clean(z) });
    const h = (await DB.get(histPath(z))) || {}; const ks = Object.keys(h).sort(); while (ks.length > 10) await DB.remove(`${histPath(z)}/${ks.shift()}`);
  }
  let pre = null, lastSnap = 0;
  function saved() {
    const z = Z(); if (!z) return;
    const t = Date.now();
    const structural = /kustutamine|kleepimine|eemaldamine|lisamine|järjekorra/.test(lastAct);
    if ((t - burst.t > 90000 || burst.act !== lastAct) && pre && pre.id === z.id && (structural || t - lastSnap > 120000)) { snapshot(pre, lastAct); lastSnap = t; }
    pre = clean(z);
    burst = { t, act: lastAct };
    const s = app.querySelector('.saved'); if (s) { s.textContent = 'Salvestan…'; s.classList.add('ing'); }
    clearTimeout(svT);
    svT = setTimeout(async () => { try { await Lib.save(z); const s2 = app.querySelector('.saved'); if (s2) { s2.textContent = '✓ Salvestatud'; s2.classList.remove('ing'); } } catch (e) { say('Salvestamine ebaõnnestus. Kontrolli ühendust.'); } }, 700);
  }
  addEventListener('beforeunload', e => { if (svT && app.querySelector('.saved.ing')) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- avaleht ---------- */
  const hallHTML = () => `<div class="hall"><h2>🏆 Auhall</h2><p class="note" style="margin:-4px 0 2px">Iga päris mängu tulemused salvestuvad siia automaatselt. Proovimänge siia ei salvestata.</p>${hall.length ? hall.map(h => `<div class="hr"><span class="y">${esc(h.y)}</span><img src="${esc(h.w.self || AVU[h.w.av] || AVU.rebane)}" alt=""><div class="w"><b>🥇 ${esc(h.w.name)} · ${h.w.s} punkti</b><span>${esc(h.title)} · ${esc(h.date)} · ${h.n} mängijat</span></div><span class="tp" title="2. ja 3. koht">${[h.p2, h.p3].filter(Boolean).map(x => `<img src="${esc(x.self || AVU[x.av] || AVU.rebane)}" alt="${esc(x.name)}" title="${esc(x.name)}">`).join('')}</span></div>`).join('') : '<p class="empty">Siin on veel tühi. Esimese päris mängu järel tuleb siia võitja.</p>'}</div>`;
  const liveHTML = () => { if (!live || !liveG || !liveG.meta) return ''; const n = Game.players(liveG).length, ph = (liveG.state || {}).phase;
    return `<div class="livec"><button class="b sm endl" data-endlive="${esc(live.code)}">✕ Lõpeta mäng</button><b>${esc(liveG.meta.title)}</b><span class="note">Teleris käib ${liveG.meta.test ? 'proovimäng' : 'mäng'} <b style="color:var(--ink);font:inherit">${esc(live.code)}</b> · ${n} mängijat · ${({ lobby: 'ootevaade', question: 'küsimus käib', grading: 'hindamine', board: 'seis', vote: 'hääletus', voteres: 'hääletuse tulemused', reveal: 'kohtade avamine', credits: 'lõputiitrid' })[ph] || ''}</span>
    <div class="acts"><button class="b p sm" data-pult>🎮 Ava pult</button><button class="b sm" data-tvhere="${esc(live.code)}">📺 Tee sellest teler</button><a class="b sm" href="?g=${esc(live.code)}${DEMO ? '&demo' : ''}" target="_blank" rel="noopener">📱 Mängija vaade</a></div><span class="note" style="font-size:12.5px">Pult on saatejuhi telefon: õige vastus, hindamine ja kõik nupud. Kui teler käivitab uue mängu, leiab pult selle ise üles.</span></div>`; };
  function listView() {
    return `<div class="scr"><div data-live>${liveHTML()}</div><div class="bar"><h2 class="grow" style="font:600 26px 'Playfair Display',serif">Sinu mälumängud</h2></div><div class="qzl">${order().map(z => `<div class="qz"><div class="qzt tset ${tc(z)}"><span class="logo tacc">${icon(z)}</span></div><h3>${esc(z.title)}</h3><p>${z.qs.length} küsimust · ${z.qs.filter(q => q.img).length} pildiga · muudetud ${esc(fmtTime(z.edited))}</p><div class="acts"><button class="b p sm" data-open="${z.id}">✏️ Muuda</button><button class="b sm" data-setq="${z.id}">⚙️ Seaded</button><button class="b sm" data-play="${z.id}">▶ Mängi</button><button class="b sm" data-test="${z.id}">🧪 Mängu proovimine</button></div></div>`).join('')}<button class="qz new" data-newq><span>+</span><b>Uus mälumäng</b><p>Alusta tühjalt lehelt</p></button></div>${hallHTML()}</div>${testModal()}`;
  }
  const TN = ['Mari', 'Jaan', 'Kati', 'Peeter', 'Liis', 'Toomas', 'Ann', 'Rein', 'Kristi', 'Mart'];
  const testChips = () => TN.slice(0, testN).map((n, i) => `<span class="ach" style="font-size:14px"><img src="${AVS[(i + 1) % AVS.length].url}" alt="">Test-${n}</span>`).join('');
  const testModal = () => `<div class="ov" data-ov="test" hidden><div class="md"><h3>🧪 Mängu proovimine <button class="b q sm" data-x>Sulge ✕</button></h3><p class="note">Teler avaneb koos testmängijatega. Nad liituvad ise, vastavad ise (osa õigesti, osa valesti), kasutavad jokkereid, saadavad reaktsioone ja hääletavad.</p><div class="row"><span>Mitu testmängijat</span><div class="seg" data-tn>${[6, 8, 10].map(v => `<button aria-pressed="${testN === v}" data-v="${v}">${v}</button>`).join('')}</div></div><div style="display:flex;flex-wrap:wrap;gap:6px" data-tch>${testChips()}</div><p class="note"><b>Kõik töötab nagu päris mängus:</b> pult, hindamine ja samad vastused koos, jokkerid, paus, pildid ja video, salajane lõpp, hääletus, kohtade avamine ja lõputiitrid. Võid ka ise telefoniga juurde liituda.</p><p class="note">Pärast vajutad teleris „■ Lõpeta proov“ ja testmängijad kustuvad. Auhalli proovimängu ei salvestata.</p><button class="b p" data-tgo>Alusta proovi →</button></div></div>`;

  /* ---------- redaktor ---------- */
  function cardHTML(q, i, n) {
    const b = [q.yt ? '<span class="pic">🎬 video</span>' : '', q.h ? '<span>💡 vihje</span>' : '', q.e ? '<span>💬 selgitus</span>' : '', q.img ? `<span class="pic">🖼 pilt</span>` : '', q.n ? '<span>📝 märkus</span>' : ''].join('');
    return `<div class="qc${i === sel ? ' sel' : ''}" draggable="true" data-i="${i}" tabindex="0"><span class="grip" title="Lohista">⋮⋮</span><span class="qn">${i + 1}</span><div><p class="qt">${esc(q.q) || '<i class="note">Tühi küsimus</i>'}</p><p class="qa">✓ ${esc(q.a) || '–'}</p>${b ? `<div class="bd">${b}</div>` : ''}</div><div class="mv"><button class="mvb" data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Liiguta üles">▲</button><button class="mvb" data-dn="${i}" ${i === n - 1 ? 'disabled' : ''} aria-label="Liiguta alla">▼</button></div></div>`;
  }
  const VID = q => `<div class="vid"><div class="vpl"></div><span class="yt">▶ YouTube</span><div class="vbar"><i style="width:38%"></i></div><span class="vt">${esc(q.ys || '0:00')} – ${esc(q.ye || 'lõpp')}</span></div>`;
  const ytInfo = q => { if (!q.yt) return 'Video pole lisatud'; const id = ytId(q.yt); if (!id) return '<b>⚠ See ei näe välja nagu YouTube\'i link</b>'; const c = ytChk[id];
    const play = `mängib ${esc(q.ys || '0:00')} – ${esc(q.ye || 'lõpuni')} · vastamise aeg algab pärast videot`;
    if (!c || c === 'wait') return '<b style="color:var(--gold)">⏳ Kontrollin, kas video mängib teistel lehtedel…</b>';
    if (c === 'blocked') return '<span class="chg" style="color:#ffb0a5;background:rgba(216,67,58,.12);border-color:rgba(216,67,58,.5);display:block">⚠ Selle video omanik ei luba seda teistel lehtedel näidata, teler jääks mustaks. Vali teine video.</span>';
    if (c === 'missing') return '<b style="color:#ffb0a5">⚠ Videot ei leitud. Kas link on õige ja video on „Varjatud“ (mitte „Privaatne“)?</b>';
    if (c === 'unknown') return `<b style="color:var(--gold)">Videot ei saanud kontrollida</b> · ${play}`;
    return `<b style="color:var(--acc2)">✓ Video kontrollitud, mängib teleris</b> · ${play}`; };
  function ytCheck(q) { const id = ytId(q.yt); if (!id || ytChk[id]) return; ytChk[id] = 'wait'; checkYT(id).then(r => { ytChk[id] = r; const y = app.querySelector('[data-ytinfo]'); const cq = Z() && Z().qs[sel]; if (y && cq && ytId(cq.yt) === id) y.innerHTML = ytInfo(cq); }); }
  const imgHTML = (q, sz = 'tv') => q.img ? `<img data-mid="${esc(q.img)}" data-sz="${sz}" alt="Küsimuse pilt">` : '';
  /* eelvaates sama pilt, mida mängija alguses näeb */
  const pvImg = (q, sz) => LVP.includes(q.pos) && q.bl ? imgHTML({ img: q.bl[0] }) : imgHTML(q, sz);
  function pvHTML(q, i) {
    const z = Z();
    if (pvMode === 'tv' && q.yt) return `<div class="mtv tset ${tc(z)}"><div class="in2" style="gap:1.4cqw"><div class="vtop"><span class="tg">Küsimus <b>${i + 1}</b> / ${z.qs.length}</span><p>${esc(q.q)}</p></div>${VID(q)}</div></div>`;
    if (pvMode === 'tv') { const im = q.img && q.pos !== 'expl'; return `<div class="mtv tset ${tc(z)}"><div class="in2">${im ? `<div class="qbl"${isOrd(q) ? ' data-max="60"' : ''}><div class="qbl-l"><div class="trow"><span class="tg">Küsimus <b>${i + 1}</b> / ${z.qs.length}</span></div><div class="mq ${qsize(q.q)}">${esc(q.q)}${q.h ? `<span class="hint"><b>Vihje:</b> ${esc(q.h)}</span>` : ''}</div><div></div></div><div class="blurw">${pvImg(q)}</div></div>` : `<span class="tg">Küsimus <b>${i + 1}</b> / ${z.qs.length}</span>`}${im ? '' : `<div class="mq ${qsize(q.q)}">${esc(q.q)}${q.h ? `<span class="hint"><b>Vihje:</b> ${esc(q.h)}</span>` : ''}</div>`}</div></div>`; }
    if (pvMode === 'phone') return `<div class="mph tset ${tc(z)}"><span class="tg" style="font-size:11px">Küsimus <b>${i + 1}</b> / ${z.qs.length}</span><p class="pq" style="font-size:16px">${esc(q.q)}</p>${q.yt ? '<p class="hint" style="color:var(--ink)">🎬 Vaata telerit, seal mängib video</p>' : ''}${q.img && q.pos !== 'expl' ? `<div class="pvpic">${pvImg(q, 'ph')}</div>` : ''}${q.h ? `<p class="hint"><b>Vihje:</b> ${esc(q.h)}</p>` : ''}${z.jok ? '<div class="jk">🎄 Kasuta jokkerit sellel küsimusel</div>' : ''}<div class="box"><b>Sinu vastus</b><div class="ta"></div><div class="btn">Saada vastus</div></div></div>`;
    return `<div class="mtv tset ${tc(z)}"><div class="in2" style="font-size:1.2cqw"><span class="tg" style="align-self:flex-start">Küsimus <b>${i + 1}</b> / ${z.qs.length}</span><div class="rvs go">${REVEAL.html(REVEAL.style(i, z.qs.length), mainAns(q.a) || '–', i + 1, (q.e || '').trim())}</div></div></div>${q.e ? '' : '<p class="note" style="text-align:center">Selgitust pole lisatud.</p>'}${q.img && q.pos !== 'q' ? `<p class="note">Pilt tuleb järgmisel lehel, kus on mängijate vastused:</p><div class="pvpic pvaf">${imgHTML(q)}</div>` : ''}`;
  }
  function edPanel() {
    const z = Z(), q = z.qs[sel]; if (!q) return '<div class="pnl"><p class="note">Vali vasakult küsimus.</p></div>'; const [fc, fm] = fit(q.q);
    return `<div class="pnl"><h3><span>Küsimus ${sel + 1}</span><button class="b sm closeed" data-closeed>← Nimekirja</button></h3>
    <label class="f">Küsimus<textarea class="in" rows="5" data-f="q">${esc(q.q)}</textarea><span class="cnt"><span data-len>${q.q.length}</span> tähemärki · <span class="fitmsg ${fc}" data-fit>${fm}</span></span></label>
    <div class="seg" data-qtyp><button aria-pressed="${!isOrd(q)}" data-qt="n">✏️ Tavaline küsimus</button><button aria-pressed="${isOrd(q)}" data-qt="ord">🔢 Reasta 4 asja</button></div>
    ${isOrd(q) ? `<div class="f ordf"><b style="font-size:15px">Õige järjekord</b><small>Kirjuta küsimusse, mille järgi reastatakse, näiteks „Reasta telemastid kõrgeimast madalaimani“ või „Pane sündmused toimumise järjekorda“. Siia kirjuta 4 asja õiges järjekorras. Väärtus (aasta, kõrgus vms) ei ole kohustuslik: mängijad seda ei näe, see näidatakse koos õige vastusega. Mängijad näevad asju segamini ja teleris ning telefonis on kirjas: „${ORD_INFO}“</small>
      ${q.ord.map((o, k) => `<div class="ordr"><span class="n">${k + 1}.</span><input class="in" data-of="${k}" value="${esc(o.t || '')}" placeholder="${['Esimene', 'Teine', 'Kolmas', 'Neljas'][k]}" maxlength="80"><input class="in yr" data-oy="${k}" value="${esc(o.y || '')}" placeholder="Väärtus" maxlength="20"></div>`).join('')}
      <span class="cnt">Õige vastus: <b data-orda>${esc(ordA(q))}</b></span></div>`
    : `<label class="f">Õige vastus<small>Mängijad näevad seda alles pärast vastamist</small><input class="in" data-f="a" value="${esc(q.a)}"></label>`}
    <div class="two"><label class="f">Vihje<small>Valikuline, näidatakse küsimuse all</small><input class="in" data-f="h" value="${esc(q.h || '')}" placeholder="Vihjet pole"></label>
    <label class="f">Märkus sulle<small>Näed ainult sina pultis</small><input class="in" data-f="n" value="${esc(q.n || '')}" placeholder="Näiteks: mõlemad peavad olema õiged"></label></div>
    <label class="f">Selgitus<small>Näidatakse ainult teleris, kohe õige vastuse all</small><textarea class="in" rows="3" data-f="e" placeholder="Huvitav lisainfo vastuse kohta">${esc(q.e || '')}</textarea></label>
    <div class="f" style="display:grid;gap:8px"><b style="font-size:15px">Pilt</b>${q.img ? `<div class="pic">${imgHTML(q)}<div style="display:grid;gap:8px"><div class="seg" data-pos><button aria-pressed="${q.pos === 'q'}" data-p="q">Küsimuse juures</button><button aria-pressed="${q.pos === 'expl'}" data-p="expl">Vastuse juures</button>${isOrd(q) ? '' : `<button aria-pressed="${q.pos === 'blur'}" data-p="blur">🔍 Hägune, teravneb puldist</button><button aria-pressed="${q.pos === 'tiles'}" data-p="tiles">🟩 Ruutude all, avad puldist</button><button aria-pressed="${q.pos === 'zoom'}" data-p="zoom">🔎 Suumitud, suumid puldist välja</button>`}</div><button class="b q sm" data-rmimg>Eemalda pilt</button></div></div>` : `<label class="drop">📷 Lisa pilt telefonist või arvutist<input type="file" accept="image/*" data-file hidden></label>`}${q.img && q.pos === 'zoom' ? `<div class="zwrap"><div class="zpick" title="Koputa kohta, kust suum algab"><img data-mid="${esc(q.img)}" data-sz="tv" alt="Vali suumi alguskoht"><i class="zdot" style="left:${((q.zc || [.5, .5])[0] * 100).toFixed(1)}%;top:${((q.zc || [.5, .5])[1] * 100).toFixed(1)}%"></i></div><div class="zprev"><small>1. aste: nii näevad mängijad algul</small>${q.bl && q.blm === 'zoom' ? `<img data-mid="${esc(q.bl[0])}" data-sz="tv" alt="">` : '<span class="muted small">Teen…</span>'}</div></div>` : ''}<span class="cnt" data-imginfo>${q.img && q.pos === 'zoom' ? (lvHas(q) ? '🔎 Koputa suurel pildil kohta, kust suum algab. Mängu ajal suumid puldist 5 astmega välja, kuni kogu pilt on näha. Õige vastus annab 5 p (1. aste) kuni 1 p (kogu pilt).' : 'Teen suumitud pilte…') : q.img && q.pos === 'tiles' ? (lvOK(q) ? `🟩 Pilt on ${q.tg[0] * q.tg[1]} ruudu all. Mängu ajal näed puldis pilti ruutudega ja koputad ise, milline ruut avaneb. Õige vastus annab 5 p (0–2 ruutu lahti) kuni 1 p (kogu pilt lahti).` : 'Teen ruute…') : q.img && q.pos === 'blur' ? (q.bl && q.bl.length === 4 ? '🔍 Hägune pilt: algul väga udune, sina teed puldist 5 astmega teravamaks. Telefonid saavad ainult lubatud astme pildi. Õige vastus annab 5 p (1. aste) kuni 1 p (terav pilt).' : 'Teen häguseid pilte…') : q.img ? 'Pildist on kaks suurust: teler 1920 px, telefonid 1280 px. „Vastuse juures“ ei reeda pilt vastust.' : 'Redaktor teeb igast pildist kaks suurust: telerile full HD (1920 px) ja telefonidele 1280 px'}</span></div>
    <div style="display:grid;gap:8px"><b style="font-size:15px">Video (YouTube)</b><span class="cnt" style="margin-top:-4px">Lae video YouTube'i nähtavusega „Varjatud“ ja kleebi siia link. Video näidatakse ainult teleris, küsimus jääb ülaserva.</span>
    <input class="in" data-f="yt" placeholder="https://youtu.be/..." value="${esc(q.yt || '')}" inputmode="url">
    <div class="two"><label class="f" style="font-size:14px">Algus<input class="in" data-f="ys" placeholder="0:00" value="${esc(q.ys || '')}"></label><label class="f" style="font-size:14px">Lõpp<input class="in" data-f="ye" placeholder="video lõpuni" value="${esc(q.ye || '')}"></label></div>
    <span class="cnt" data-ytinfo>${ytInfo(q)}</span></div>
    <div style="display:grid;gap:10px"><div class="pvh"><h4>Eelvaade</h4><div class="seg" data-pv><button aria-pressed="${pvMode === 'tv'}" data-m="tv">📺 Teler</button><button aria-pressed="${pvMode === 'phone'}" data-m="phone">📱 Telefon</button><button aria-pressed="${pvMode === 'ex'}" data-m="ex">💬 Pärast vastamist</button></div></div><div data-pvbox>${pvHTML(q, sel)}</div></div>
    <div class="foot"><button class="b ${delArm ? 'warn' : 'q'}" data-del>${delArm ? 'Kindel? Vajuta uuesti' : '🗑 Kustuta küsimus'}</button></div></div>`;
  }
  const statsLine = z => `${z.qs.length} küsimust · ${z.qs.filter(q => q.img).length} pildiga · ${z.qs.filter(q => q.e).length} selgitusega · ${z.time ? z.time + ' s vastamiseks' : 'ilma ajata'} · ${z.jok} ${z.jok === 1 ? 'joker' : 'jokkerit'}`;
  function quizView() {
    const z = Z();
    return `<div class="scr"><div class="bar stk"><button class="b q sm" data-back>← Mälumängud</button><span class="logo barlogo tacc ${tc(z)}" data-barlogo>${icon(z)}</span><div class="grow"><input class="ttlin" data-title value="${esc(z.title)}" aria-label="Mälumängu nimi"></div><span class="saved">✓ Salvestatud</span><button class="b sm" data-hist>🕘 Ajalugu</button><button class="b sm" data-set>⚙️ Seaded</button><button class="b sm" data-paste>📋 Kleebi küsimusi</button><button class="b p sm" data-play="${z.id}">▶ Mängi</button></div>
    <p class="stats">${statsLine(z)}</p>
    <div class="ed"><div class="ql" data-ql>${z.qs.map((q, i) => cardHTML(q, i, z.qs.length)).join('')}<button class="b addq" data-add>+ Lisa küsimus</button></div><div data-edp>${edPanel()}</div></div></div>
    ${setModal()}${pasteModal()}${histModal()}`;
  }
  const histModal = () => `<div class="ov" data-ov="hist" hidden><div class="md"><h3>🕘 Muudatuste ajalugu <button class="b q sm" data-x>Sulge ✕</button></h3><p class="note">Muutmise käigus jääb eelmine seis automaatselt alles, viimased 10. Sina ei pea midagi salvestama. Kui midagi kaob kogemata, vali, millise aja seisu tagasi tahad.</p><div class="pm" data-hl><p class="note">Laadin…</p></div><p class="note" style="font-size:13px">Taastamisel jääb ka praegune seis ajalukku alles, nii et midagi ei lähe kaduma.</p></div></div>`;
  let HIST = [];
  async function loadHist() {
    const z = Z(), h = (await DB.get(histPath(z))) || {}; HIST = Object.entries(h).map(([k, v]) => ({ k, ...v })).sort((a, b) => b.t - a.t);
    const hl = app.querySelector('[data-hl]'); if (!hl) return;
    hl.innerHTML = `<div class="pmr" style="grid-template-columns:minmax(0,1fr) auto"><span class="nm">Praegune seis<small>${esc(fmtTime(z.edited))}</small></span><span class="note" style="font-size:12px">praegu</span></div>` + (HIST.length ? HIST.map((x, i) => `<div class="pmr" style="grid-template-columns:minmax(0,1fr) auto"><span class="nm">${esc(fmtTime(x.t))}<small>enne: ${esc(x.what || 'muudatus')} · ${normQuiz(x.z).qs.length} küsimust</small></span><button class="b sm" data-rest="${i}">↺ Taasta</button></div>`).join('') : '<p class="note">Varasemaid seise veel pole. Need tekivad muutmise käigus.</p>');
  }
  function setModal() {
    const z = Z(), h = Math.max(1, Math.floor(z.qs.length * z.pub / 100));
    return `<div class="ov" data-ov="set" hidden><div class="md"><h3>Seaded <button class="b q sm" data-x>Sulge ✕</button></h3>
    <label class="f">Pealkiri<input class="in" data-s="title" value="${esc(z.title)}"></label>
    <label class="f">Alapealkiri<input class="in" data-s="sub" value="${esc(z.sub)}"></label>
    <label class="f">Saatejuhi nimi<small>Tuleb lõputiitritesse</small><input class="in" data-s="host" value="${esc(z.host || '')}" placeholder="Sinu nimi" maxlength="30"></label>
    <div style="display:grid;gap:10px"><b>Kujundus</b>
      <div style="display:grid;gap:6px"><span class="note">Taust</span><div class="sw">${Object.entries(THEMES).map(([k, t]) => `<button aria-pressed="${z.th === k}" data-th="${k}"><i class="th tset t-${k}"></i><span>${t.n}</span></button>`).join('')}${z.bgimg ? `<button aria-pressed="${z.th === 'oma'}" data-th="oma"><i class="th tset t-oma-${z.id}"></i><span>Oma pilt</span></button>` : ''}</div>
      <label class="upl">📷 ${z.bgimg ? 'Vaheta oma taustapilti' : 'Lae oma taustapilt'}<input type="file" accept="image/*" data-bgfile></label></div>
      <div style="display:grid;gap:6px"><span class="note">Ikoon</span><div class="ic">${Object.keys(ICONS).map(k => `<button class="tacc ${tc(z)}" aria-pressed="${z.ic === k}" data-ic="${k}" aria-label="${ICN[k]}" title="${ICN[k]}">${ICONS[k]}</button>`).join('')}${z.icimg ? `<button class="tacc ${tc(z)}" aria-pressed="${z.ic === 'oma'}" data-ic="oma" aria-label="Oma pilt"><img src="${esc(z.icimg)}" alt=""></button>` : ''}<label class="upl">📷 ${z.icimg ? 'Vaheta' : 'Oma pilt'}<input type="file" accept="image/*" data-icfile></label></div></div>
      <div style="display:grid;gap:6px"><span class="note">Nii näeb teleri avaleht välja</span><div class="mtv tset ${tc(z)}" data-lob>${lobbyMini(z)}</div></div>
    </div>
    <div class="row"><span>Vastamise aeg</span><div class="seg" data-time>${TIMES.map(([v, t]) => `<button aria-pressed="${z.time === v}" data-v="${v}">${t}</button>`).join('')}</div></div>
    <div class="row"><span>Jokkereid mängija kohta<small>Joker teeb ühe küsimuse punktid topelt</small></span><div class="seg" data-jok>${[0, 1, 2, 3, 4, 5].map(v => `<button aria-pressed="${z.jok === v}" data-v="${v}">${v}</button>`).join('')}</div></div>
    <label class="f">Avalik edetabel: <span data-pubt>${z.pub === 100 ? 'kogu mängu ajal' : `esimesed ${z.pub}% mängust (salajaseks pärast ${h}. küsimust)`}</span><input type="range" min="50" max="100" step="5" value="${z.pub}" data-pub></label>
    
    <button class="b p" data-x>Valmis</button></div></div>`;
  }
  function refreshSet() {
    const o = app.querySelector('[data-ov=set]'); if (!o) return; const st = o.scrollTop, hid = o.hidden, t = document.createElement('div'); t.innerHTML = setModal(); const n = t.firstElementChild; n.hidden = hid; o.replaceWith(n); n.scrollTop = st;
    const bl = app.querySelector('[data-barlogo]'); if (bl) { const z = Z(); bl.className = 'logo barlogo tacc ' + tc(z); bl.innerHTML = icon(z); } refreshEd();
  }
  const pasteModal = () => `<div class="ov" data-ov="paste" hidden><div class="md"><h3>Kleebi küsimusi <button class="b q sm" data-x>Sulge ✕</button></h3>
    <p class="note">Kleebi siia küsimused, mille saad minult või kirjutad ise. Iga küsimus algab <b>K:</b> reaga, küsimuste vahel on tühi rida.</p>
    <pre class="fmt">K: Mis linnas elasid 1913. aastal korraga Hitler, Stalin ja Freud?
V: Viin
H: vihje (pole kohustuslik)
S: selgitus (pole kohustuslik)
M: märkus sulle (pole kohustuslik)</pre>
    <textarea class="in" rows="8" data-pt placeholder="Kleebi küsimused siia"></textarea>
    <div class="row"><span class="found" data-ptc>Leitud 0 küsimust</span><button class="b p" data-ptadd disabled>Lisa küsimused lõppu</button></div></div></div>`;
  function parse(t) { const out = []; let c = null; t.split(/\r?\n/).forEach(l => { const m = l.match(/^\s*([KVHSM])\s*[:.)-]\s*(.*)$/i); if (!m) { if (c && l.trim() && c._l) c[c._l] += ' ' + l.trim(); return; } const k = m[1].toUpperCase(), v = m[2].trim(); if (k === 'K') { c = Object.assign(blankQ(), { q: v, _l: 'q' }); out.push(c); } else if (c) { const f = { V: 'a', H: 'h', S: 'e', M: 'n' }[k]; c[f] = v; c._l = f; } }); out.forEach(x => delete x._l); return out; }

  /* ---------- joonistamine ---------- */
  function hydrate() { app.querySelectorAll('img[data-mid]:not([src])').forEach(async im => { const u = await getMedia(im.dataset.mid, im.dataset.sz || 'tv'); if (u) im.src = u; }); }
  const obs = new MutationObserver(() => { hydrate(); const p = app.querySelector('.pnl'); if (!p) return; const ov = getComputedStyle(p).position; const h = (ov === 'fixed' || ov === 'absolute') && !openEd; if (p.hidden !== h) p.hidden = h; });
  obs.observe(app, { childList: true, subtree: true });
  function render() { app.innerHTML = scr === 'list' ? listView() : quizView(); bindDrag(); window.scrollTo(0, 0); }
  /* paneel joonistatakse uuesti, aga pooleli kirjutamine jätkub samast kohast */
  function refreshEd() { const p = app.querySelector('[data-edp]'), f = document.activeElement, fk = p && p.contains(f) && ['f', 'of', 'oy'].find(k => f.dataset[k] != null), fs = fk && `[data-${fk}="${f.dataset[fk]}"]`, fp = fk && [f.selectionStart, f.selectionEnd], fq = p && p._q;
    if (p) { p.innerHTML = edPanel(); p._q = sel; } if (fk && fq === sel) { const n = p.querySelector(fs); if (n) { n.focus({ preventScroll: true }); try { n.setSelectionRange(...fp); } catch (e) {} } } const q = Z() && Z().qs[sel]; if (q && q.yt) ytCheck(q); }
  function refreshList() { const z = Z(), l = app.querySelector('[data-ql]'); if (!l) return; l.innerHTML = z.qs.map((q, i) => cardHTML(q, i, z.qs.length)).join('') + '<button class="b addq" data-add>+ Lisa küsimus</button>'; const st = app.querySelector('.stats'); if (st) st.textContent = statsLine(z); bindDrag(); }
  function refreshCard(i = sel) { const z = Z(), c = app.querySelector(`.qc[data-i="${i}"]`); if (c && z && z.qs[i]) { const t = document.createElement('div'); t.innerHTML = cardHTML(z.qs[i], i, z.qs.length); c.replaceWith(t.firstChild); bindDrag(); } }
  const isOv = () => { const p = app.querySelector('.pnl'); return !!p && ['fixed', 'absolute'].includes(getComputedStyle(p).position); };
  function select(i) { sel = i; delArm = false; openEd = true; app.querySelectorAll('.qc').forEach(c => c.classList.toggle('sel', +c.dataset.i === i)); refreshEd(); if (isOv()) window.scrollTo(0, 0); }
  function move(a, b) { const z = Z(); if (b < 0 || b >= z.qs.length) return; lastAct = 'järjekorra muutmine'; const [x] = z.qs.splice(a, 1); z.qs.splice(b, 0, x); if (sel === a) sel = b; else if (a < sel && b >= sel) sel--; else if (a > sel && b <= sel) sel++; refreshList(); refreshEd(); saved(); }
  let dragI = null;
  function bindDrag() { app.querySelectorAll('.qc').forEach(c => { c.ondragstart = e => { dragI = +c.dataset.i; c.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', 'x'); } catch (_) {} }; c.ondragend = () => { c.classList.remove('drag'); app.querySelectorAll('.over').forEach(o => o.classList.remove('over')); }; c.ondragover = e => { e.preventDefault(); c.classList.add('over'); }; c.ondragleave = () => c.classList.remove('over'); c.ondrop = e => { e.preventDefault(); const t = +c.dataset.i; if (dragI != null && dragI !== t) move(dragI, t); dragI = null; }; }); }
  const closeOv = () => app.querySelectorAll('.ov').forEach(o => o.hidden = true);
  function openQuiz(id, ed) { cur = id; sel = 0; scr = 'quiz'; openEd = !!ed; pre = clean(Z()); burst = { t: 0, act: '' }; lastSnap = 0; render(); freshZoom(); }
  async function play(id, test) {
    const z = quizzes[id];
    /* teises arvutis käiv päris mäng ei tohi kogemata katkeda: uus mäng viiks puldi endaga kaasa */
    const s = liveG && liveG.meta && !liveG.meta.test && liveG.state, np = s ? Game.players(liveG).length : 0;
    if (np && s.phase !== 'credits' && (s.phase !== 'lobby' || np > 1) && !confirm(`Praegu juba käib mäng ${live.code} (${np} mängijat). Uus mäng viib puldi endaga kaasa ja mängijad peavad uuesti liituma.\n\nKui tahad käivat mängu siin ekraanil jätkata, vajuta „Loobu“ ja siis „📺 Tee sellest teler“.\n\nKas alustan ikkagi uut mängu?`)) return;
    for (const [i, q] of z.qs.entries()) { if (!q.q.trim()) continue; /* poolikud küsimused rikuksid mängu: ütleme enne alustamist */
      if (isOrd(q)) { const t = q.ord.map(o => norm(o.t)); if (t.includes('') || new Set(t).size < t.length) { say(`Küsimus ${i + 1}: reastamisel ${t.includes('') ? 'on mõni asi kirjutamata' : 'on kaks ühesugust asja'}. Paranda see enne mängu.`, 6000); return; } }
      else if (q.img && LVP.includes(q.pos) && !lvOK(q)) { say(`Küsimus ${i + 1}: teen pilti valmis…`, 20000); await makeBlur(q); if (!lvHas(q)) { say(`Küsimuse ${i + 1} pilti ei saanud valmis teha. Kontrolli ühendust ja proovi uuesti.`, 6000); return; } await Lib.save(z); } }
    if (!z.qs.filter(q => q.q.trim()).length) { say('Selles mälumängus pole veel küsimusi.'); return; }
    if (svT) { clearTimeout(svT); await Lib.save(Z() || z); }
    const zz = normQuiz(clean(z)); zz.qs = zz.qs.filter(q => q.q.trim());
    say(test ? 'Avan proovimängu…' : 'Avan teleri…');
    const code = await createGame(zz, test || 0); LS.set('mm-tv', code); go('tv');
  }

  app.addEventListener('load', e => { const m = e.target.closest('.mtv'); if (m) fitPic(m); }, true); addEventListener('resize', () => { const m = app.querySelector('.mtv'); if (m) fitPic(m); });
  app.addEventListener('click', async e => {
    if (e.target.classList.contains('ov')) { closeOv(); return; }
    const zp = e.target.closest('.zpick');
    if (zp) { const q = Z().qs[sel], r = zp.getBoundingClientRect(); q.zc = [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))].map(v => Math.round(v * 1000) / 1000);
      q.bl = null; lastAct = 'suumi alguskoht'; refreshEd(); saved(); makeBlur(q); return; }
    const t = e.target.closest('button,[data-i],.qz.new'); if (!t) return; const d = t.dataset;
    if (d.pult != null) { go('pult'); return; }
    if (d.tvhere) { LS.set('mm-tv', d.tvhere); go('tv'); return; }
    if (d.endlive) { if (!confirm('Lõpetan mängu ' + d.endlive + '? Mängijad ei saa sellega enam jätkata.')) return; const c = d.endlive; await Lib.drop(c); const lv = await Lib.live(); if (lv && lv.code === c) await DB.remove(`${LIB}/live`); if (LS.get('mm-tv') === c) LS.del('mm-tv'); return; }
    if (d.open) { openQuiz(d.open, false); return; }
    if (d.setq) { openQuiz(d.setq, false); app.querySelector('[data-ov=set]').hidden = false; return; }
    if (d.test) { cur = d.test; app.querySelector('[data-ov=test]').hidden = false; return; }
    if (d.tgo != null) { closeOv(); play(cur, testN); return; }
    if (t.closest('[data-tn]')) { testN = +d.v; t.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === t)); app.querySelector('[data-tch]').innerHTML = testChips(); return; }
    if (d.play) { play(d.play, 0); return; }
    if (t.matches('.qz.new')) { const id = 'q' + rid(8).toLowerCase(); quizzes[id] = normQuiz({ id, th: 'klass', ic: 'kysi', title: 'Uus mälumäng', qs: [blankQ()] }); await Lib.save(quizzes[id]); themeCSS(); openQuiz(id, true); return; }
    if (d.back != null) { if (svT) { clearTimeout(svT); svT = null; await Lib.save(Z()); } scr = 'list'; render(); return; }
    if (d.up != null) { e.stopPropagation(); move(+d.up, +d.up - 1); return; }
    if (d.dn != null) { e.stopPropagation(); move(+d.dn, +d.dn + 1); return; }
    if (t.matches('.qc')) { select(+d.i); return; }
    if (d.add != null) { lastAct = 'küsimuse lisamine'; const z = Z(); z.qs.push(blankQ()); sel = z.qs.length - 1; openEd = true; refreshList(); refreshEd(); saved(); const ta = app.querySelector('[data-f=q]'); ta && ta.focus(); return; }
    if (d.closeed != null) { openEd = false; refreshEd(); const c = app.querySelector(`.qc[data-i="${sel}"]`); c && c.scrollIntoView({ block: 'center' }); return; }
    if (d.del != null) { if (!delArm) { delArm = true; refreshEd(); return; } lastAct = 'küsimuse ' + (sel + 1) + ' kustutamine'; const z = Z(); z.qs.splice(sel, 1); if (!z.qs.length) z.qs.push(blankQ()); sel = Math.min(sel, z.qs.length - 1); delArm = false; refreshList(); refreshEd(); saved(); say('Küsimus kustutatud. Ajaloost saad selle tagasi.'); return; }
    if (d.qt) { const q = Z().qs[sel]; lastAct = 'küsimuse tüüp';
      if (d.qt === 'ord') { if (!isOrd(q)) { q.ord = Array.from({ length: ORD_N }, () => ({ t: '', y: '' })); q.a = ordA(q); if (LVP.includes(q.pos)) q.pos = 'q'; } }
      else if (isOrd(q)) { q.ord = null; q.a = ''; }
      refreshEd(); refreshCard(); saved(); return; }
    if (d.m) { pvMode = d.m; refreshEd(); return; }
    if (d.p) { lastAct = 'pildi asukoht'; const q = Z().qs[sel]; q.pos = d.p; refreshEd(); refreshCard(); saved(); if ((d.p === 'blur' || d.p === 'tiles' || d.p === 'zoom') && !lvOK(q)) makeBlur(q); return; }
    if (d.rmimg != null) { lastAct = 'pildi eemaldamine'; Z().qs[sel].img = ''; Z().qs[sel].bl = null; refreshEd(); refreshCard(); saved(); return; }
    if (d.hist != null) { app.querySelector('[data-ov=hist]').hidden = false; loadHist(); return; }
    if (d.rest != null) { const h = HIST[+d.rest]; if (!h) return; const z = Z(); await snapshot(z, 'taastamine'); const nz = normQuiz(clean(h.z)); nz.id = z.id; quizzes[z.id] = nz; await Lib.save(nz); pre = clean(nz); closeOv(); sel = 0; render(); say(`Taastatud seis „${fmtTime(h.t)}“. Praegune seis jäi ka ajalukku alles.`); return; }
    if (d.set != null) { app.querySelector('[data-ov=set]').hidden = false; return; }
    if (d.paste != null) { app.querySelector('[data-ov=paste]').hidden = false; app.querySelector('[data-pt]').focus(); return; }
    if (d.x != null) { closeOv(); return; }
    if (d.th) { lastAct = 'taust'; Z().th = d.th; refreshSet(); saved(); return; }
    if (d.ic) { lastAct = 'ikoon'; Z().ic = d.ic; refreshSet(); saved(); return; }
    if (t.closest('[data-time]')) { lastAct = 'vastamise aeg'; Z().time = +d.v; t.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === t)); refreshList(); saved(); return; }
    if (t.closest('[data-jok]')) { lastAct = 'jokkerid'; Z().jok = +d.v; t.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === t)); refreshList(); refreshEd(); saved(); return; }
    if (d.snd != null) { lastAct = 'helid'; const z = Z(); z.snd = z.snd === false; t.setAttribute('aria-checked', z.snd); saved(); return; }
    if (d.ptadd != null) { lastAct = 'küsimuste kleepimine'; const v = parse(app.querySelector('[data-pt]').value); if (!v.length) return; const z = Z(); if (z.qs.length === 1 && !z.qs[0].q && !z.qs[0].a) z.qs = []; z.qs.push(...v); sel = z.qs.length - v.length; closeOv(); app.querySelector('[data-pt]').value = ''; refreshList(); refreshEd(); saved(); say(`${v.length} küsimust lisatud lõppu.`); return; }
  });
  app.addEventListener('keydown', e => { const c = e.target.closest('.qc'); if (c && (e.key === 'Enter' || e.key === ' ') && e.target === c) { e.preventDefault(); select(+c.dataset.i); } });
  app.addEventListener('input', e => {
    const t = e.target, d = t.dataset, z = Z(); if (!z && d.pt == null) return;
    if (d.of != null || d.oy != null) { lastAct = 'küsimuse ' + (sel + 1) + ' muutmine'; const q = z.qs[sel]; if (!isOrd(q)) return; const k = +(d.of ?? d.oy);
      q.ord[k][d.of != null ? 't' : 'y'] = t.value; q.a = ordA(q); const oa = app.querySelector('[data-orda]'); if (oa) oa.textContent = q.a;
      app.querySelector('[data-pvbox]').innerHTML = pvHTML(q, sel); refreshCard(); saved(); return; }
    if (d.f) { lastAct = 'küsimuse ' + (sel + 1) + ' muutmine'; const q = z.qs[sel]; q[d.f] = t.value;
      if (d.f === 'q') { app.querySelector('[data-len]').textContent = t.value.length; const [fc, fm] = fit(t.value), f = app.querySelector('[data-fit]'); f.className = 'fitmsg ' + fc; f.textContent = fm; }
      app.querySelector('[data-pvbox]').innerHTML = pvHTML(q, sel); if (['q', 'a', 'h', 'e', 'n', 'yt'].includes(d.f)) refreshCard();
      if (['yt', 'ys', 'ye'].includes(d.f)) { const yi = app.querySelector('[data-ytinfo]'); if (yi) yi.innerHTML = ytInfo(q); ytCheck(q); }
      saved(); return; }
    if (d.title != null) { lastAct = 'pealkiri'; z.title = t.value; const s = app.querySelector('[data-s=title]'); if (s) s.value = t.value; saved(); return; }
    if (d.s) { lastAct = d.s === 'host' ? 'saatejuhi nimi' : 'pealkiri'; z[d.s] = t.value; if (d.s === 'title') app.querySelector('[data-title]').value = t.value; const lb = app.querySelector('[data-lob]'); if (lb) lb.innerHTML = lobbyMini(z); saved(); return; }
    if (d.pub != null) { lastAct = 'avalik edetabel'; z.pub = +t.value; const h = Math.max(1, Math.floor(z.qs.length * z.pub / 100)); app.querySelector('[data-pubt]').textContent = z.pub === 100 ? 'kogu mängu ajal' : `esimesed ${z.pub}% mängust (salajaseks pärast ${h}. küsimust)`; saved(); return; }
    if (d.pt != null) { const n = parse(t.value).length; app.querySelector('[data-ptc]').textContent = `Leitud ${n} küsimust`; app.querySelector('[data-ptadd]').disabled = !n; return; }
  });
  app.addEventListener('change', async e => {
    const t = e.target; if (!t.files || !t.files[0]) return; const z = Z(), f = t.files[0];
    try {
      if (t.matches('[data-bgfile]')) { lastAct = 'taustapilt'; const r = await resizeFile(f, 1920, false, .8), id = 'm' + rid(10).toLowerCase(); await DB.set(`${LIB}/media/${id}`, { tv: r.url }); MEDIA[id] = { tv: r.url }; z.bgimg = id; z.th = 'oma'; themeCSS(); refreshSet(); saved(); return; }
      if (t.matches('[data-icfile]')) { lastAct = 'ikoon'; const r = await resizeFile(f, 256, true, .85); z.icimg = r.url; z.ic = 'oma'; refreshSet(); saved(); return; }
      if (!t.matches('[data-file]')) return;
      lastAct = 'pildi lisamine'; const q = z.qs[sel]; /* pilt läheb sellele küsimusele, mille juures see valiti */ const info = app.querySelector('[data-imginfo]'); if (info) info.textContent = 'Teen pildist kaks suurust ja salvestan…';
      const tv = await resizeFile(f, 1920, false, .82), ph = await resizeFile(f, 1280, false, .8), id = 'm' + rid(10).toLowerCase();
      await DB.set(`${LIB}/media/${id}`, { tv: tv.url, ph: ph.url }); MEDIA[id] = { tv: tv.url, ph: ph.url };
      if (!z.qs.includes(q)) return; q.img = id; q.pos = q.pos || 'q'; q.bl = null; if (z.qs[sel] === q) refreshEd(); refreshCard(z.qs.indexOf(q)); saved(); if (q.pos === 'blur' || q.pos === 'tiles' || q.pos === 'zoom') { q.zc = null; await makeBlur(q); return; }
      const i2 = z.qs[sel] === q && app.querySelector('[data-imginfo]'); if (i2) i2.innerHTML = `Algne ${Math.round(f.size / 1024)} KB → <b>teler</b> ${kb(tv.url)} KB (${tv.w}×${tv.h}) · <b>telefonid</b> ${kb(ph.url)} KB (${ph.w}×${ph.h})`;
    } catch (err) { say('Pilti ei saanud lugeda. Proovi mõnda teist pilti.'); }
  });

  /* hägune pilt: 4 udust astet eraldi failidena (5. aste on terav pilt ise) */
  const LVP = ['blur', 'tiles', 'zoom'], lvHas = q => !!(q.bl && (q.blm || 'blur') === q.pos && (q.pos === 'tiles' ? q.tg : q.bl.length === 4)), lvOK = q => lvHas(q) && (q.pos !== 'zoom' || q.zv === ZOOM_V);  /* zoom: bl tühjendatakse, kui alguskoht muutub */
  /* varem tehtud suumiga pildid saavad mälumängu avades uued astmed; valitud alguskoht jääb samaks */
  async function freshZoom() { const z = Z(); for (const q of (z && z.qs) || []) if (q.img && q.pos === 'zoom' && lvHas(q) && !lvOK(q) && Z() === z) await makeBlur(q); }
  async function makeBlur(q) {
    const img = q.img, pos = q.pos; try {
      const src = await getMedia(img, 'tv'); if (!src) throw 0;
      let lv, tg = null;
      if (pos === 'tiles') { const r = await tileCompose(src, []), im = new Image(); im.src = src; await im.decode(); lv = [r.url]; tg = [r.C, r.R, im.width, im.height]; }
      else if (pos === 'zoom') lv = await zoomLevels(src, q.zc);
      else lv = await blurLevels(src);
      const zc = q.zc, ids = [];
      for (const u of lv) { const id = 'm' + rid(10).toLowerCase(); await DB.set(`${LIB}/media/${id}`, { tv: u }); MEDIA[id] = { tv: u }; ids.push(id); }
      if (q.img !== img || q.pos !== pos || q.zc !== zc) return; q.bl = ids; q.blm = pos; q.tg = tg; if (pos === 'zoom') q.zv = ZOOM_V; lastAct = pos === 'tiles' ? 'ruutudega pilt' : pos === 'zoom' ? 'suumitud pilt' : 'hägune pilt'; const z = Z(); if (z && z.qs[sel] === q) refreshEd(); if (z && z.qs.includes(q)) { refreshCard(z.qs.indexOf(q)); saved(); }
    } catch (e) { say('Häguseid pilte ei saanud teha. Proovi pilt uuesti lisada.'); }
  }

  /* ---------- teleris käiv mäng (pulti avamiseks) ---------- */
  let liveUnsub = null;
  DB.on(`${LIB}/live`, v => {
    /* proovimäng lõpeb ise 2 tunni pärast, et see ei jääks avalehele rippuma */
    if (v && v.code && v.test && Date.now() - (v.t || 0) > 2 * 3600e3) { Lib.drop(v.code); DB.remove(`${LIB}/live`); if (LS.get('mm-tv') === v.code) LS.del('mm-tv'); return; }
    live = v; if (liveUnsub) { liveUnsub(); liveUnsub = null; } liveG = null;
    const upd = () => { const el = app.querySelector('[data-live]'), h = liveHTML(); if (el && el._h !== h) { el.innerHTML = h; el._h = h; } };
    if (v && v.code) { const g = {}, us = ['meta', 'players', 'state'].map(k => DB.on(`games/${v.code}/${k}`, x => { g[k] = x; liveG = g.meta ? g : null; upd(); })); liveUnsub = () => us.forEach(u => u()); }
    upd();
  });
  render();
}
