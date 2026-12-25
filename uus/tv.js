'use strict';
/* =====================================================================
   TELER: seda näevad kõik. Kui pult on ühendatud, on teleri nupud peidus
   (hiirega üle liikudes tulevad nähtavale, need on varuks).
   ===================================================================== */
const pauseForm = (st = {}) => {
  const ti = st.ti ?? 0, du = st.du ?? 15, show = st.show ?? true;
  return `<div style="display:grid;gap:6px"><span class="muted small">Pealkiri</span><div class="chipz" data-pzti>${PAUSES.map(([e, t], i) => `<button type="button" aria-pressed="${ti === i}" data-v="${i}">${e} ${t}</button>`).join('')}<button type="button" aria-pressed="${ti === 'oma'}" data-v="oma">✏️ Oma tekst</button></div>
  <input class="in" data-pzown maxlength="40" placeholder="Näiteks: Jõuluvana tuleb!" value="${esc(st.own || '')}" ${ti === 'oma' ? '' : 'hidden'}></div>
  <div style="display:grid;gap:6px"><span class="muted small">Kui kaua</span><div class="chipz" data-pzdu>${[5, 10, 15, 20, 30, 0].map(v => `<button type="button" aria-pressed="${du === v}" data-v="${v}">${v ? v + ' min' : 'Ilma ajata'}</button>`).join('')}</div></div>
  <div class="row"><span>Näita seisu<small>Salajases osas peidetakse alati</small></span><button type="button" class="tgl" role="switch" aria-checked="${show}" data-pzshow aria-label="Näita seisu"></button></div>`;
};
function bindPauseForm(box, st) {
  box.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const grp = b.closest('[data-pzti],[data-pzdu]');
    if (grp) { grp.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); if (grp.matches('[data-pzti]')) { st.ti = b.dataset.v === 'oma' ? 'oma' : +b.dataset.v; const o = box.querySelector('[data-pzown]'); o.hidden = st.ti !== 'oma'; if (!o.hidden) o.focus(); } else st.du = +b.dataset.v; }
    if (b.matches('[data-pzshow]')) { st.show = !(st.show ?? true); b.setAttribute('aria-checked', st.show); }
  });
  box.addEventListener('input', e => { if (e.target.matches('[data-pzown]')) st.own = e.target.value; });
}
function pauseFromForm(st, G) {
  const ti = st.ti ?? 0, du = st.du ?? 15;
  const [ic, t] = ti === 'oma' ? ['⏸', (st.own || '').trim() || 'Paus'] : PAUSES[ti];
  const s = Game.S(G);
  return { ic, ti: t, show: st.show ?? true, until: du ? now() + du * 60000 : 0, from: now(), q: s.q };
}

