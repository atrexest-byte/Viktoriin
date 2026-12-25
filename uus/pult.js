'use strict';
/* =====================================================================
   PULT: saatejuhi telefon. Õige vastus, kõigi vastused, hindamine, kõik nupud.
   ===================================================================== */
async function startPult(root) {
  applyTheme({ th: 'joul' });
  let code = null, G, Z = null, unsub = null, key = '', sub = null, fixQ = null, edId = null, delId = null, pzSt = {}, msgTo = new Set(), msgAll = false;
  root.innerHTML = `<div class="pult" id="pu"><p class="muted">Otsin teleris käivat mängu…</p></div>`;
  const app = $('#pu');
  watchConnection('Ühendan uuesti…');
  const p = s => `games/${code}/${s}`;
  const S = () => Game.S(G), N = () => Game.N(G);
  let ntOpen = false; const nextQ = () => S().phase === 'lobby' ? 0 : S().q + 1;
  const fq = i => (Z && Z.qs[i]) || { q: (G.qs && G.qs[i] && G.qs[i].q) || '', a: '' };
  const tagq = (t, q) => `<span class="tg" style="font-size:12px">${t} <b>${q + 1}</b> / ${N()}</span>`;
  const av = x => `<img src="${esc(Game.avatar(x))}" alt="">`;

  /* hääled, avamised */
  const top = () => Act.voteTop();
  /* ruudud: kohalik valik, mis saadetakse kohe teele (vajutused koondatakse) */
  let tOpen = null, tKey = '', tT = null, sharpT = 0;
  const tState = () => { const s = S(), k = code + ':' + s.q + ':' + (s.at || 0); if (k !== tKey) { tKey = k; tOpen = new Set(s.to || []); } return tOpen; };
  const tPush = () => { clearTimeout(tT); tT = setTimeout(() => Act.tiles([...tOpen].sort((a, b) => a - b)), 250); };
  const tilesHTML = () => { const s = S(), z = Z && Z.qs[s.q]; if (!z || !z.tg) return ''; const [C, R] = z.tg, N = C * R, op = tState(), src = MEDIA[z.img] && MEDIA[z.img].tv, l = tileLevel(op.size, N);
    if (!src) getMedia(z.img, 'tv').then(() => { const el = app.querySelector('[data-slot=blurc]'); if (el) el._h = null; patch(); });
    return `<div class="blurc"><span class="bdots">🟩 ${op.size}/${N} ruutu lahti · õige vastus annab praegu ${6 - l} p</span>
      <div class="tpick" style="aspect-ratio:${z.tg[2] || C}/${z.tg[3] || R}">${src ? `<img src="${src}" alt="">` : ''}<div class="tgrid" style="grid-template-columns:repeat(${C},1fr);grid-template-rows:repeat(${R},1fr)">${Array.from({ length: N }, (_, i) => `<button type="button" data-tile="${i}" class="${op.has(i) ? 'on' : ''}" aria-label="Ruut ${i + 1}">${op.has(i) ? '' : i + 1}</button>`).join('')}</div></div>
      <span class="muted small">Koputa ruudule: see avaneb kohe teleris ja kõigi telefonides. Uuesti koputades sulgub.</span>
      <button class="gold" data-a="tilesall" ${op.size >= N ? 'disabled' : ''}>${op.size >= N ? '✓ Kogu pilt on lahti' : 'Ava kogu pilt'}</button></div>`; };
  const SLOT = {
    blurc: () => { if (S().tn) return tilesHTML(); const s = S(), l = s.bl || 1; return `<div class="blurc"><span class="bdots">${blurDots(s)}</span><button class="gold" data-a="sharpen" ${l >= 5 ? 'disabled' : ''}>${l >= 5 ? (s.bz ? '✓ Kogu pilt on näha' : '✓ Pilt on terav') : s.bz ? `🔎 Suumi välja (${l + 1}/5)` : `🔍 Teravamaks (${l + 1}/5)`}</button><span class="muted small">Õige vastus annab ${6 - l} p, kui vastatakse praegu. Mida varem, seda rohkem.</span></div>`; },
    tm: () => { const s = S(); if (!s.endsAt) return ''; const l = s.hold != null ? Math.ceil(s.hold / 1000) : Math.max(0, Math.ceil((s.endsAt - now()) / 1000)); return `<span class="tm${s.hold != null ? ' held' : ''}">${l}</span>`; },
    status: () => { const q = S().q, ps = Game.players(G); return `<li><b>${ps.filter(([id]) => Game.ans(G, q, id) != null).length} / ${ps.length} vastanud</b><span></span></li>` + ps.map(([id, x]) => `<li><span>${av(x)}${esc(x.name)}${Game.jok(G, id, q) ? ' 🎄' : ''}</span>${Game.ans(G, q, id) != null ? '<span class="ok">✓ vastas</span>' : x.on === false ? '<span class="x">📵 ühendus kadus</span>' : '<span class="w">… mõtleb</span>'}</li>`).join(''); },
    lobbyl: () => { const ps = Game.players(G); if (!ps.length) return '<li><span class="w">Ootame mängijaid…</span></li>'; return ps.map(([id, x]) => `<li><span>${av(x)}${esc(x.name)}</span><span style="display:flex;gap:8px;align-items:center"><button class="mbt" data-msgto="${esc(id)}" aria-label="Saada sõnum: ${esc(x.name)}">✉️</button>${x.pre && x.pre.n ? (x.pre.d >= x.pre.n ? '<span class="ok">✓ valmis</span>' : `<span class="w">🖼 ${x.pre.d}/${x.pre.n}</span>`) : x.on === false ? '<span class="x">📵</span>' : '<span class="ok">✓</span>'}</span></li>`).join(''); },
    groups: () => groupsHTML(S().q),
    gcnt: () => { const q = S().q, ps = Game.players(G); return `${ps.filter(([id]) => Game.mark(G, q, id) != null).length} / ${ps.length} hinnatud`; },
    fixg: () => fixQ == null ? '' : groupsHTML(fixQ, true),
    mini: () => { if (fixQ == null) return ''; const rows = Game.table(G); return rows.slice(0, 5).map(r => `<div><span>${r.pl}. ${esc(r.name)}</span><span>${r.s}</span></div>`).join(''); },
    pls: () => playersHTML(),
    msgto: () => { const ps = Game.players(G); return `<button class="mch${msgAll ? ' on' : ''}" data-mall>👥 Kõigile</button>` + ps.map(([id, x]) => `<button class="mch${!msgAll && msgTo.has(id) ? ' on' : ''}" data-msel="${esc(id)}">${av(x)}${esc(x.name)}</button>`).join(''); },
    msgsend: () => { const n = msgAll ? Game.players(G).length : [...msgTo].filter(id => G.players && G.players[id]).length; return n ? (msgAll ? 'Saada kõigile ✉️' : (n === 1 ? `Saada: ${G.players[[...msgTo].find(id => G.players[id])].name} ✉️` : `Saada ${n} mängijale ✉️`)) : 'Vali enne, kellele'; },
    msglog: () => { const ms = Object.values(G.msgs || {}).sort((a, b) => b.t - a.t).slice(0, 8), seen = G.msgseen || {}; if (!ms.length) return '';
      return '<b class="small" style="display:block;margin:4px 0">Saadetud</b><ul class="rl">' + ms.map(m => { const ids = m.to === 'all' ? Game.players(G).map(([id]) => id) : (m.to || []).filter(id => G.players && G.players[id]), r = ids.filter(id => (seen[id] || 0) >= m.t).length, who = m.to === 'all' ? 'Kõigile' : ids.map(id => G.players[id].name).join(', ');
        return `<li style="display:block"><span class="muted small">${esc(who)} · ${r === ids.length && ids.length ? '<span class="ok">✓ loetud</span>' : `loetud ${r}/${ids.length}`}</span><br>${esc(m.x)}</li>`; }).join('') + '</ul>'; },
    vcnt: () => { const ps = Game.players(G); return `${ps.filter(([id]) => G.votes && G.votes[id] != null).length} / ${ps.length} hääletanud`; },
    vres: () => { const t = top(), b = S().bq || 0; return t.length ? t.map((x, k) => `<li><span>${k + 1}. koht · ${x.i + 1}. küsimus</span><span class="${t.length - k <= b ? 'ok' : 'w'}">${x.v} ${x.v === 1 ? 'hääl' : 'häält'}${t.length - k <= b ? ' ✓' : ''}</span></li>`).join('') : '<li><span class="w">Hääli ei tulnud</span></li>'; },
    revl: () => { const rows = Game.table(G), n = rows.length, r = S().rev || 0; return rows.map((x, i) => `<li><span>${x.pl}. ${av(x.p)}${esc(x.name)}</span><span class="${i >= n - r ? 'ok' : 'w'}">${x.s}${i >= n - r ? ' ✓' : ''}</span></li>`).join(''); },
    rbtn: () => { const s = S(), n = Game.players(G).length, r = s.rev || 0, rows = Game.table(G); return r < n ? (r === n - 1 ? 'Ava võitja 🏆' : `Ava ${rows[n - 1 - r].pl}. koht 🥁`) : 'Lõputiitrid 🎬'; },
    vbtn: () => { const t = top(), b = S().bq || 0; return b >= t.length ? 'Edasi lõpptulemuste juurde →' : `Ava ${t.length - b}. koht`; },
    vidst: () => { const v = S().vid || {}; return ({ wait: 'video algab', play: 'video mängib', pause: 'video peatatud', restart: 'video mängib' })[v.s] || ''; },
    vpb: () => (S().vid && S().vid.s === 'pause') ? '▶ Jätka videot' : '⏸ Peata',
    /* järgmise küsimuse aeg: tavaliselt üks väike rida, valikud avanevad vajutades */
    nt: () => { const q = nextQ(), t = Act.time(q), ch = t !== Act.time0(); if (q >= N()) return '';
      return ntOpen ? `<div class="ntr">${TIMES.map(([v, l]) => `<button data-nt="${v}" data-q="${q}" aria-pressed="${v === t}">${l}</button>`).join('')}</div><span class="muted small">Kehtib ainult sellele küsimusele.</span>`
        : `<div class="ntl${ch ? ' ch' : ''}"><span>⏱ ${timeLabel(t)}${ch ? ' · ainult see küsimus' : ''}</span><button data-nto>Muuda aega</button></div>`; },
    nxb: () => { const q = nextQ(), t = Act.time(q); if (q >= N()) return 'Õhtu parim küsimus ⭐'; return `${q ? 'Järgmine küsimus' : 'Alusta mängu'}${t !== Act.time0() ? ' · ' + timeLabel(t).toLowerCase() : ''} →`; },
    hold: () => S().hold != null ? '▶ Aeg jookseb edasi' : '⏸ Aeg seisma',
    snd: () => (G.ctl && G.ctl.mute) ? '🔔 Heli sisse' : '🔇 Heli välja'
  };
  function groupsHTML(q, fix) {
    const gs = Game.groups(G, q);
    return gs.map(g => { const ms = g.ids.map(id => Game.mark(G, q, id)), m = ms[0], same = ms.every(x => x === m), multi = g.ids.length > 1;
      const nm = multi ? `${g.ids.length} mängijat: ${g.ids.map(id => esc(G.players[id].name)).join(', ')}` : esc(G.players[g.ids[0]].name) + (Game.jok(G, g.ids[0], q) ? ' · 🎄 joker ×2' : '');
      return `<div class="${multi ? 'grp' : ''}"><span class="nm">${nm}</span><span class="an${g.a == null ? ' none' : ''}">${g.a == null ? 'vastus puudub' : esc(g.a)}${multi ? ` <em class="x4">×${g.ids.length}</em>` : ''}${Game.isBlur(G, q) && g.a != null ? ` <em class="x4">${G.qs[q].bl === 3 ? '🟩' : G.qs[q].bl === 2 ? '🔎' : '🔍'} ${Game.alv(G, q, g.ids[0])}. aste</em>` : ''}</span><span class="ps">${Game.isBlur(G, q) && g.a != null ? (bp => `<i role="button" tabindex="0" data-g="${esc(g.ids.join(','))}" data-q="${q}" data-v="0" class="${same && m === 0 ? 'z' : ''}">0</i><i role="button" tabindex="0" class="wide ${same && m === bp ? 'on' : ''}" data-g="${esc(g.ids.join(','))}" data-q="${q}" data-v="b">✓ Õige · ${bp} p</i>`)(Game.blurPts(G, q, g.ids[0])) : (G.qs[q] && G.qs[q].ot ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]).map(v => `<i role="button" tabindex="0" data-g="${esc(g.ids.join(','))}" data-q="${q}" data-v="${v}" class="${same && m === v ? (v ? 'on' : 'z') : ''}">${v}</i>`).join('')}</span></div>`; }).join('') || '<p class="muted">Mängijaid pole</p>';
  }
  function playersHTML() {
    const ps = Game.players(G), d = Act.dupPair(), tot = Object.fromEntries(Game.table(G).map(r => [r.id, r.s]));
    return `${d ? `<div class="dup"><span>Võib-olla sama inimene: <b>${esc(d[0][1].name)}</b> ja <b>${esc(d[1][1].name)}</b> (telefon liitus uuesti)</span><button class="b sm" data-merge="${esc(d[0][0])},${esc(d[1][0])}" style="min-height:36px">🔗 Ühenda üheks</button></div>` : ''}
    <div class="pm">${ps.map(([id, x]) => `<div class="pmr">${av(x)}${edId === id ? `<input value="${esc(x.name)}" data-ein maxlength="20">` : `<span class="nm">${esc(x.name)}${x.bot ? ' 🧪' : ''}<small>${tot[id] || 0} punkti${x.on === false ? ' · 📵' : ''}</small></span>`}<span class="ac">${edId === id ? `<button data-eok aria-label="Salvesta">✓</button>` : delId === id ? `<button data-dok aria-label="Kinnita eemaldamine" style="background:var(--acc);border-color:var(--acc)">🗑</button><button data-dno aria-label="Tühista">✕</button>` : `<button data-msgto="${esc(id)}" aria-label="Saada sõnum">✉️</button><button data-ed="${esc(id)}" aria-label="Muuda nime">✏️</button><button data-del="${esc(id)}" aria-label="Eemalda">🗑</button>`}</span></div>`).join('') || '<p class="muted">Mängijaid pole</p>'}</div>
    ${delId && G.players[delId] ? `<div class="chg">Eemaldada ${esc(G.players[delId].name)}? Vajuta punast nuppu uuesti. Tema vastused ja punktid kustuvad.</div>` : ''}`;
  }

  /* ---------- vaated ---------- */
  const head = () => `<div class="rmh"><b style="font:600 17px/1.15 'Playfair Display',serif">${esc(G.meta.title)}</b><span class="pill">🎮 ${esc(code)}${G.meta.test ? ' · 🧪' : ''}</span></div>`;
  const menu = () => `<div class="pmenu"><button data-sub="fix">✏️ Muuda punkte</button><button data-sub="pl">👥 Mängijad</button><button data-sub="msg" style="grid-column:1/-1">✉️ Sõnumid mängijatele</button></div>`;
  function viewKey() {
    if (!code) return 'none';
    if (G === undefined) return 'load';
    if (!G || !G.meta) return 'none';
    if (sub) return 'sub:' + sub + ':' + (fixQ ?? '');
    const s = S();
    if (s.pause) return 'pause';
    if (s.phase === 'question' && s.vid && s.vid.s !== 'done') return 'video:' + s.q;
    return s.phase + ':' + s.q + (s.phase === 'question' ? ':' + (s.endsAt ? 1 : 0) : '');
  }
  const PV = {
    load: () => '<p class="muted">Laadin…</p>',
    none: () => `<div class="pair" style="margin-top:40px"><span class="logo" style="width:56px;height:56px">${LOGO}</span><b class="big">Teleris ei käi praegu mängu</b><p class="muted">Ava teleris mäng (avalehel „▶ Mängi“). Pult leiab selle ise üles.</p><div class="rbt" style="width:100%"><button data-go="home">✏️ Avaleht ja redaktor</button></div></div>`,
    lobby: () => `${head()}<p class="muted">Ootevaade · teleris on QR-kood</p><ul class="rl" data-slot="lobbyl"></ul><div class="nx"><small>ESIMENE KÜSIMUS</small><div data-slot="nt"></div></div><div class="rbt"><button class="main" data-a="start" data-slot="nxb"></button><button data-a="pause">⏸ Paus</button></div>${menu()}`,
    question: () => { const q = S().q, x = fq(q); return `${head()}<div class="rmh">${tagq('Küsimus', q)}<span data-slot="tm"></span></div><p class="rq">${esc(x.q)}</p><div class="sec"><small>🔒 ÕIGE VASTUS, NÄED AINULT SINA</small><b>${esc(x.a)}</b>${x.n ? `<p class="muted small" style="margin-top:4px">📝 ${esc(x.n)}</p>` : ''}</div>${G.qs[q] && G.qs[q].bl ? '<div data-slot="blurc"></div>' : ''}<ul class="rl" data-slot="status"></ul>
      <div class="rbt">${S().endsAt ? `<div class="r2"><button data-a="hold" data-slot="hold"></button><button data-a="add30">+30 s</button></div><button class="main" data-a="lock">Lõpeta vastamine</button>` : `<button class="gold" data-a="lock" style="min-height:54px">🔒 Lukusta vastused</button>`}</div>${menu()}`; },
    video: () => { const q = S().q, x = fq(q); return `${head()}<div class="rmh">${tagq('Videoküsimus ·', q)}<span class="pill" data-slot="vidst"></span></div><p class="rq">${esc(x.q)}</p><div class="sec"><small>🔒 ÕIGE VASTUS, NÄED AINULT SINA</small><b>${esc(x.a)}</b></div>
      <div class="rbt"><div class="r2"><button data-a="vpause" data-slot="vpb"></button><button data-a="vrestart">↺ Algusest</button></div><button data-a="vdone">⏭ Jäta video vahele</button><button class="main" data-a="vdone">▶ Alusta vastamist</button></div><ul class="rl" data-slot="status"></ul>${menu()}`; },
    grading: () => { const q = S().q, x = fq(q), nx = q < N() - 1 ? fq(q + 1) : null; return `${head()}<div class="rmh">${tagq('Hindamine ·', q)}<span class="muted small" data-slot="gcnt"></span></div><div class="sec"><small>ÕIGE VASTUS</small><b>${esc(x.a)}</b>${x.n ? `<p class="muted small" style="margin-top:4px">📝 ${esc(x.n)}</p>` : ''}</div><p class="muted small">Täpselt samad vastused on ühel real: üks vajutus annab punktid kõigile.</p><div class="ga" data-slot="groups"></div>
      ${nx ? `<div class="nx"><small>JÄRGMINE KÜSIMUS (${q + 2})</small>${esc(nx.q)}<div data-slot="nt"></div></div>` : ''}<div class="rbt"><button class="main" data-a="board">Näita seisu →</button><div class="r2"><button data-a="pause">⏸ Paus</button><button data-a="reopen">↩ Ava vastamine uuesti</button></div></div>${menu()}`; },
    board: () => { const q = S().q, nx = q < N() - 1 ? fq(q + 1) : null, sec = q >= Game.hide(G) && Game.hide(G) < N(), rows = Game.table(G, q);
      return `${head()}<div class="rmh">${tagq('Seis ·', q)}<span class="pill">${sec ? '🤫 salajane' : 'teleris'}</span></div>${sec ? '<p class="muted small">Teleris on näha ainult selle küsimuse punktid. Sina näed siin ka kogusummat.</p>' : ''}<ul class="rl">${rows.map(r => `<li><span>${r.pl}. ${av(r.p)}${esc(r.name)}</span><span><span class="ok">${r.g ? '+' + r.g : ''}</span> <b>${r.s}</b></span></li>`).join('')}</ul>
      ${nx ? `<div class="nx"><small>JÄRGMINE KÜSIMUS (${q + 2})</small>${esc(nx.q)}<div data-slot="nt"></div></div>` : ''}<div class="rbt"><button class="main" data-a="next" data-slot="nxb"></button><div class="r2"><button data-a="pause">⏸ Paus</button></div></div>${menu()}`; },
    pause: () => { const pz = S().pause; return `${head()}<div class="center" style="margin:16px 0"><span style="font-size:46px;line-height:1">${esc(pz.ic || '⏸')}</span><b class="big">${esc(pz.ti)}</b><span class="muted">${pz.until ? 'Teleris loeb aeg maha' : 'Ilma ajata'}${pz.show ? ' · seis on teleris' : ''}</span></div><div class="rbt"><button class="main" data-a="unpause">▶ Jätka mängu</button></div>${menu()}`; },
    vote: () => `${head()}<div class="rmh"><span class="tg" style="font-size:12px">⭐ Õhtu parim küsimus</span><span class="pill" data-slot="vcnt"></span></div><p class="muted">Mängijad hääletavad telefonis. Teleris on näha, kes on juba hääletanud.</p><div class="rbt"><button class="main" data-a="vopen">Ava tulemused →</button></div>${menu()}`,
    voteres: () => `${head()}<div class="rmh"><span class="tg" style="font-size:12px">⭐ Tulemused</span></div><ul class="rl" data-slot="vres"></ul><div class="rbt"><button class="main" data-a="vnext" data-slot="vbtn"></button></div>${menu()}`,
    reveal: () => `${head()}<div class="rmh"><span class="tg" style="font-size:12px">🏆 Kohtade avamine</span></div><ul class="rl" data-slot="revl"></ul><div class="rbt"><button class="main" data-a="rev" data-slot="rbtn"></button></div>${menu()}`,
    credits: () => `${head()}<div class="center" style="margin:20px 0"><span style="font-size:46px">🎬</span><b class="big">Lõputiitrid jooksevad</b><span class="muted">Aitäh ja häid jõule!</span></div><div class="rbt">${G.meta.test ? '<button class="gold" data-a="endtest">■ Lõpeta proov</button>' : '<button data-a="again">↻ Mängi uuesti samade mängijatega</button>'}<button data-go="home">✏️ Avaleht</button></div>${menu()}`,
    sub: k => {
      if (sub === 'pl') return `<div class="rmh"><button class="b q sm" data-back style="min-height:36px">← Tagasi mängu</button><span class="pill">${Game.players(G).length} mängijat</span></div><div data-slot="pls"></div>`;
      if (sub === 'msg') return `<div class="rmh"><button class="b q sm" data-back style="min-height:36px">← Tagasi mängu</button><span class="tg" style="font-size:12px">✉️ Sõnumid</span></div><p class="muted small">Sõnum ilmub mängija telefoni ülaossa ja kaob mõne sekundi pärast ise. Vali üks või mitu mängijat.</p><div class="mto" data-slot="msgto"></div>
        <div class="mtpl">${['Vaata telerit! 📺', 'Kas oled veel mängus? 🙂', 'Vasta julgelt, aega on veel ⏱', 'Lae telefoni akut 🔋', 'Tule tagasi laua juurde 🎄'].map(t => `<button data-mtpl="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <textarea id="mtx" maxlength="200" rows="3" placeholder="Kirjuta sõnum…" class="mtx"></textarea><div class="rbt"><button class="main" data-msend data-slot="msgsend"></button></div><div data-slot="msglog"></div>`;
      if (sub === 'pz') return `<div class="rmh"><button class="b q sm" data-back style="min-height:36px">← Tagasi</button><span class="tg" style="font-size:12px">⏸ Paus</span></div><div class="pzopts" id="pzf">${pauseForm(pzSt)}</div><div class="rbt"><button class="main" data-a="pzgo">Pane paus</button></div>`;
      if (fixQ == null) { const last = Math.max(Game.lastScored(G), S().phase === 'grading' ? S().q : -1); return `<div class="rmh"><button class="b q sm" data-back style="min-height:36px">← Tagasi mängu</button><span class="tg" style="font-size:12px">✏️ Muuda punkte</span></div><span class="muted small">${last + 1} küsimust käidud. Teleris parandusi ei näe, seis arvutab end ise ümber.</span><div class="rml">${Array.from({ length: last + 1 }, (_, i) => `<button class="rmi" data-fq="${i}"><span class="n">${i + 1}</span><span class="t">${esc(fq(i).q)}</span><span class="c">›</span></button>`).join('') || '<p class="muted">Ühtegi küsimust pole veel hinnatud.</p>'}</div>`; }
      return `<div class="rmh"><button class="b q sm" data-fback style="min-height:36px">← Küsimused</button><span class="tg" style="font-size:12px">Küsimus <b>${fixQ + 1}</b></span></div><div class="sec"><small>ÕIGE VASTUS</small><b>${esc(fq(fixQ).a)}</b></div><div class="ga" data-slot="fixg"></div><span class="muted small">Seis praegu:</span><div class="mini" data-slot="mini"></div>`;
    }
  };
  function render() {
    const k = viewKey();
    if (k !== key) { key = k; ntOpen = false; const v = k.split(':')[0]; app.innerHTML = (PV[v] || PV.none)(k); if (sub === 'pz') bindPauseForm($('#pzf'), pzSt); window.scrollTo(0, 0); }
    patch();
  }
  function patch() {
    if (!G || !G.meta) return;
    app.querySelectorAll('[data-slot]').forEach(el => { if (el.dataset.slot === 'pls' && edId && el.querySelector('[data-ein]')) return; const f = SLOT[el.dataset.slot]; if (!f) return; const h = f(); if (el._h !== h) { el.innerHTML = h; el._h = h; } });
    const inp = app.querySelector('[data-ein]'); if (inp && !inp._b) { inp._b = 1; inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); inp.onkeydown = e => { if (e.key === 'Enter') saveName(); }; }
  }
  const saveName = () => { const i = app.querySelector('[data-ein]'), v = i && i.value.trim().slice(0, 20); if (v && edId) Act.rename(edId, v); edId = null; repl(); };
  const repl = () => { const el = app.querySelector('[data-slot=pls]'); if (el) { el._h = null; } patch(); };

  app.addEventListener('click', e => {
    const t = e.target.closest('button,[data-g]'); if (!t) return; const d = t.dataset;
    SFX.unlock();
    if (d.tile != null) { const op = tState(), i = +d.tile; op.has(i) ? op.delete(i) : op.add(i); const el = app.querySelector('[data-slot=blurc]'); if (el) el._h = null; patch(); tPush(); if (navigator.vibrate) navigator.vibrate(8); return; }
    if (d.go === 'home') { go(''); return; }
    if (d.nto != null) { ntOpen = true; patch(); return; }
    if (d.nt != null) { ntOpen = false; Act.setTime(+d.q, +d.nt); patch(); if (navigator.vibrate) navigator.vibrate(10); return; }
    if (d.sub) { sub = d.sub; fixQ = null; render(); return; }
    if (d.back != null) { sub = null; edId = delId = null; render(); return; }
    if (d.fq != null) { fixQ = +d.fq; key = ''; render(); return; }
    if (d.fback != null) { fixQ = null; key = ''; render(); return; }
    if (d.g != null) { const ids = d.g.split(','), q = +d.q; if (d.v === 'b') Act.blurMark(q, ids); else Act.mark(q, ids, +d.v); if (navigator.vibrate) navigator.vibrate(10); return; }
    if (d.ed != null) { edId = d.ed; delId = null; repl(); return; }
    if (d.eok != null) { saveName(); return; }
    if (d.del != null) { delId = d.del; edId = null; repl(); return; }
    if (d.dno != null) { delId = null; repl(); return; }
    if (d.dok != null) { const id = delId; delId = null; Act.removePlayer(id).then(() => say('Mängija eemaldatud.')); return; }
    if (d.msgto) { msgAll = false; msgTo = new Set([d.msgto]); sub = 'msg'; render(); return; }
    if (d.mall != null) { msgAll = !msgAll; if (msgAll) msgTo.clear(); patch(); return; }
    if (d.msel) { msgAll = false; msgTo.has(d.msel) ? msgTo.delete(d.msel) : msgTo.add(d.msel); patch(); return; }
    if (d.mtpl) { const tx = $('#mtx'); if (tx) { tx.value = d.mtpl; tx.focus(); } return; }
    if (d.msend != null) { const tx = $('#mtx'), x = tx && tx.value.trim().slice(0, 200), ids = [...msgTo].filter(id => G.players && G.players[id]);
      if (!x) { if (tx) tx.focus(); return; } if (!msgAll && !ids.length) { say('Vali enne, kellele sõnum läheb.'); return; }
      DB.push(p('msgs'), { to: msgAll ? 'all' : ids, x, t: now() }).then(() => { tx.value = ''; say('Sõnum saadetud ✉️'); if (navigator.vibrate) navigator.vibrate(15); }); return; }
    if (d.merge) { const [a, b] = d.merge.split(','); Act.merge(a, b).then(() => say('Ühendatud: vastused ja punktid on nüüd ühe nime all.')); return; }
    const A = {
      start: () => Act.start(), tilesall: () => { const z = Z && Z.qs[S().q]; if (!z || !z.tg) return; const op = tState(); for (let i = 0; i < z.tg[0] * z.tg[1]; i++) op.add(i); const el = app.querySelector('[data-slot=blurc]'); if (el) el._h = null; patch(); tPush(); }, sharpen: () => { if (Date.now() - (sharpT || 0) < 350) return; sharpT = Date.now(); Act.sharpen(); if (navigator.vibrate) navigator.vibrate(10); }, lock: () => { if (Act.justStarted()) { say('Küsimus algas just. Kui tahad tõesti lukustada, vajuta mõne sekundi pärast uuesti.'); return; } Act.lock(); }, board: () => Act.board(), reopen: () => { if (confirm('Avad selle küsimuse vastamise uuesti? Antud vastused jäävad alles ja aeg algab otsast.')) Act.reopen(); }, hold: () => Act.hold(), add30: () => Act.add30(), next: () => Act.next(),
      pause: () => { sub = 'pz'; render(); }, pzgo: () => { Act.pause(pauseFromForm(pzSt, G)); sub = null; render(); }, unpause: () => Act.unpause(),
      mute: () => DB.set(p('ctl/mute'), !(G.ctl && G.ctl.mute)),
      vpause: () => Act.vid(S().vid && S().vid.s === 'pause' ? 'play' : 'pause'), vrestart: () => Act.vid('restart'), vdone: () => Act.vidDone(),
      vopen: () => Act.voteOpen(), vnext: () => Act.voteNext(), rev: () => { if (Date.now() - (A.revT || 0) < 1600) return; A.revT = Date.now(); Act.revealNext(); },
      again: () => Act.restart(), endtest: async () => { await Act.end(); go(''); }
    };
    if (d.a && A[d.a]) A[d.a]();
  });
  app.addEventListener('keydown', e => { const b = e.target.closest('[data-g]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.click(); } });

  /* ---------- ühenda teleri mänguga ---------- */
  async function follow(c) {
    c = c || null; if (c === code) { if (!c) render(); return; }
    if (unsub) unsub(); code = c; Act.code = c; G = undefined; Z = null; key = ''; sub = null;
    if (!c) { render(); return; }
    unsub = DB.on('games/' + c, async v => {
      const first = G === undefined; G = v; Act.G = v;
      if (first && G && G.meta) { Z = await Lib.gameQuiz(c, G.meta.quiz); Act.Z = Z; }
      render(); if (G && G.meta) Act.ordLate();
    });
  }
  DB.on(`${LIB}/live`, v => follow(v && v.code));
  setInterval(() => { if (code && G && G.meta) DB.set(p('pult'), now()); }, 5000);
  setInterval(() => { if (G && G.meta && S().phase === 'question') patch(); }, 500);
  /* kui teleri vaade pole lahti (näiteks telefon on taustal), hoiab pult mängu käigus: lõpetab vastamise aja möödudes ja paneb proovimängijad vastama */
  let pLock = '';
  setInterval(() => {
    if (!G || !G.meta || !code) return; const s = S();
    if (s.phase === 'question' && s.endsAt && s.hold == null && (!s.vid || s.vid.s === 'done') && now() > s.endsAt + 2000 && pLock !== code + ':' + s.q + ':' + (s.at || 0)) { pLock = code + ':' + s.q + ':' + (s.at || 0); Act.lock(); }
    if (G.meta.test && Z && (s.phase === 'lobby' || s.phase === 'question' || s.phase === 'vote')) Bots.step(G, Z, code);
  }, 1000);
  keepAwake();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { keepAwake(); if (code && G) DB.set(p('pult'), now()); } });
}
