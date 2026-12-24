'use strict';
/* =====================================================================
   MÄNGIJA TELEFON: konto pole vaja, nimi + pilt ja ongi mängus
   ===================================================================== */
async function startPlayer(root, code) {
  const pidKey = 'mm-pid-' + code;
  let pid = SS.get(pidKey); if (!pid) { pid = rid(10); SS.set(pidKey, pid); }
  let G, key = '', editing = false, draft = '', nameDraft = '', claim = null, nameErr = '', pick = { k: AVS[0].k, self: '' }, cool = false, vq = '', vpick = null, vEdit = false, weak = false, wasOff = false, wasOn = false, joined = false;
  const p = s => `games/${code}/${s}`;
  root.innerHTML = `<div class="phone" id="ph"><p class="muted">Laadin…</p></div><div class="netb ok" id="netok" hidden><span>✓</span><span>Ühendus taastatud<small>Kõik on alles.</small></span></div>`;
  const app = $('#ph');
  watchConnection('Ühendan uuesti… Vastus ja punktid on alles.');
  DB.conn(c => { if (!c) wasOff = wasOn; else if (wasOff) { wasOff = false; const n = $('#netok'); n.hidden = false; setTimeout(() => n.hidden = true, 3500); if (me()) markOn(); } if (c) wasOn = true; });

  const S = () => Game.S(G), N = () => Game.N(G), me = () => { const x = G && G.players && G.players[pid]; return x && x.name ? x : null; };
  const late = () => { const s = S(); return s.phase === 'question' && s.endsAt && s.hold == null && now() > s.endsAt; };
  const tag = q => `<span class="tg">Küsimus <b>${q + 1}</b> / ${N()}</span>`;
  const brand = (h, sub) => `<div class="brand"><span class="logo">${iconHTML(G && G.meta)}</span><div><h1>${esc(h)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div></div>`;
  const jmax = () => Game.set(G).jok ?? 1;
  const secret = q => q >= Game.hide(G) && Game.hide(G) < N();
  /* pooleli vastus: hoitakse telefonis, kuni see on saadetud (kordusmängul on oma võti, et vana tekst kaasa ei tuleks) */
  const dkey = () => 'mm-d-' + code + '-' + ((G && G.meta && G.meta.run) || 0) + '-' + S().q;
  let dmem = {}, autoQ = '';
  const dGet = () => LS.get(dkey()) || dmem[dkey()] || '', dSet = v => { dmem = { [dkey()]: v }; LS.set(dkey(), v); }, dDel = () => { dmem = {}; LS.del(dkey()); };
  /* aeg sai otsa või saatejuht lukustas: kirjas olev vastus läheb ise teele täpselt sellisena, nagu see on.
     Varem saadetud vastust pooleli muudatus üle ei kirjuta. */
  function flush() {
    if (!G || !G.meta || !me()) return; const s = S();
    if (!(late() && (!s.vid || s.vid.s === 'done') || s.phase === 'grading')) return;
    if (Game.ans(G, s.q, pid) != null) return;
    const v = dGet().trim().slice(0, 160); if (!v) return;
    const ot = (G.qs && G.qs[s.q] || {}).ot; dDel(); draft = ''; autoQ = dkey();
    if (ot) { const pick = v.split(',').map(Number).filter(k => ot[k] != null); if (!pick.length) return; DB.set(p(`aord/${s.q}/${pid}`), pick.join(',')); DB.set(p(`answers/${s.q}/${pid}`), pick.map(k => ot[k]).join(' → ')); }
    else { if (s.bl) DB.set(p(`alv/${s.q}/${pid}`), s.bl); DB.set(p(`answers/${s.q}/${pid}`), v); }
    if (Game.mark(G, s.q, pid) != null) DB.remove(p(`marks/${s.q}/${pid}`));
  }
  const sig = () => weak ? '<span class="sig"><span class="bars"><i style="height:4px"></i><i style="height:7px"></i><i class="off" style="height:10px"></i><i class="off" style="height:12px"></i></span>Nõrk levi</span>' : '';
  const rxbar = () => `<div class="panel" style="display:grid;gap:10px;padding:12px"><b style="font-size:14px">Saada reaktsioon telerisse</b><div class="rxbar">${RX.map(([e, n], i) => `<button class="rxb${cool ? ' cool' : ''}" data-rx="${i}" aria-label="${n}">${e}</button>`).join('')}</div></div>`;
  function markOn() { DB.set(p(`players/${pid}/on`), true); DB.onDisc(p(`players/${pid}/on`), false); }

  /* ---------- väiksed osad ---------- */
  const SLOT = {
    bdots: () => { const s = S(), a = Game.ans(G, s.q, pid) != null && G.alv && G.alv[s.q] && G.alv[s.q][pid]; return blurDots(s) + (a ? (s.tn ? ` <b>· õige vastus annab sulle ${6 - a} p</b>` : ` <b>· vastasid ${a}. astmel, õige vastus annab ${6 - a} p</b>`) : ' <b>· mida varem vastad, seda rohkem punkte</b>'); },
    pcount: () => String(Game.players(G).length),
    sig,
    pre: () => { const x = me() && me().pre; if (!x || !x.n) return ''; return x.d >= x.n ? '<span style="font-size:13px;color:var(--acc2);font-weight:700">✓ Kõik pildid on telefonis</span>' : `<span style="font-size:13px;display:flex;justify-content:space-between"><span>🖼 Pildid telefoni</span><b>${x.d} / ${x.n}</b></span><div class="pbar"><i style="width:${Math.round(x.d / x.n * 100)}%"></i></div><span class="muted" style="font-size:12px">Laeb taustal, mängida saab kohe.</span>`; },
    joker: () => { const s = S(); if (s.phase !== 'question' || !jmax()) return ''; const on = Game.jok(G, pid, s.q), used = Game.jokUsed(G, pid), left = jmax() - used;
      if (late()) return on ? '<p class="jinfo">🎄 Joker on sellel küsimusel: punktid ×2</p>' : '';
      if (!on && left <= 0) return `<p class="jinfo">🎄 ${jmax() === 1 ? 'Joker on kasutatud' : 'Kõik jokkerid on kasutatud'}</p>`;
      return `<button type="button" class="jk ${on ? 'on' : ''}" id="jokb"><span class="ji">🎄</span><span>${on ? 'Joker on sellel küsimusel ✓' : 'Kasuta jokkerit sellel küsimusel'}<small>${on ? 'Punktid lähevad topelt. Saad tühistada, kuni aeg käib.' : `Punktid lähevad topelt. Jokkereid alles: ${left}.`}</small></span></button>`; },
    mystats: () => { const r = Game.table(G), m = r.find(x => x.id === pid); if (!m) return ''; return secret(Game.lastScored(G)) && !['reveal', 'credits'].includes(S().phase) ? '<div><b>?</b>punkti kokku</div><div><b>?.</b>koht</div>' : `<div><b>${m.s}</b>punkti kokku</div><div><b>${m.pl}.</b>koht ${r.length}-st</div>`; },
    gradeinfo: () => { const q = S().q, m = Game.mark(G, q, pid), a = Game.ans(G, q, pid), j = Game.jok(G, pid, q), A = (G.ans && G.ans[q]) || {};
      if (m == null && a == null) return `<p class="big">Seekord vastust ei olnud</p><p class="muted">Õige vastus: <b style="color:var(--ink)">${esc(A.a || '')}</b></p><p class="muted small">Järgmine küsimus tuleb siia ise.</p>`;
      if (m == null) return `<p class="big">Saatejuht hindab vastuseid…</p><p class="muted">${autoQ === dkey() ? 'Vastamine lõppes. Teele läks see, mis sul kirjas oli:' : 'Sinu vastus:'}</p><div class="mine">${a ? esc(a) : '<span class="muted">vastus puudub</span>'}</div>${j ? '<p class="jinfo">🎄 Joker on sellel küsimusel: punktid ×2</p>' : ''}<p class="muted">Õige vastus: <b style="color:var(--ink)">${esc(A.a || '')}</b></p>`;
      const v = m * (j ? 2 : 1);
      return `<p class="muted">Sellest küsimusest said</p><p class="gainv ${v ? '' : 'z'}">+${v}</p>${j ? '<p class="jinfo">🎄 Joker: punktid ×2</p>' : ''}<p class="muted">Õige vastus: <b style="color:var(--ink)">${esc(A.a || '')}</b></p>`; },
    expl: () => { const A = (G.ans && G.ans[S().q]) || {}; if (!A.e && !A.img) return ''; return `<div class="pex"><b>💬 Selgitus</b>${A.img ? `<img data-mid="${esc(A.img)}" alt="">` : ''}${A.e ? `<span>${esc(A.e)}</span>` : ''}</div>`; },
    jokline: () => { if (!jmax()) return ''; const u = Game.jokUsed(G, pid), l = jmax() - u; return `<p class="jinfo">🎄 Jokkereid alles: ${l}</p>`; },
    myreveal: () => { const rows = Game.table(G), n = rows.length, r = revShown(), i = rows.findIndex(x => x.id === pid);
      if (i >= 0 && i >= n - r) { const m = rows[i]; return `<p class="muted">Sinu koht</p><p class="gainv" style="color:var(--gold)">${m.pl}.</p><p class="big">${m.s} punkti</p>${m.pl === 1 ? '<p class="big">🏆 Palju õnne!</p>' : ''}`; }
      return '<p class="drum">🥁</p><p class="big">Vaata telerit!</p><p class="muted">Kohti avatakse lõpust alates. Sinu koht pole veel selgunud…</p>'; },
    votelist: () => { const list = qList().filter(x => !vq || (x.i + 1 + ' ' + x.t + ' ' + x.a).toLowerCase().includes(vq.toLowerCase()));
      return list.map(x => `<button class="bqi" aria-pressed="${vpick === x.i}" data-bq="${x.i}"><span class="n">${x.i + 1}</span><span class="t">${esc(x.t)}</span>${x.img ? `<span class="th"><img data-mid="${esc(x.img)}" alt="" style="width:100%;height:100%;object-fit:cover"></span>` : '<span></span>'}</button>`).join('') || '<p class="muted">Ei leidnud. Proovi muud sõna.</p>'; },
    pzinfo: () => { const pz = S().pause; if (!pz) return ''; const m = pz.until ? Math.max(0, Math.ceil((pz.until - now()) / 60000)) : 0; return pz.until ? (m ? `Mäng jätkub umbes ${m} minuti pärast` : 'Mäng jätkub kohe') : 'Mäng jätkub, kui saatejuht on valmis'; }
  };
  const qList = () => Object.keys(G.qs || {}).map(Number).sort((a, b) => a - b).map(i => ({ i, t: G.qs[i].q, a: (G.ans && G.ans[i] && G.ans[i].a) || '', img: G.qs[i].img || G.qs[i].xi || '' }));
  const revDelay = r => r >= Game.players(G).length ? 2550 : 1450;
  function revShown() { const s = S(), r = s.rev || 0; if (!r) return 0; return now() >= (s.revAt || 0) + revDelay(r) ? r : r - 1; }

  /* ---------- vaated ---------- */
  function pKey() {
    if (G === null || (G && !G.meta)) return 'none';
    if (!me()) return 'join';
    const s = S();
    if (s.pause) return 'pause';
    if (s.phase === 'question') { const a = Game.ans(G, s.q, pid); return 'question:' + s.q + ':' + (late() ? (a != null ? 'done' : 'late') : (editing || a == null ? 'open' : 'done')) + ':' + (s.vid && s.vid.s !== 'done' ? 'v' : ''); }
    if (s.phase === 'grading' || s.phase === 'board') return 'grading:' + s.q + ':' + (Game.mark(G, s.q, pid) == null ? 0 : 1);
    if (s.phase === 'vote') return 'vote:' + (G.votes && G.votes[pid] != null && !vEdit ? 1 : 0);
    return (s.phase || 'lobby') + ':' + s.q;
  }
  const PV = {
    none: () => `<div class="brand"><span class="logo">${LOGO}</span><h1>Mälumäng</h1></div><div class="panel center"><p class="big">Mängu koodiga ${esc(code)} ei leitud.</p><p class="muted">Skänni teleris olev QR-kood uuesti.</p></div>`,
    join: () => claim ? `${brand(G.meta.title, G.meta.sub)}<div class="panel center"><img src="${esc(Game.avatar(claim.p))}" alt="" style="width:80px;height:80px;border-radius:50%"><p class="big">Mängus on juba ${esc(claim.p.name)}</p><p class="muted">Kas see oled sina? Näiteks telefon läks vahepeal lukku või avasid lingi uuesti.</p><button class="btn" id="claimy">Jah, jätka ${esc(claim.p.name)} nimel</button><button class="btn ghost" id="claimn">Ei, olen keegi teine</button></div>`
      : `${brand(G.meta.title, G.meta.sub)}<form class="panel" id="jf" style="display:grid;gap:12px"><label for="nm">Sinu nimi</label><input id="nm" maxlength="20" autocomplete="nickname" placeholder="Näiteks Mari" required value="${esc(nameDraft)}">${nameErr ? `<p class="err">${esc(nameErr)}</p>` : ''}
        <b style="font-size:15px">Vali endale pilt</b><div class="avg">${AVS.map(a => `<button type="button" aria-pressed="${!pick.self && pick.k === a.k}" data-av="${a.k}" aria-label="${a.n}, ${a.s}" title="${a.n} · ${a.s}"><img src="${a.url}" alt=""></button>`).join('')}</div>
        <label class="selfie">📸 Tee hoopis selfie<input type="file" accept="image/*" capture="user" id="self"></label>
        <div class="avsel"><img id="avbig" src="${esc(pick.self || AVU[pick.k])}" alt="Valitud pilt"><div><b>Sinu pilt</b><span class="muted small" id="avlab">${pick.self ? 'Sinu selfie' : (a => a.n + ' · ' + a.s)(AVS.find(a => a.k === pick.k))}</span></div></div>
        <button class="btn" type="submit">Liitu mänguga →</button><p class="muted small">Mängu kood ${esc(code)}</p></form>`,
    lobby: () => `<span data-slot="sig"></span>${brand('Oled mängus', G.meta.title)}<div class="panel center"><img src="${esc(Game.avatar(me()))}" alt="" style="width:84px;height:84px;border-radius:50%;box-shadow:0 0 0 3px var(--gold)"><p class="big">Tere, ${esc(me().name)}!</p><p class="muted">Vaata telerit, mäng algab kohe. Küsimused tulevad siia ja vastuse kirjutad ise.</p><p>Mängijaid praegu: <b data-slot="pcount"></b></p></div>
      ${jmax() ? `<div class="panel jinfo">🎄 Sul on mängus <b>${jmax() === 1 ? 'üks joker' : jmax() + ' jokkerit'}</b>. Vali ise küsimus, mille punktid lähevad topelt.</div>` : ''}<div class="panel" data-slot="pre" style="display:grid;gap:6px;padding:12px"></div>`,
    question: k => { const q = S().q, x = (G.qs && G.qs[q]) || {}, stt = k.split(':')[2], vid = k.split(':')[3] === 'v', a = Game.ans(G, q, pid);
      const head = `<div class="ptop">${tag(q)}<span data-slot="sig"></span>${S().endsAt ? '<span class="ptime" data-timer></span>' : ''}</div><p class="pq${(x.q || '').length > 230 ? ' long' : ''}${x.bl || x.img ? ' pqbl' : ''}">${esc(x.q)}</p>${x.img ? `<div class="blurw"><img class="pimg" data-mid="${esc(x.img)}" alt="Küsimuse pilt"></div>` : ''}${x.bl ? '<div class="blurw"><img class="pimg" data-blur alt="Hägune pilt"><span class="bdots" data-slot="bdots"></span></div>' : ''}${x.h ? `<p class="phint"><b>Vihje:</b> ${esc(x.h)}</p>` : ''}${vid ? '<div class="netb ok" style="background:rgba(91,214,160,.15);color:var(--acc2);border:1px solid rgba(91,214,160,.5)"><span>🎬</span><span>Vaata telerit, video mängib<small style="color:var(--muted)">Vastata saad juba praegu</small></span></div>' : ''}<div data-slot="joker"></div>`;
      if (stt === 'done') return head + `<div class="panel center"><p class="big">Vastus saadetud ✓</p><div class="mine">${esc(a)}</div><button class="btn ghost" id="editb">Muuda vastust</button><p class="muted">${S().endsAt ? 'Vastust saab muuta, kuni aeg on läbi.' : 'Vastust saab muuta, kuni saatejuht vastused lukustab.'}</p></div>`;
      if (stt === 'late') return head + `<div class="panel center"><p class="big">Aeg sai otsa</p><p class="muted">Seekord jäi vastus andmata.</p></div>`;
      if (x.ot) { opick = a == null ? dGet().split(',').filter(k => k !== '').map(Number).filter(k => x.ot[k] != null) : []; return head + `<p class="phint ordinfo">🔢 ${ORD_INFO}</p><div class="panel ordp" id="ordp">${ordHTML()}</div>`; }
      return head + `<form class="panel" id="af"><label for="ans">Sinu vastus</label><textarea id="ans" maxlength="160" rows="3" placeholder="Kirjuta vastus siia" autocomplete="off">${esc(a || draft || dGet())}</textarea><button class="btn" type="submit">Saada vastus</button>${weak ? '<p class="muted small">⚠ Levi on nõrk: saada vastus pigem varem, see võib kohale jõuda paar sekundit hiljem.</p>' : ''}</form>`; },
    grading: () => { const q = S().q; return `<div class="ptop">${tag(q)}<span data-slot="sig"></span></div><div class="panel center" data-slot="gradeinfo"></div><div data-slot="expl"></div>${Game.mark(G, q, pid) != null ? `<div class="stat" data-slot="mystats"></div>${secret(q) ? '<p class="muted center" style="display:block">🤫 Seis on salajane. Kõik selgub lõpus.</p>' : ''}${rxbar()}` : ''}`; },
    pause: () => { const pz = S().pause; return `<span data-slot="sig"></span><div class="center" style="margin-top:10px"><span style="font-size:52px;line-height:1">${esc(pz.ic || '⏸')}</span><b class="big">${esc(pz.ti || 'Paus')}</b><span class="muted" data-slot="pzinfo"></span></div>
      ${S().phase !== 'lobby' ? `<div class="panel center"><span class="muted">Sinu seis praegu</span><div class="stat" data-slot="mystats"></div><span data-slot="jokline"></span></div>` : ''}${rxbar()}<p class="muted center small" style="display:block">Telefoni võid vahepeal käest panna.<br>Kui mäng jätkub, tuleb küsimus siia ise.</p>`; },
    vote: k => { if (k.endsWith(':1')) { const i = G.votes[pid]; return `<div class="center" style="margin-top:10px"><span style="font-size:44px">⭐</span><b class="big">Aitäh, hääl antud!</b><span class="muted">Sinu lemmik:</span></div><div class="panel"><b style="color:var(--gold)">${i + 1}. küsimus</b><p style="font-size:14px;margin-top:4px">${esc((G.qs[i] || {}).q || '')}</p></div><button class="btn ghost" id="vchg">Muuda häält</button><p class="muted center small" style="display:block">Häält saab muuta, kuni saatejuht tulemused avab.</p>`; }
      return `<div style="display:grid;gap:4px"><b class="big" style="font-size:1.4em">⭐ Milline küsimus meeldis sulle kõige rohkem?</b><span class="muted small">Vali üks. Otsi sõna, vastuse või numbri järgi.</span></div><input class="bqs" id="bqq" placeholder="🔍 Otsi, näiteks „Viin“" value="${esc(vq)}"><div class="bql" data-slot="votelist"></div><button class="btn" id="bqvote" ${vpick == null ? 'disabled' : ''}>${vpick == null ? 'Vali küsimus' : 'Hääleta: ' + (vpick + 1) + '. küsimus ⭐'}</button>`; },
    voteres: () => `${brand('Õhtu parim küsimus', G.meta.title)}<div class="panel center"><span style="font-size:44px">⭐</span><p class="big">Vaata telerit!</p>${G.votes && G.votes[pid] != null ? `<p class="muted">Sinu hääl: ${G.votes[pid] + 1}. küsimus</p>` : ''}</div>`,
    reveal: () => `${brand('Mäng läbi!', G.meta.title)}<div class="panel center" data-slot="myreveal"></div>${rxbar()}`,
    credits: () => `${brand('Aitäh ja häid jõule!', G.meta.title)}<div class="panel center"><div class="stat" data-slot="mystats"></div><p class="muted">Lõputiitrid jooksevad teleris 🎬</p></div>`
  };
  /* ---------- sõnumid saatejuhilt ---------- */
  const seenKey = () => 'mm-msg-' + code + '-' + pid;
  let msgT = null;
  function msgCheck() {
    if (!G || !me() || $('#msgov')) return;
    const seen = +(LS.get(seenKey()) || 0), joinT = (me().t || 0) - 60000;
    const m = Object.values(G.msgs || {}).filter(m => m && m.t > seen && m.t > joinT && (m.to === 'all' || (Array.isArray(m.to) && m.to.includes(pid)))).sort((a, b) => a.t - b.t)[0];
    if (!m) return;
    /* sõnum on loetud kohe, kui see ekraanile tuleb: kinnitama ei pea */
    LS.set(seenKey(), String(m.t)); DB.set(p('msgseen/' + pid), m.t);
    const ov = document.createElement('div'); ov.id = 'msgov'; ov.className = 'msgov'; ov.setAttribute('role', 'status');
    ov.innerHTML = `<span class="mi">✉️</span><div><small>Sõnum saatejuhilt${m.to === 'all' ? ' kõigile' : ''}</small><p>${esc(m.x)}</p></div>`;
    document.body.appendChild(ov); if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
    const close = () => { clearTimeout(msgT); ov.classList.add('out'); setTimeout(() => { ov.remove(); msgCheck(); }, 350); };
    ov.onclick = close; msgT = setTimeout(close, 9000);
  }
  function render() {
    if (G === undefined) return;
    msgCheck(); flush();
    const k = pKey();
    const same = dkey() === lastQ; if (!same) { lastQ = dkey(); editing = false; draft = ''; }
    if (k !== key) { const ta = $('#ans'); if (ta && same && key.startsWith('question:' + S().q + ':open')) draft = ta.value; const nm = $('#nm'); if (nm) nameDraft = nm.value; key = k; const v = k.split(':')[0]; app.innerHTML = (PV[v] || PV.lobby)(k); bind(); }
    patch();
  }
  function patch() {
    app.querySelectorAll('[data-slot]').forEach(el => { const f = SLOT[el.dataset.slot]; if (!f) return; const h = f(); if (el._h !== h) { el.innerHTML = h; el._h = h; } });
    app.querySelectorAll('img[data-mid]:not([src])').forEach(async im => { const u = await getMedia(im.dataset.mid, 'ph'); if (u) im.src = u; });
    blurSync(app, S(), 'ph');
    tick();
  }

  /* ---------- nupud ---------- */
  function bind() {
    const f = $('#jf');
    if (f) f.onsubmit = e => { e.preventDefault(); const n = $('#nm').value.trim().replace(/\s+/g, ' ').slice(0, 20); if (!n) return;
      const ex = Game.players(G).find(([id, x]) => id !== pid && norm(x.name) === norm(n));
      if (ex) { claim = { id: ex[0], p: ex[1] }; nameErr = ''; key = ''; render(); return; }
      nameErr = ''; f.querySelector('[type=submit]').disabled = true; nameDraft = '';
      DB.set(p('players/' + pid), { name: n, t: Date.now(), av: pick.k, self: pick.self || '', on: true }).then(() => { markOn(); preload(); }); };
    const cy = $('#claimy'); if (cy) cy.onclick = () => { pid = claim.id; SS.set(pidKey, pid); claim = null; key = ''; markOn(); preload(); render(); };
    const cn = $('#claimn'); if (cn) cn.onclick = () => { nameErr = `Nimi „${claim.p.name}“ on juba võetud. Lisa nimele täht, näiteks „${claim.p.name} K“.`; claim = null; key = ''; render(); };
    const sf = $('#self'); if (sf) sf.onchange = async () => { const fl = sf.files && sf.files[0]; if (!fl) return; try { const r = await resizeFile(fl, 160, true, .8); pick.self = r.url; $('#avbig').src = r.url; $('#avlab').textContent = 'Sinu selfie'; app.querySelectorAll('[data-av]').forEach(x => x.setAttribute('aria-pressed', 'false')); } catch (e) { say('Pilti ei saanud lugeda. Proovi uuesti.'); } };
    const ta = $('#ans'); if (ta) ta.oninput = () => dSet(ta.value);
    const af = $('#af');
    if (af) af.onsubmit = e => { e.preventDefault(); const s = S(); if (s.phase !== 'question' || late()) return; const v = $('#ans').value.trim().slice(0, 160); if (!v) return;
      editing = false; draft = ''; autoQ = ''; dDel(); const tx = $('#ans'); if (tx) tx.value = ''; const b = af.querySelector('button'); b.disabled = true; let sent = false;
      const old = Game.ans(G, s.q, pid), same = old != null && sameKey(old) === sameKey(v);
      DB.set(p(`answers/${s.q}/${pid}`), v).then(() => { sent = true; });
      if (s.bl && !(same && G.alv && G.alv[s.q] && G.alv[s.q][pid])) DB.set(p(`alv/${s.q}/${pid}`), s.bl); /* sama vastus uuesti: varasem aste jääb alles */
      if (!same && Game.mark(G, s.q, pid) != null) DB.remove(p(`marks/${s.q}/${pid}`)); /* uuesti avatud küsimus: muudetud vastus vajab uut hinnet */
      setTimeout(() => { if (!sent && b.isConnected) b.textContent = 'Saadan kohe, kui ühendus tuleb…'; }, 1200);
      setTimeout(render, 60); };
    const eb = $('#editb'); if (eb) eb.onclick = () => { editing = true; render(); };
    const bq = $('#bqq'); if (bq) bq.oninput = () => { vq = bq.value; patch(); };
    const bv = $('#bqvote'); if (bv) bv.onclick = () => { if (vpick == null || S().phase !== 'vote') return; vEdit = false; DB.set(p('votes/' + pid), vpick); };
    const vc = $('#vchg'); if (vc) vc.onclick = () => { vpick = G.votes[pid]; vEdit = true; render(); };
  }
  /* järjestamine: koputa sündmusi järjest; uuesti koputus eemaldab */
  let opick = [];
  function ordHTML() { const ot = (G.qs[S().q] || {}).ot || [];
    return `<span class="muted small">Koputa vastuseid selles järjekorras, mida küsimus palub. Uuesti koputades valik kaob.</span><div class="ordlist">${ot.map((t, k) => { const pos = opick.indexOf(k); return `<button type="button" class="ordb${pos >= 0 ? ' on' : ''}" data-ok="${k}"><span class="n">${pos >= 0 ? pos + 1 + '.' : ''}</span><span>${esc(t)}</span></button>`; }).join('')}</div>
      <div class="ordbt"><button type="button" class="btn ghost" id="ordreset" ${opick.length ? '' : 'disabled'}>Alusta uuesti</button><button type="button" class="btn" id="ordsend" ${opick.length < ot.length ? 'disabled' : ''}>Saada järjekord</button></div>`; }
  app.addEventListener('click', e => {
    const ob = e.target.closest('[data-ok]'), op = $('#ordp');
    if (ob && op) { const k = +ob.dataset.ok, ot = (G.qs[S().q] || {}).ot || [], i = opick.indexOf(k); if (i >= 0) opick.splice(i, 1); else opick.push(k); dSet(opick.join(',')); op.innerHTML = ordHTML(); if (navigator.vibrate) navigator.vibrate(8); return; }
    if (e.target.closest('#ordreset') && op) { opick = []; dDel(); op.innerHTML = ordHTML(); return; }
    if (e.target.closest('#ordsend') && op) { const s = S(), ot = (G.qs[s.q] || {}).ot || []; if (s.phase !== 'question' || late() || opick.length < ot.length) return;
      editing = false; autoQ = ''; dDel(); DB.set(p(`aord/${s.q}/${pid}`), opick.join(',')); DB.set(p(`answers/${s.q}/${pid}`), opick.map(k => ot[k]).join(' → ')); setTimeout(render, 60); return; }
    const av = e.target.closest('[data-av]');
    if (av) { pick = { k: av.dataset.av, self: '' }; app.querySelectorAll('[data-av]').forEach(x => x.setAttribute('aria-pressed', x === av)); const a = AVS.find(x => x.k === pick.k); $('#avbig').src = a.url; $('#avlab').textContent = a.n + ' · ' + a.s; return; }
    if (e.target.closest('#jokb')) { const s = S(); if (s.phase !== 'question' || late()) return;
      if (Game.jok(G, pid, s.q)) DB.set(p(`jokers/${pid}/${s.q}`), null); else if (Game.jokUsed(G, pid) < jmax()) DB.set(p(`jokers/${pid}/${s.q}`), true); return; }
    const rx = e.target.closest('[data-rx]');
    if (rx) { if (cool) return; cool = true; DB.push(p('react'), { p: pid, e: +rx.dataset.rx, t: now() }); app.querySelectorAll('.rxb').forEach(x => x.classList.add('cool')); if (navigator.vibrate) navigator.vibrate(15);
      setTimeout(() => { cool = false; app.querySelectorAll('.rxb').forEach(x => x.classList.remove('cool')); }, 1000); return; }
    const bq = e.target.closest('[data-bq]');
    if (bq) { vpick = +bq.dataset.bq; app.querySelectorAll('[data-bq]').forEach(x => x.setAttribute('aria-pressed', x === bq)); const b = $('#bqvote'); b.disabled = false; b.textContent = 'Hääleta: ' + (vpick + 1) + '. küsimus ⭐'; }
  });

  /* ---------- pildid laaditakse taustal ette ---------- */
  let preloading = false;
  async function preload() {
    if (preloading || !G || !G.qs) return; preloading = true;
    const ids = []; Object.keys(G.qs).map(Number).sort((a, b) => a - b).forEach(i => { const x = G.qs[i]; if (x.img) ids.push([i, x.img]); if (x.xi) ids.push([i, x.xi]); });
    const n = ids.length; if (!n) return; let d = 0;
    DB.set(p(`players/${pid}/pre`), { d, n });
    while (ids.length) {
      const cq = S().q, k = ids.findIndex(([i]) => i === cq); const [, id] = ids.splice(k >= 0 ? k : 0, 1)[0];
      try { const u = await getMedia(id, 'ph'); if (u) { const im = new Image(); im.src = u; } } catch (e) {}
      d++; DB.set(p(`players/${pid}/pre`), { d, n });
    }
  }

  /* ---------- taimer, levi ---------- */
  let lastQ = ''; /* küsimus koos ringi numbriga */
  function tick() {
    if (!G || !G.meta) return;
    const s = S();
    if (dkey() !== lastQ) { lastQ = dkey(); editing = false; draft = ''; }
    app.querySelectorAll('[data-timer]').forEach(el => { const left = s.hold != null ? Math.ceil(s.hold / 1000) : Math.max(0, Math.ceil((s.endsAt - now()) / 1000)); el.textContent = left; el.classList.toggle('low', left <= 10 && s.hold == null); el.classList.toggle('held', s.hold != null); });
  }
  setInterval(() => { if (!G) return; flush(); if (pKey() !== key) render(); else { tick(); if (S().phase === 'reveal' || S().pause) patch(); } }, 300);
  setInterval(async () => { if (!G || !me()) return; const t0 = Date.now(); let done = false; setTimeout(() => { if (!done && !weak) { weak = true; patch(); } }, 1500);
    try { await DB.set(p('lat/' + pid), t0); } catch (e) {} done = true; const w = Date.now() - t0 > 1500; if (w !== weak) { weak = w; patch(); } }, 5000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && G) { tick(); render(); } });

  DB.on('games/' + code, v => {
    G = v;
    if ((!G || !G.meta || !me()) && joined) { joined = false; DB.offDisc(p(`players/${pid}/on`)); }
    if (G && G.meta) { if (!render.th) { render.th = 1; applyTheme(G.meta); document.title = G.meta.title || 'Mälumäng'; } if (me() && !joined) { joined = true; markOn(); preload(); } }
    render();
  });
}