async function startTV(root) {
  document.body.classList.add('tv');
  const code = LS.get('mm-tv');
  if (!code) { go(''); return; }
  Act.code = code;
  let G, Z = null, key = '', locking = false, prevN = -1, prevMarks = {}, revShownT = null, pzSt = {}, hall = [], rc = 0, rt = null, seenRx = {}, rxLive = 0, creditsRun = false, yt = null, ytN = -1, lastPh = '';
  const p = s => `games/${code}/${s}`;
  root.innerHTML = `<div class="tvb tvfull" id="tv"><div class="in2" id="tvin"><p class="muted">Laadin…</p></div><div class="rxlayer" id="rxl"></div></div>`;
  const tv = $('#tv'), tin = $('#tvin'), rxl = $('#rxl');
  watchConnection('Ühendan uuesti… Mängu andmed on alles.');
  keepAwake();
  document.addEventListener('pointerdown', () => { SFX.unlock(); keepAwake(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepAwake(); });
  document.addEventListener('keydown', e => { if ((e.key === 'f' || e.key === 'F') && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) toggleFS(); });
  document.addEventListener('fullscreenchange', () => { const b = $('#fsb'); if (b) b.textContent = isFS() ? '⛶ Välju' : '⛶ Täisekraan'; });

  const N = () => Game.N(G), S = () => Game.S(G), set = () => Game.set(G), HIDE = () => Game.hide(G);
  const joinURL = () => location.origin + location.pathname + '?g=' + code + (DEMO ? '&demo' : '');
  let sharpT = 0;
  const pultOn = () => G && G.pult && now() - G.pult < 15000;
  const snd = k => { if (set().snd !== false) SFX.play(k); };
  const tag = q => `<span class="tg">Küsimus <b>${q + 1}</b> / ${N()}</span>`;
  const badge = () => pultOn() ? '<span class="tvbadge">🎮 Pult ühendatud</span>' : '';
  const isSecret = q => q >= HIDE() && HIDE() < N();
  const fullQ = i => (Z && Z.qs[i]) || { q: (G.qs && G.qs[i] && G.qs[i].q) || '', a: (G.ans && G.ans[i] && G.ans[i].a) || '' };
  const tools = () => {
    const ph = S().phase;
    return `${fsOK() ? `<button class="rbtn" id="fsb">${isFS() ? '⛶ Välju' : '⛶ Täisekraan'}</button>` : ''}`
      + (ph === 'lobby' ? `<button class="rbtn" id="edb">✏️ Redaktor</button>` : `<button class="rbtn" id="restartb">↺ Alusta otsast</button>`)
      + (G.meta.test ? `<button class="rbtn warn" id="endtest">■ Lõpeta proov</button>` : '');
  };
  const miniQR = () => `<div class="miniqr"><div class="qrb" id="qr2"></div><span>Hilinejad: skänni ja liitu<br><b>Kood ${esc(code)}</b></span></div>`;
  const avImg = p => `<img src="${esc(Game.avatar(p))}" alt="">`;

  /* ---------- vaated ---------- */
  const V = {
    lobby: () => `<div class="lobh"><div class="mlh"><span class="logo">${iconHTML(G.meta)}</span><div><b>${esc(G.meta.title)}</b><small>${esc(G.meta.sub)}${G.meta.sub ? ' · ' : ''}${N()} küsimust</small></div></div>
      <div style="display:grid;gap:.6em;justify-items:end"><span class="code">Mängu kood<b>${esc(code)}</b></span><div class="ttools tbk">${tools()}</div></div></div>
      ${G.meta.test ? `<span class="testb" style="align-self:flex-start">🧪 Proovimäng: ${G.meta.test} testmängijat liituvad ise. Tulemusi auhalli ei salvestata.</span>` : ''}
      <div class="bx" style="grid-template-columns:minmax(0,1fr) minmax(0,1.15fr)"><div class="pn" style="align-items:center;justify-content:center;text-align:center"><div class="qrbox" id="qr"></div><p class="lead">Skänni QR-kood ja kirjuta oma nimi</p><p class="url">${esc(joinURL())}</p></div>
      <div class="pn"><h3>Mängijad: <span data-slot="pcount"></span></h3><div class="chips" data-slot="plist"></div><div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;gap:1em;flex-wrap:wrap"><span class="muted" data-slot="lobinfo"></span><button class="tact tbk" id="startb">Alusta mängu →</button></div></div></div>
      <div data-slot="hall"></div>`,
    question: () => { const q = S().q, x = fullQ(q), img = G.qs[q] && G.qs[q].img, bl = G.qs[q] && G.qs[q].bl; const H = x.h ? `<span class="hint"><b>Vihje:</b> ${esc(x.h)}</span>` : '';
      const top = `<div class="trow">${tag(q)}<span data-slot="badge"></span>${S().endsAt ? '<div class="ttimer" data-timer></div>' : '<span class="muted" style="font-size:1.1em">Ilma ajata</span>'}</div>`,
        foot = `<div class="pst" data-slot="pst" style="font-size:${Game.players(G).length > 8 ? '.8em' : '1em'}"></div>
      <div class="trow end">${miniQR()}<span class="acnt" data-slot="acount"></span><span class="ttools tbk">${S().endsAt ? '<button class="rbtn" id="ttoolsb" aria-label="Aeg">⏱</button>' : ''}<button class="tact ${S().endsAt ? 'ghost' : 'gold'}" id="lockb">${S().endsAt ? 'Lõpeta vastamine' : '🔒 Lukusta vastused'}</button></span></div>`;
      const ot = G.qs[q] && G.qs[q].ot, ordl = ot ? `<div class="ordtv">${ot.map((t, k) => `<span><b>${'ABCD'[k]}</b>${esc(t)}</span>`).join('')}</div><p class="ordinfo">🔢 ${ORD_INFO}</p>` : '', mq = `<div class="mq ${qsize(x.q)}${ot ? ' qord' : ''}">${esc(x.q)}${H}</div>`;
      /* pildiga küsimus: pilt võtab parema serva nii suurelt kui mahub, tekst ja mängijad on vasakul */
      if (bl || img) return `<div class="qbl"${ot ? ' data-max="60"' : ''}><div class="qbl-l">${top}${ot ? `<div class="qimgl">${mq}${ordl}</div>` : mq}<div style="display:grid;gap:.8em">${bl === 1 || bl === 2 ? foot.replace('<div class="trow end">', '<div class="tbk"><button class="tact gold" id="sharpb"></button></div><div class="trow end">').replace('tact gold" id="lockb"', 'tact ghost" id="lockb"') : foot}</div></div><div class="blurw">${bl ? '<img data-blur alt="Hägune pilt"><span class="bdots" data-slot="bdots"></span>' : `<img data-mid="${esc(img)}" alt="Küsimuse pilt">`}</div></div>`;
      return `${top}
      ${mq + ordl}
      <div style="display:grid;gap:.8em"><div class="pst" data-slot="pst" style="font-size:${Game.players(G).length > 8 ? '.8em' : '1em'}"></div>
      <div class="trow end">${miniQR()}<span class="acnt" data-slot="acount"></span><span class="ttools tbk">${S().endsAt ? '<button class="rbtn" id="ttoolsb" aria-label="Aeg">⏱</button>' : ''}<button class="tact ${S().endsAt ? 'ghost' : 'gold'}" id="lockb">${S().endsAt ? 'Lõpeta vastamine' : '🔒 Lukusta vastused'}</button></span></div></div>`; },
    video: () => { const q = S().q, x = fullQ(q);
      return `<div class="vtop">${tag(q)}<p>${esc(x.q)}</p></div><div class="vid" id="vbox"><div id="ytp"></div></div>
      <div class="trow"><span class="acnt">⏳ Vastamise aeg algab pärast videot · <span data-slot="acount"></span></span><span data-slot="badge"></span>
      <span class="ttools tbk"><button class="rbtn" id="vpb">⏸ Peata</button><button class="rbtn" id="vrb">↺ Algusest</button><button class="tact" id="vdone">▶ Alusta vastamist</button></span></div>`; },
    grading: () => { const q = S().q, x = fullQ(q), A = (G.ans && G.ans[q]) || { a: x.a, e: x.e || '' }, np = Game.players(G).length, many = np > 8;
      const pic = h => A.img ? `<div class="qbl qblg" data-max="56" data-min="30"><div class="qbl-l">${h}</div><div class="blurw"><img data-mid="${esc(A.img)}" alt=""></div></div>` : h;
      return pic(`<div class="trow">${tag(q).replace('</span>', ' · vastused lukus 🔒</span>')}<span data-slot="badge"></span><span class="muted" data-slot="gcount" style="font-size:1.05em"></span></div>
      <div class="lkhead"><p class="qq">${esc(x.q)}</p><div class="ok2"><span>ÕIGE VASTUS</span><b>${esc(A.a)}</b></div></div>
      ${q === HIDE() - 1 && HIDE() < N() ? `<p class="lastpub">🤫 Viimane avalik seis! Viimase ${N() - HIDE()} küsimuse punktid on salajased.</p>` : ''}
      <div class="one${many ? ' manyp' : ''}"><div class="agrid ${many ? 'many' : ''}${np > 12 ? ' lots' : ''}" data-cards></div>${A.img ? '' : '<div class="lbx" data-slot="lbx"></div>'}</div>
      <div class="trow end">${miniQR()}<span class="ttools tbk">${tools()}<button class="rbtn" id="reopenb">↩ Ava uuesti</button><button class="rbtn" id="pzb">⏸ Paus</button><button class="tact" id="boardb">Näita seisu →</button></span></div>`); },
    board: () => { const q = S().q, sec = isSecret(q), np = Game.players(G).length;
      return `<div class="trow">${tag(q)}<span data-slot="badge"></span><span class="muted" style="font-size:1.05em">Õige vastus: <b style="color:var(--ink)">${esc(mainAns((G.ans && G.ans[q] && G.ans[q].a) || fullQ(q).a))}</b></span></div>
      <div class="bdw">${sec ? `<div class="bdsec"><span class="e">🤫</span><h2 class="bh2">Seis on salajane</h2><p class="muted">${q < N() - 1 ? `Jäänud on ${N() - q - 1} küsimust. ` : 'Kõik küsimused on läbi! '}Kogupunktid ja kohad avatakse lõpus.</p><h3>${q + 1}. küsimuse punktid</h3><div class="bdg" data-slot="bdgain"></div></div>`
        : `<h2 class="bh2">Seis pärast ${q + 1}. küsimust</h2>${q === HIDE() - 1 && HIDE() < N() ? `<p class="lastpub">🤫 Viimane avalik seis! Viimase ${N() - HIDE()} küsimuse punktid on salajased.</p>` : ''}<ol class="bdl${np > 8 ? ' many' : ''}" data-slot="bdl" style="${np > 8 ? `grid-template-rows:repeat(${Math.ceil(Math.min(np, 21) / 2)},auto)` : ''}"></ol>`}</div>
      <div class="trow end">${miniQR()}<span class="ttools tbk">${tools()}<button class="rbtn" id="pzb">⏸ Paus</button><button class="tact" id="nextb">${q < N() - 1 ? 'Järgmine küsimus →' : 'Õhtu parim küsimus ⭐'}</button></span></div>`; },
    vote: () => `<div class="trow"><span class="tg">Kõik ${N()} küsimust on läbi</span><span data-slot="badge"></span><span class="ttools tbk">${tools()}</span></div>
      <div class="bqsec"><span style="font-size:4em;line-height:1">⭐</span><h2 style="font:600 4em/1.05 'Playfair Display',serif;margin:0">Õhtu parim küsimus</h2><p style="font-size:1.35em;color:var(--muted)">Vali telefonis küsimus, mis meeldis sulle kõige rohkem</p><div class="voted" data-slot="voted"></div><p style="font-size:1.4em" data-slot="vcount"></p></div>
      <div class="trow end"><span></span><span class="ttools tbk"><button class="tact" id="vopen">Ava tulemused →</button></span></div>`,
    voteres: () => `<div class="trow"><span class="tg">⭐ Õhtu parim küsimus</span><span data-slot="badge"></span><span class="muted" data-slot="vcount2"></span></div><div class="vres" data-slot="vres"></div>
      <div class="trow end"><span></span><span class="ttools tbk"><button class="tact" id="vnext"></button></span></div>`,
    reveal: () => { const n = Game.players(G).length; return `<div class="trow"><span class="tg">Lõpptulemused</span><span data-slot="badge"></span><span class="ttools tbk">${tools()}</span></div><div class="rvw"><h2 class="bh2">Lõpptulemused</h2><p class="rvsub">Avame kohad lõpust alates</p><ol class="rvl${n > 9 ? ' many' : ''}" data-slot="rvl" style="${n > 9 ? `grid-template-rows:repeat(${Math.ceil(n / 2)},auto)` : ''}"></ol></div>
      <div class="trow end"><span></span><span class="ttools tbk"><button class="tact" id="revb"></button></span></div>`; },
    credits: () => `<div class="crd" id="crd">${creditsHTML()}</div><div class="trow end" style="position:absolute;left:2cqw;right:2cqw;bottom:1.6cqw;z-index:5"><span></span><span class="ttools tbk">${G.meta.test ? '' : '<button class="rbtn" id="againb">↻ Mängi uuesti samade mängijatega</button>'}<button class="rbtn" id="replayb">▶ Tiitrid uuesti</button>${tools()}</span></div>`
  };
  const viewOf = () => { const s = S(); if (s.phase === 'question' && s.vid && s.vid.s !== 'done') return 'video'; return V[s.phase] ? s.phase : 'lobby'; };

  /* ---------- väiksed osad, mis uuenevad ---------- */
  const SLOT = {
    badge,
    bdots: () => blurDots(S()),
    pcount: () => String(Game.players(G).length),
    plist: () => Game.players(G).length ? Game.players(G).map(([, x]) => `<span class="ach${x.on === false ? ' off' : ''}">${avImg(x)}${esc(x.name)}</span>`).join('') : '<span class="muted" style="font-size:1.2em">Ootame esimesi mängijaid…</span>',
    lobinfo: () => { const st = set(), imgs = Object.values(G.qs || {}).filter(x => x && (x.img || x.xi)).length, ps = Game.players(G).filter(([, x]) => !x.bot); const ready = ps.filter(([, x]) => x.pre && x.pre.d >= x.pre.n).length;
      return `${st.time ? st.time + ' s vastamiseks' : 'Ilma ajata'} · ${st.jok ?? 1} ${(st.jok ?? 1) === 1 ? 'joker' : 'jokkerit'}${imgs && ps.length ? ` · 🖼 pildid valmis ${ready}/${ps.length} telefonis` : ''}`; },
    hall: () => hall.length ? `<div class="hstrip"><b>🏆 Eelmised võitjad</b>${hall.slice(0, 4).map(h => `<span><em>${esc(h.y)}</em><img src="${esc(h.w.self || AVU[h.w.av] || AVU.rebane)}" alt="">${esc(h.w.name)}</span>`).join('')}</div>` : '',
    pst: () => { const q = S().q; return Game.players(G).map(([id, x]) => Game.ans(G, q, id) != null ? `<span class="ok">✓ ${esc(x.name)}</span>` : x.on === false ? `<span class="lost">📵 ${esc(x.name)}</span>` : `<span class="wait">… ${esc(x.name)}</span>`).join(''); },
    acount: () => { const q = S().q, ps = Game.players(G), a = ps.filter(([id]) => Game.ans(G, q, id) != null).length; return `<b>${a} / ${ps.length}</b> vastanud`; },
    gcount: () => { const q = S().q, ps = Game.players(G), d = ps.filter(([id]) => Game.mark(G, q, id) != null).length; return `Hinnatud ${d} / ${ps.length}`; },
    lbx: () => { const q = S().q; if (isSecret(q)) return `<div class="secbox"><span class="e">🤫</span><b>Seis on salajane</b><span class="muted" style="font-size:1.2em">Kõik selgub lõpus</span></div>`;
      const rows = Game.table(G, q); return `<h4>Seis</h4>` + rows.slice(0, 10).map(r => `<div class="lbr"><span class="pl">${r.pl}.</span>${avImg(r.p)}<span>${esc(r.name)}</span><span class="g">${r.g ? '+' + r.g : ''}</span><span class="s">${r.s}</span></div>`).join('') + (rows.length > 10 ? `<span class="muted">… ja veel ${rows.length - 10}</span>` : ''); },
    bdl: () => { const q = S().q, rows = Game.table(G, q), prev = {}; Game.table(G, q - 1).forEach(r => { prev[r.id] = r.pl; });
      if (!rows.length) return '<li><span></span><span></span><span class="muted">Mängijaid pole</span><span></span><span></span></li>';
      return rows.slice(0, 20).map((r, i) => { const mv = q > 0 ? prev[r.id] - r.pl : 0, j = Game.jok(G, r.id, q) && r.g;
        return `<li class="p${r.pl}" style="animation-delay:${(.08 + (rows.length - 1 - i) * .07).toFixed(2)}s"><span class="pl">${r.pl}.</span>${avImg(r.p)}<span class="nm">${esc(r.name)}</span><span class="g${r.g ? '' : ' z'}">${r.g ? '+' + r.g : '+0'}${j ? ' 🎄' : ''}${mv > 0 ? `<i class="up">▲${mv}</i>` : mv < 0 ? `<i class="dn">▼${-mv}</i>` : ''}</span><span class="s">${r.s}</span></li>`; }).join('') + (rows.length > 20 ? `<li><span></span><span></span><span class="muted">… ja veel ${rows.length - 20}</span><span></span><span></span></li>` : ''); },
    bdgain: () => { const q = S().q; return Game.players(G).map(([id, x]) => { const v = Game.pts(G, q, id); return `<span class="${v ? '' : 'z'}">${avImg(x)}${esc(x.name)}<b>+${v}${Game.jok(G, id, q) && v ? ' 🎄' : ''}</b></span>`; }).join('') || '<span class="muted">Mängijaid pole</span>'; },
    voted: () => Game.players(G).map(([id, x]) => `<img class="${G.votes && G.votes[id] != null ? '' : 'no'}" src="${esc(Game.avatar(x))}" alt="${esc(x.name)}" title="${esc(x.name)}">`).join(''),
    vcount: () => { const ps = Game.players(G), v = ps.filter(([id]) => G.votes && G.votes[id] != null).length; return `<b>${v} / ${ps.length}</b> <span style="color:var(--muted)">hääletanud</span>`; },
    vcount2: () => `${Object.keys(G.votes || {}).length} häält`,
    vres: () => { const top = Act.voteTop(), shown = Math.min(S().bq || 0, top.length);
      if (!top.length) return `<div class="secbox"><span class="e">⭐</span><b>Seekord hääli ei tulnud</b></div>`;
      return top.map((x, k) => { const op = top.length - k <= shown; return op ? `<div class="vr p${k + 1}${top.length - k === shown ? ' new' : ''}"><span class="pl">${k + 1}.</span><span class="q"><small>${x.i + 1}. küsimus</small>${esc(short(fullQ(x.i).q))}</span><span class="v">${x.v} ${x.v === 1 ? 'hääl' : 'häält'}</span></div>` : `<div class="vr hid"><span class="pl">${k + 1}.</span><span class="q">? ? ?</span><span></span></div>`; }).join(''); },
    rvl: () => { const rows = Game.table(G), n = rows.length, r = Math.min(revShown(), n); if (!n) return '<li><span></span><span></span><span class="muted">Mängijaid pole</span><span></span></li>';
      return rows.map((x, i) => { const open = i >= n - r; return `<li class="${open ? 'p' + x.pl : 'hid'}${open && i === n - r ? ' new' : ''}"><span class="pl">${x.pl}.</span>${avImg(x.p)}<span class="nm">${open ? esc(x.name) + (x.pl === 1 ? ' 🏆' : '') : '? ? ?'}</span><span class="s">${open ? x.s + ' p' : ''}</span></li>`; }).join(''); }
  };
  const short = t => { t = String(t || ''); return t.length > 110 ? t.slice(0, 106).replace(/\s+\S*$/, '') + ' …' : t; };
  const revDelay = r => r >= Game.players(G).length ? 2550 : 1450;
  function revShown() { const s = S(), r = s.rev || 0; if (!r) return 0; return now() >= (s.revAt || 0) + revDelay(r) ? r : r - 1; }

  function patch() {
    tin.querySelectorAll('[data-slot]').forEach(el => { const f = SLOT[el.dataset.slot]; if (!f) return; const h = f(); if (el._h !== h) { el.innerHTML = h; el._h = h; } });
    cards(); buttons(); hydrate(tin); blurSync(tin, S(), 'tv'); fit();
  }
  const fit = () => { fitPic(tin, key + Game.players(G).map(([, x]) => x.name).join() + pultOn()); fitAll(); };
  /* madal brauseriaken või palju mängijaid: kui sisu ei mahu, tehakse terve vaade parajalt väiksemaks, et nupud ja viimased kohad välja ei jääks */
  function fitAll() {
    const set = k => { const c = tin.style; c.transform = k < 1 ? `scale(${k})` : ''; c.transformOrigin = '0 0'; c.right = c.bottom = k < 1 ? 'auto' : ''; c.width = c.height = k < 1 ? 100 / k + '%' : ''; };
    const top = e => { let y = 0; while (e && e !== tin) { y += e.offsetTop; e = e.offsetParent; } return y; }, end = e => top(e) + e.offsetHeight;
    const over = () => { const H = tin.clientHeight - parseFloat(getComputedStyle(tin).paddingBottom) + 2, g = tin.querySelector('.agrid'), b = tin.querySelector('.bdw'), n = tin.querySelector('.bx .pn:last-child');
      return [...tin.querySelectorAll('.trow.end,.rvl,.bdl,.chips,.tact')].some(e => end(e) > H) || !!g && g.scrollHeight > g.clientHeight + 12 || !!b && b.firstElementChild && top(b.firstElementChild) < top(b) - 2 || !!n && end(n.lastElementChild) > end(n); };
    let k = 1; set(1); if (tin.querySelector('.qbl,iframe,#crd')) return; while (k > .5 && over()) set(k = +(k - .04).toFixed(2));
  }
  tin.addEventListener('load', e => { if (e.target.closest('.blurw')) fit(); }, true); addEventListener('resize', () => G && fit()); if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { const b = tin.querySelector('.qbl'); if (b && G) { b._fit = ''; fit(); } });
  /* hindamise kaardid: iga punkt ilmub eraldi */
  function cards() {
    const box = tin.querySelector('[data-cards]'); if (!box) return;
    const q = S().q, ps = Game.players(G), po = pultOn();
    const as = po ? '' : ps.map(([id]) => Game.ans(G, q, id) != null ? 1 : 0).join('');
    if (box._n !== ps.length || box._po !== po || box._as !== as) {
      box._n = ps.length; box._po = po; box._as = as;
      box.innerHTML = ps.map(([id, x], i) => { const a = Game.ans(G, q, id), j = Game.jok(G, id, q);
        return `<div class="acard" data-card="${esc(id)}" style="animation-delay:${(.15 + i * .05).toFixed(2)}s">${avImg(x)}<div><span class="nm">${esc(x.name)}${j ? '<span class="jk2">🎄 joker</span>' : ''}</span><div class="an${a == null ? ' none' : ''}">${a == null ? 'vastus puudub' : esc(a)}</div></div><span data-sl></span>${po ? '' : `<div class="bk">${(Game.isBlur(G, q) ? [...new Set([0, a == null ? 0 : Game.blurPts(G, q, id)])] : G.qs[q].ot ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]).map(v => `<button data-bk="${esc(id)}" data-v="${v}" aria-label="${v} punkti">${v}</button>`).join('')}</div>`}</div>`; }).join('');
      box.querySelectorAll('[data-sl]').forEach(s => s._m = undefined);
    }
    box.querySelectorAll('[data-card]').forEach(c => {
      const id = c.dataset.card, m = Game.mark(G, q, id), sl = c.querySelector('[data-sl]'), a = Game.ans(G, q, id), an = c.querySelector('.an');
      const at = a == null ? 'vastus puudub' : a; if (an && an.textContent !== at) { an.textContent = at; an.classList.toggle('none', a == null); } /* viimasel hetkel saabunud vastus */
      if (sl._m === m) return;
      const fresh = sl._m !== undefined; sl._m = m; const j = Game.jok(G, id, q);
      sl.innerHTML = m == null ? '<span class="slot"></span>' : `<span class="slot v ${m ? '' : 'z'}">${j && m ? `${m * 2}<small>×2</small>` : m}</span>`;
      c.classList.toggle('got', (m || 0) > 0);
      c.querySelectorAll('[data-bk]').forEach(b => b.classList.toggle('on', +b.dataset.v === m));
      if (fresh && m != null && !tv.querySelector('.rvlayer')) snd(j && m ? 'joker' : 'pop');
    });
  }
  function buttons() {
    const s = S(), n = Game.players(G).length;
    const rb = $('#revb'); if (rb) { const r = s.rev || 0, rows = Game.table(G), busy = revShown() < r; rb.disabled = busy; rb.textContent = r < n ? (r === n - 1 ? 'Ava võitja 🏆' : `Ava ${rows[n - 1 - r].pl}. koht 🥁`) : 'Lõputiitrid 🎬'; }
    const vb = $('#vnext'); if (vb) { const top = Act.voteTop(), b = s.bq || 0; vb.textContent = b >= top.length ? 'Edasi lõpptulemuste juurde →' : `Ava ${top.length - b}. koht`; }
    const sb = $('#sharpb'); if (sb) { const l = s.bl || 1, t = l >= 5 ? (s.bz ? '✓ Kogu pilt on näha' : '✓ Pilt on terav') : s.bz ? `🔎 Suumi välja (${l + 1}/5)` : `🔍 Teravamaks (${l + 1}/5)`; if (sb.textContent !== t) sb.textContent = t; sb.disabled = l >= 5; }
    const pb = $('#vpb'); if (pb && s.vid) pb.textContent = s.vid.s === 'pause' ? '▶ Jätka' : '⏸ Peata';
    tv.classList.toggle('pultmode', !!pultOn());
  }
  function hydrate(el) { el.querySelectorAll('img[data-mid]:not([src])').forEach(async im => { const u = await getMedia(im.dataset.mid, 'tv'); if (u) im.src = u; }); }
  function qr(id, size) { const el = document.getElementById(id); if (!el) return; if (window.QRCode) new QRCode(el, { text: joinURL(), width: size, height: size, colorDark: '#111316', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }); else el.innerHTML = '<p style="color:#111;line-height:1.4;padding:1em">QR-koodi ei saanud laadida. Kasuta aadressi.</p>'; }

  /* ---------- joonistamine ---------- */
  function render() {
    if (G === undefined) return;
    if (G === null) { tin.innerHTML = `<div class="secbox"><span class="e">🎄</span><b>Mängu ei leitud</b><button class="tact" id="edb">← Tagasi redaktorisse</button></div>`; bind(); return; }
    const s = S(), v = viewOf(), k = v + ':' + s.q + (v === 'question' ? ':' + (s.endsAt ? 1 : 0) : '');
    if (k !== key) {
      const prev = key; key = k; locking = false; prevLeft = null; if (v !== 'video') killYT(); if (v !== 'credits') stopCredits();
      tv.classList.toggle('crtv', v === 'credits');
      tv.querySelectorAll('.rvlayer').forEach(x => x.remove());
      tin.innerHTML = V[v](); bind(); qr('qr', 480); qr('qr2', 220);
      if (prev) phaseFx(prev, v, s);
      if (v === 'video') setupYT();
      if (v === 'credits') runCredits(prev.startsWith('reveal'));
    }
    const pc = Game.players(G).length; if (prevN >= 0 && pc > prevN) snd('join'); prevN = pc;
    pauseLayer(); patch(); videoCmd(); rxFeed(); if (G.ctl && G.ctl.mute != null && G.ctl.mute !== SFX.muted) SFX.setMuted(G.ctl.mute);
  }
  function phaseFx(prev, v, s) {
    if (v === 'question' && !prev.startsWith('question') && !prev.startsWith('video')) snd('question');
    if (v === 'video') snd('question');
    if (v === 'grading' && (prev.startsWith('question') || prev.startsWith('video'))) revealAnim(s.q);
    if (v === 'vote') snd('done');
    if (v === 'board') snd(isSecret(s.q) ? (s.q === HIDE() ? 'secret' : 'twinkle') : 'place');
  }
  /* õige vastuse avamine ja kohe selle all selgitus (ees nii kaua, et jõuab läbi lugeda), siis hindamise leht */
  function revealAnim(q) {
    const i = REVEAL.style(q, N()), st = REVEAL.ST[i], A = (G.ans && G.ans[q]) || fullQ(q), a = mainAns(A.a) || '–', e = String(A.e || '').trim();
    const L = document.createElement('div'); L.className = 'rvlayer'; L.innerHTML = `<div class="trow">${tag(q)}${e ? '<button class="rbtn tbk">Edasi →</button>' : ''}</div><div class="rvs">${REVEAL.html(i, a, q + 1, e)}</div>`; tv.appendChild(L);
    const rvs = L.querySelector('.rvs'), card = rvs.firstElementChild, room = rvs.clientHeight;
    if (card.offsetHeight > room) card.style.scale = (room / card.offsetHeight).toFixed(3); /* madal ekraan: kaart parajalt väiksemaks */
    const close = () => { if (!L.isConnected || L.classList.contains('out')) return; L.classList.add('out'); if (q === HIDE() && isSecret(q)) setTimeout(() => snd('secret'), 300); setTimeout(() => L.remove(), 600); };
    if (e) L.onclick = close;
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { rvs.classList.add('go'); if (st[1]) snd(st[1]); }, 250)));
    setTimeout(close, 250 + st[2] + (e ? Math.min(22000, 3500 + e.length * 60) : 1500));
  }

  /* ---------- paus ---------- */
  function pauseLayer() {
    const pz = S().pause; let L = $('#pzl');
    if (!pz) { if (L) { L.remove(); } return; }
    const k = JSON.stringify(pz) + ':' + pultOn();
    if (!L) { L = document.createElement('div'); L.id = 'pzl'; L.className = 'pzwrap'; tv.appendChild(L); snd('done'); }
    if (L._k === k) return; L._k = k;
    const q = pz.q ?? S().q, done = S().phase === 'lobby' ? 0 : q + 1, secret = done > HIDE() - 1 && HIDE() < N() && done > 0, show = pz.show && !secret && done > 0;
    const flakes = n => Array.from({ length: n }, (_, i) => `<i class="flake" style="left:${(i * 37 + 11) % 100}%;animation-duration:${6 + (i * 7) % 7}s;animation-delay:-${(i * 13) % 9}s;transform:scale(${.5 + ((i * 5) % 6) / 10})"></i>`).join('');
    const garl = `<svg class="garl" viewBox="0 0 100 4" preserveAspectRatio="none"><path d="M0 0 Q12.5 4 25 0 Q37.5 4 50 0 Q62.5 4 75 0 Q87.5 4 100 0" fill="none" stroke="#2f5a3f" stroke-width=".7"/>${[6, 19, 31, 44, 56, 69, 81, 94].map((x, i) => `<circle cx="${x}" cy="${2.2 + ((i % 2) ? .6 : 0)}" r=".75" fill="${['#d8433a', '#f0c45a', '#5bd6a0'][i % 3]}"/>`).join('')}</svg>`;
    const end = pz.until ? new Date(pz.until - DB.offset()) : null;
    const rows = show ? Game.table(G, q) : [];
    L.innerHTML = `<div class="in2">${garl}${flakes(26)}<div class="trow"><span class="tg">${done ? `${done} küsimust ${N()}-st tehtud` : 'Mäng pole veel alanud'}</span><span class="muted" style="font-size:1.1em">${end ? `Mäng jätkub kell ${pad2(end.getHours())}:${pad2(end.getMinutes())}` : ''}</span></div>
      <div class="pz" style="position:relative;${show || secret ? '' : 'grid-template-columns:minmax(0,1fr)'}"><div class="pzl"><span class="ico">${esc(pz.ic || '⏸')}</span><h2>${esc(pz.ti || 'Paus')}</h2>${pz.until ? `<div class="ring" data-ring><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#2a3d35" stroke-width="6"/><circle data-arc cx="50" cy="50" r="44" fill="none" stroke="#f0c45a" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 276.5"/></svg><div class="t"><div><b data-left>–</b><span>jäänud</span></div></div></div>` : ''}<span class="sub">${done < N() ? `Mäng jätkub ${done + 1}. küsimusega.` : 'Varsti tulevad lõpptulemused.'}</span></div>
      ${show ? `<div class="pzr"><h3>Seis pärast ${done}. küsimust</h3><ol class="pzb">${rows.slice(0, 8).map((r, i) => `<li><span class="m">${r.pl}</span><span class="n">${esc(r.name)}</span><span class="s">${r.s}</span></li>`).join('')}</ol></div>` : secret ? `<div class="pzr pzsec"><span style="font-size:3em">🤫</span><b>Seis on salajane</b><span style="color:var(--muted);font-size:1.3em">Kõik selgub lõpus</span></div>` : ''}</div>
      <div class="trow end"><span></span><span class="ttools tbk"><button class="tact" id="unpz">Jätka mängu →</button></span></div></div>`;
    L.querySelector('#unpz').onclick = () => Act.unpause();
    pauseTick();
  }
  function pauseTick() {
    const pz = S().pause, L = $('#pzl'); if (!pz || !L || !pz.until) return;
    const left = Math.max(0, pz.until - now()), tot = Math.max(1, pz.until - (pz.from || pz.until - 1)), m = Math.floor(left / 60000), sx = Math.floor(left / 1000) % 60;
    const b = L.querySelector('[data-left]'); if (b) b.textContent = left ? `${m}:${pad2(sx)}` : 'Aeg!';
    const a = L.querySelector('[data-arc]'); if (a) a.setAttribute('stroke-dasharray', `${(276.5 * left / tot).toFixed(1)} 276.5`);
  }

  /* ---------- reaktsioonid ---------- */
  function rxFeed() {
    const all = G.react || {}, ph = S().phase, ok = ph === 'grading' || ph === 'board' || ph === 'reveal' || !!S().pause;
    for (const k in all) {
      if (seenRx[k]) continue; seenRx[k] = 1; const r = all[k];
      setTimeout(() => DB.remove(p('react/' + k)), 400);
      if (!ok || !r || now() - (r.t || 0) > 8000) continue;
      const pl = G.players && G.players[r.p]; if (!pl || !RX[r.e]) continue;
      fly(RX[r.e][0], pl); DB.set(p('rxn'), (G.rxn || 0) + 1);
    }
  }
  function fly(e, pl) {
    if (rxLive >= 15) return; rxLive++;
    const left = Math.random() < .5, x = left ? (7 + Math.random() * 6) : (93 - Math.random() * 6), d = document.createElement('div'); d.className = 'rx'; d.style.left = x + '%'; d.style.fontSize = '1.2cqw';
    d.innerHTML = `<span class="e">${e}</span><span class="who"><img src="${esc(Game.avatar(pl))}" alt="">${esc(pl.name)}</span>` + Array.from({ length: 6 }, (_, i) => `<i class="sp" style="--dx:${(Math.cos(i) * 3).toFixed(1)}em;--dy:${(-2 - Math.sin(i) * 2).toFixed(1)}em;background:${['#f0c45a', '#fff', '#e8574e'][i % 3]}"></i>`).join('');
    rxl.appendChild(d); setTimeout(() => { d.remove(); rxLive--; }, 3700);
  }

  /* ---------- YouTube ---------- */
  function killYT() { if (yt) { try { yt.destroy(); } catch (e) {} yt = null; ytN = -1; } }
  async function setupYT() {
    const q = S().q, x = fullQ(q), id = ytId(x.yt); if (!id) { Act.vidDone(); return; }
    await loadYT(); if (!window.YT || !YT.Player || !$('#ytp')) { const b = $('#vbox'); if (b) b.innerHTML = '<div class="vmsg">YouTube ei laadinud. Vajuta „Alusta vastamist“.</div>'; return; }
    const st = toSec(x.ys), en = toSec(x.ye);
    yt = new YT.Player('ytp', { videoId: id, playerVars: Object.assign({ start: st, autoplay: 0, controls: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, disablekb: 1 }, en ? { end: en } : {}),
      events: {
        onReady: () => { ytN = -1; videoCmd(true); },
        onStateChange: e => { if (e.data === 0 && S().phase === 'question' && S().vid && S().vid.s !== 'done') Act.vidDone(); },
        onError: () => { const b = $('#vbox'); if (b) b.insertAdjacentHTML('beforeend', '<div class="vmsg">⚠ Seda videot ei saa siin näidata. Vajuta „Alusta vastamist“.</div>'); }
      } });
  }
  function videoCmd(force) {
    const s = S(); if (!yt || !yt.playVideo || !s.vid) return;
    if (!force && s.vid.n === ytN) return; ytN = s.vid.n;
    const x = fullQ(s.q), st = toSec(x.ys);
    try {
      if (s.vid.s === 'wait') setTimeout(() => { try { yt.playVideo(); setTimeout(() => { if (yt && yt.getPlayerState && yt.getPlayerState() !== 1) { yt.mute(); yt.playVideo(); } }, 2500); } catch (e) {} }, 1200);
      else if (s.vid.s === 'play') yt.playVideo();
      else if (s.vid.s === 'pause') yt.pauseVideo();
      else if (s.vid.s === 'restart') { yt.seekTo(st, true); yt.playVideo(); }
    } catch (e) {}
  }

  /* ---------- lõputiitrid ---------- */
  function creditsHTML() {
    const rows = Game.table(G), st = Game.stats(G), top = Act.voteTop()[0], host = set().host;
    const F = (i, t, w, d) => `<p class="fact">${i} ${t}: <b>${w}</b>${d ? ', ' + d : ''}</p>`;
    return `<div class="crroll" id="crroll"><h2>${esc(G.meta.title)}</h2>${G.meta.sub ? `<p class="big" style="color:var(--muted)">${esc(G.meta.sub)}</p>` : ''}
      ${host ? `<h3>SAATEJUHT</h3><p class="big">${esc(host)}</p>` : ''}
      <h3>MÄNGISID</h3><div class="pls">${rows.map(r => `<div class="pl2"><span class="k">${r.pl}.</span>${avImg(r.p)}<span>${esc(r.name)}</span><span class="p">${r.s} punkti</span></div>`).join('')}</div>
      <h3>PUNKTIDE KULG</h3><div style="width:min(100%,40em)">${chartSVG(Game.series(G))}</div>
      ${st ? `<h3>ÕHTU TÄHELEPANEKUD</h3>${F('🎯', 'Täpsuskütt', esc(st.threes.name), `${st.threes.v} täispunktiga vastust`)}${F('🔥', 'Pikim seeria', esc(st.streak.name), `${st.streak.v} küsimust järjest punktidega`)}${st.climb.v > 0 ? F('📈', 'Suurim tõus', esc(st.climb.name), `teisel poolel ${st.climb.v} kohta ülespoole`) : F('📈', 'Kindel liider', esc(rows[0] ? rows[0].name : ''), 'esikoht püsis teise poole')}${st.jb.v ? F('🎄', 'Parim joker', esc(st.jb.name), `+${st.jb.v} lisapunkti`) : F('🎄', 'Parim joker', '–', 'keegi ei saanud jokkeriga lisapunkte')}${F('🧊', 'Kõige raskem küsimus', (st.hard.i + 1) + '.', `keskmiselt ${fmt1(st.hard.avg)} punkti`)}${F('🍬', 'Kõige kergem küsimus', (st.easy.i + 1) + '.', `keskmiselt ${fmt1(st.easy.avg)} punkti`)}` : ''}
      ${top ? `<h3>ÕHTU PARIM KÜSIMUS</h3><p class="fact" style="max-width:30em"><b>${top.i + 1}. küsimus</b><br>${esc(short(fullQ(top.i).q))}</p>` : ''}
      <h3>NUMBRITES</h3><p class="fact">${N()} küsimust · ${st ? st.answers : 0} vastust · ${G.rxn || 0} reaktsiooni</p>${st ? `<p class="fact">Seltskond kogus kokku <b>${st.total} punkti</b> ${st.maxp}-st võimalikust (${Math.round(st.total / Math.max(1, st.maxp) * 100)}%)</p>` : ''}</div>
      <div class="thx" id="thx"><div><h2>Aitäh ja<br>häid jõule!</h2><p>Kohtumiseni järgmisel aastal 🎄</p></div></div>`;
  }
  let crT = [];
  function stopCredits() { crT.forEach(clearTimeout); crT = []; SFX.stopMusic(); creditsRun = false; }
  function runCredits(fresh) {
    stopCredits(); const crd = $('#crd'); if (!crd) return; creditsRun = true;
    saveHall();
    const dur = SFX.musicbox(2), r = $('#crroll');
    r.style.setProperty('--dur', Math.max(18, dur - 1.5).toFixed(1) + 's');
    requestAnimationFrame(() => r.classList.add('run'));
    crT.push(setTimeout(() => { const t = $('#thx'); if (t) t.classList.add('on'); fireworks(crd); }, Math.max(17, dur - 2.5) * 1000));
  }
  async function saveHall() {
    if (G.meta.test || G.meta.hallSaved) return;
    const rows = Game.table(G); if (!rows.length) return;
    const w = r => ({ name: r.name, av: r.p.av || 'rebane', self: r.p.self || '', s: r.s });
    const d = new Date();
    await DB.set(`${LIB}/hall/${code}${G.meta.run ? '_' + G.meta.run : ''}`, { t: Date.now(), y: String(d.getFullYear()), title: G.meta.title, date: `${d.getDate()}. ${['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'][d.getMonth()]}`, n: rows.length, w: w(rows[0]), p2: rows[1] ? w(rows[1]) : null, p3: rows[2] ? w(rows[2]) : null });
    DB.set(p('meta/hallSaved'), 1);
  }

  /* ---------- nupud ---------- */
  function bind() {
    const on = (id, f) => { const el = document.getElementById(id); if (el) el.onclick = f; };
    on('sndb', () => { SFX.setMuted(!SFX.muted); DB.set(p('ctl/mute'), SFX.muted); $('#sndb').textContent = SFX.muted ? '🔕 Heli väljas' : '🔔 Heli'; if (!SFX.muted) { SFX.unlock(); SFX.play('join'); } });
    on('fsb', toggleFS);
    on('edb', () => go(''));
    on('startb', () => { SFX.unlock(); Act.start(); });
    on('sharpb', () => { if (Date.now() - sharpT < 350) return; sharpT = Date.now(); Act.sharpen(); }); /* varuks, kui pulti pole */
    on('lockb', () => { if (locking || Act.justStarted()) return; locking = true; Act.lock(); });
    on('reopenb', () => { if (confirm('Avad selle küsimuse vastamise uuesti? Antud vastused jäävad alles ja aeg algab otsast.')) Act.reopen(); });
    on('ttoolsb', () => { const t = document.createElement('div'); t.className = 'tvmodal'; t.innerHTML = `<div class="hd2"><h3>Aeg</h3><div class="rbt"><button id="m_hold">${S().hold != null ? '▶ Aeg jookseb edasi' : '⏸ Aeg seisma'}</button><button id="m_add">+30 sekundit</button><button id="m_x">Sulge</button></div></div>`; tv.appendChild(t); t.onclick = e => { if (e.target.id === 'm_hold') Act.hold(); if (e.target.id === 'm_add') Act.add30(); if (e.target.closest('button') || e.target === t) t.remove(); }; });
    on('nextb', () => Act.next());
    on('boardb', () => Act.board());
    on('pzb', () => openPause());
    on('vopen', () => Act.voteOpen());
    on('vnext', () => { Act.voteNext(); });
    on('revb', () => Act.revealNext());
    on('vpb', () => Act.vid(S().vid && S().vid.s === 'pause' ? 'play' : 'pause'));
    on('vrb', () => Act.vid('restart'));
    on('vdone', () => { if (yt) try { yt.pauseVideo(); } catch (e) {} Act.vidDone(); });
    on('againb', () => Act.restart());
    on('replayb', () => { tin.innerHTML = V.credits(); bind(); runCredits(true); });
    on('endtest', async () => { await Act.end(); LS.del('mm-tv'); go(''); });
    const rb = $('#restartb');
    if (rb) rb.onclick = () => { rc++; clearTimeout(rt); if (rc >= 3) { rc = 0; Act.restart(); return; }
      rb.classList.add('warn'); rb.classList.toggle('danger', rc === 2); rb.textContent = rc === 1 ? 'Kindel? Vajuta veel 2 korda' : 'Kõik punktid kustuvad! Veel 1 kord';
      rt = setTimeout(() => { rc = 0; rb.classList.remove('warn', 'danger'); rb.textContent = '↺ Alusta otsast'; }, 4000); };
  }
  tin.addEventListener('click', e => { const b = e.target.closest('[data-bk]'); if (b && S().phase === 'grading') Act.mark(S().q, [b.dataset.bk], +b.dataset.v); });
  function openPause() {
    const t = document.createElement('div'); t.className = 'tvmodal';
    t.innerHTML = `<div class="hd2"><h3>⏸ Paus</h3>${pauseForm(pzSt)}<div class="rbt"><button class="main" id="pzgo">Pane paus</button><button id="pzx">Tühista</button></div></div>`;
    tv.appendChild(t); bindPauseForm(t, pzSt);
    t.querySelector('#pzgo').onclick = () => { Act.pause(pauseFromForm(pzSt, G)); t.remove(); };
    t.querySelector('#pzx').onclick = () => t.remove();
  }

  /* ---------- taimer ---------- */
  let prevLeft = null;
  function tick() {
    if (!G) return;
    const s = S();
    let left = null;
    tin.querySelectorAll('[data-timer]').forEach(el => { left = s.hold != null ? Math.ceil(s.hold / 1000) : Math.max(0, Math.ceil((s.endsAt - now()) / 1000)); el.textContent = left; el.classList.toggle('low', left <= 10 && s.hold == null); el.classList.toggle('held', s.hold != null); });
    if (s.phase === 'question' && left != null && left !== prevLeft) { if (prevLeft != null && left > 0 && left <= 10 && s.hold == null) snd(left <= 3 ? 'tickhi' : 'tick'); prevLeft = left; }
    if (s.phase === 'question' && !locking && (!s.vid || s.vid.s === 'done')) {
      /* vastamine lõpeb ainult siis, kui aeg saab otsa või saatejuht vajutab „Lõpeta vastamine“ */
      if (s.endsAt && s.hold == null && now() > s.endsAt + 900) { locking = true; Act.lock(); }
    }
    if (s.phase === 'reveal') { const r = revShown(); if (r !== tick.rev) { if (tick.rev != null && r > tick.rev && r >= Game.players(G).length) burst(); tick.rev = r; patch(); } }
    if ((s.rev || 0) !== tick.revReq) { if (tick.revReq != null && (s.rev || 0) > tick.revReq && s.phase === 'reveal') snd((s.rev || 0) >= Game.players(G).length ? 'winner' : 'place'); tick.revReq = s.rev || 0; }
    if (s.phase === 'voteres' && (s.bq || 0) !== tick.bq) { if (tick.bq != null && (s.bq || 0) > tick.bq) snd('place'); tick.bq = s.bq || 0; }
    pauseTick();
    if (G.meta.test) Bots.step(G, Z, code);
  }
  setInterval(tick, 250);
  setInterval(() => { if (G) { const b = tin.querySelector('[data-slot="badge"]'); if (b) patch(); } }, 5000);

  /* ---------- käivitus ---------- */
  hall = await Lib.hall().catch(() => []);
  DB.on('games/' + code, async v => {
    const first = G === undefined; G = v; Act.G = v;
    if (first && G) {
      Z = await Lib.gameQuiz(code, G.meta.quiz); Act.Z = Z;
      const bg = G.meta.th === 'oma' && G.meta.bgimg ? await getMedia(G.meta.bgimg, 'tv') : null;
      applyTheme(G.meta, document.documentElement, bg);
      document.title = G.meta.title || 'Mälumäng';
      if (Z) (async () => { for (const q of Z.qs) { if (q.img) await getMedia(q.img, 'tv'); if ((q.pos === 'blur' || q.pos === 'tiles' || q.pos === 'zoom') && q.bl) for (const b of q.bl) await getMedia(b, 'tv'); } })();
      tick.rev = revShown(); tick.revReq = S().rev || 0; tick.bq = S().bq || 0;
      Object.keys(G.react || {}).forEach(k => seenRx[k] = 1);
    }
    render(); if (G && G.meta) Act.ordLate();
  });
}
