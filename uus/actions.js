'use strict';
/* =====================================================================
   Raamatukogu (mälumängud) ja mängu käigud – kasutavad teler, pult ja redaktor
   ===================================================================== */
const go = q => { location.href = location.pathname + (q ? '?' + q : '') + (DEMO ? (q ? '&' : '?') + 'demo' : ''); };
const toastEl = () => $('#toast');
let toastT = null;
function say(m, ms = 3200) { const t = toastEl(); if (!t) return; t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms); }
const clean = x => JSON.parse(JSON.stringify(x === undefined ? null : x));
const toArr = v => Array.isArray(v) ? v.filter(x => x != null) : v && typeof v === 'object' ? Object.keys(v).sort((a, b) => a - b).map(k => v[k]) : [];
const blankQ = () => ({ q: '', a: '', h: '', e: '', n: '', img: '', pos: 'q', yt: '', ys: '', ye: '' });
function normQuiz(z) {
  z = z || {};
  z.qs = toArr(z.qs).map(q => Object.assign(blankQ(), q));
  return Object.assign({ title: 'Uus mälumäng', sub: '', th: 'joul', ic: 'kuusk', time: 60, jok: 1, pub: 75, snd: true, host: '', edited: 0 }, z);
}

const Lib = {
  async all() { const v = (await DB.get(`${LIB}/quizzes`)) || {}; const o = {}; for (const k in v) o[k] = normQuiz(v[k]); return o; },
  async quiz(id) { const v = await DB.get(`${LIB}/quizzes/${id}`); return v ? normQuiz(v) : null; },
  save(z) { z.edited = Date.now(); return DB.set(`${LIB}/quizzes/${z.id}`, clean(z)); },
  /* failis olev mäng lisatakse, kui seda raamatukogus veel pole; seaded võetakse eelmisest versioonist, muid mänge ei puututa */
  async ensureSeed() { const all = await Lib.all(), id = SEED_QUIZ.id, had = all[id];
    if (had) { if ((had.sv || 1) >= SEED_QUIZ.sv) return all; const t = x => norm(x.q), v = had.sv || 1; had.sv = SEED_QUIZ.sv;
      had.qs.forEach(q => { if (isOrd(q)) SEED_FIX.forEach(([a, b]) => q.ord.forEach(o => { if (o.t === a) { o.t = b; q.a = ordA(q); } })); });
      if (v < 2) had.qs = had.qs.concat(normQuiz(clean(SEED_QUIZ)).qs.slice(SEED_ADD).filter(n => !had.qs.some(q => t(q) === t(n)))); await Lib.save(had); return all; }
    const { id: _i, qs: _q, edited: _e, ...set } = all.vaskna2026 || {}; const z = normQuiz(clean({ ...SEED_QUIZ, ...set, id, qs: SEED_QUIZ.qs })); await Lib.save(z); return { ...all, [id]: z }; },
  /* mängu enda koopia küsimustest: teler ja pult kasutavad seda, et redaktoris tehtud muudatused käimasolevat mängu segi ei ajaks */
  async gameQuiz(code, id) { const v = await DB.get(`${LIB}/play/${code}`).catch(() => null); if (v) return normQuiz(v); const z = await Lib.quiz(id); if (z) z.qs = z.qs.filter(q => q.q.trim()); return z; },
  drop(code) { return Promise.all([DB.remove('games/' + code), DB.remove(`${LIB}/play/${code}`), DB.remove(`${LIB}/tm/${code}`)]); },
  async hall() { const h = (await DB.get(`${LIB}/hall`)) || {}; return Object.values(h).sort((a, b) => (b.t || 0) - (a.t || 0)); },
  async live() { return DB.get(`${LIB}/live`); }
};

/* ---------- uus mäng ---------- */
async function createGame(z, test = 0) {
  let code = rid(4);
  for (let i = 0; i < 5 && await DB.get(`games/${code}/meta`); i++) code = rid(4);
  const set = { time: z.time ?? 60, jok: z.jok ?? 1, pub: z.pub ?? 75, snd: z.snd !== false, host: z.host || '' };
  const qs = {};
  z.qs.forEach((q, i) => { const bl = !q.img || isOrd(q) ? 0 : q.pos === 'blur' && q.bl && q.bl.length === 4 && (q.blm || 'blur') === 'blur' ? 1 : q.pos === 'tiles' && q.bl && q.blm === 'tiles' ? 3 : q.pos === 'zoom' && q.bl && q.bl.length === 4 && q.blm === 'zoom' ? 2 : 0;
  let ot = null; if (isOrd(q)) { const p = q.ord.map((o, k) => k); do { for (let k = p.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [p[k], p[j]] = [p[j], p[k]]; } } while (p.every((v, k) => v === k)); ot = p.map(k => q.ord[k].t || ''); }
  qs[i] = { ot, q: q.q || '', h: q.h || '', img: q.img && !bl && (q.pos === 'q' || isOrd(q) && q.pos !== 'expl') ? q.img : '', xi: q.img && q.pos === 'expl' ? q.img : '', bl, yt: ytId(q.yt) ? 1 : 0 }; });
  const meta = { created: Date.now(), quiz: z.id, title: z.title || '', sub: z.sub || '', th: z.th || 'joul', ic: z.ic || 'kuusk', icimg: z.icimg || '', bgimg: z.bgimg || '', n: z.qs.length, set, test: test || 0 };
  await DB.set(`${LIB}/play/${code}`, clean(z)).catch(() => {});
  await DB.set(`games/${code}`, { meta, qs, state: { phase: 'lobby', q: 0 } });
  await DB.set(`${LIB}/live`, { code, t: Date.now(), test: test || 0 });
  return code;
}

/* ---------- mängu käigud ---------- */
const Act = {
  code: null, G: null, Z: null,
  p(s) { return 'games/' + Act.code + (s ? '/' + s : ''); },
  tm() { return `${LIB}/tm/${Act.code}`; },
  S() { return Game.S(Act.G); },
  /* muudab olekut ainult siis, kui käib veel sama küsimus: vahepeal võrgust väljas olnud seade ei saa mängu tagasi kerida */
  sameQ(s, f) { return DB.txn(Act.p('state'), c => c === null ? null : c.phase === 'question' && c.q === s.q && (c.at || 0) === (s.at || 0) ? clean(f(c)) : undefined); },
  time0() { return Game.set(Act.G).time ?? 60; },
  /* küsimuse aeg: puldist sellele ühele küsimusele valitud, muidu mängu tavaline aeg */
  time(q) { return (Act.G && Act.G.tq && Act.G.tq[q]) ?? Act.time0(); },
  setTime(q, t) { return DB.set(Act.p('tq/' + q), t === Act.time0() ? null : t); },
  /* iga käsk kehtib ainult selle seisu kohta, mida nupuvajutaja nägi: võrgust väljas olnud seadme hilinenud vajutus mängu tagasi ei keri */
  step(s, f) { const k = c => [c.phase, c.q, c.at || 0, c.rev || 0, c.bq || 0].join(); return DB.txn(Act.p('state'), c => c === null ? null : k(c) === k(s) ? clean(f(c)) : undefined); },
  /* aeglase ühendusega võib käsk tulla enne, kui küsimused on kohale jõudnud */
  async needZ() { if (!Act.Z && Act.G && Act.G.meta) Act.Z = await Lib.gameQuiz(Act.code, Act.G.meta.quiz).catch(() => null); },
  async goQ(i) {
    const s0 = Act.S(); await Act.needZ();
    const yt = Act.G.qs && Act.G.qs[i] && Act.G.qs[i].yt, t = Act.time(i);
    if (Act.G.qs && Act.G.qs[i - 1] && Act.G.qs[i - 1].bl === 3) DB.remove(Act.tm()); /* eelmise küsimuse ruudupildid pole enam vajalikud */
    const z = Act.Z && Act.Z.qs[i], b = Act.G.qs && Act.G.qs[i] && Act.G.qs[i].bl && z && z.bl;
    return Act.step(s0, () => ({ phase: 'question', q: i, at: now(), endsAt: yt ? 0 : (t ? now() + t * 1000 + 600 : 0), vid: yt ? { s: 'wait', n: 0 } : null, bl: b ? 1 : null, bm: b ? z.bl[0] : null, to: null, tn: b && Act.G.qs[i].bl === 3 ? z.tg[0] * z.tg[1] : null, bz: b && Act.G.qs[i].bl === 2 ? 1 : null }));
  },
  start() { return Act.goQ(0); },
  vid(s) { return Act.step(Act.S(), c => !c.vid || c.vid.s === 'done' ? c : { ...c, vid: { s, n: (c.vid.n || 0) + 1 } }); },
  vidDone() { const s = Act.S(); if (!s.vid || s.vid.s === 'done') return; const t = Act.time(s.q); return Act.sameQ(s, c => ({ ...c, vid: { s: 'done', n: (s.vid.n || 0) + 1 }, endsAt: t ? now() + t * 1000 + 600 : 0 })); },
  hold() { const s = Act.S(); if (s.phase !== 'question' || !s.endsAt) return; if (s.hold != null) return Act.step(s, c => c.hold == null ? c : { ...c, endsAt: now() + c.hold, hold: null }); const h = Math.max(0, s.endsAt - now()); return Act.step(s, c => c.hold != null ? c : { ...c, hold: h }); },
  add30() { const s = Act.S(); if (s.phase !== 'question' || !s.endsAt) return; return Act.step(s, c => c.hold != null ? { ...c, hold: c.hold + 30000 } : { ...c, endsAt: Math.max(now(), c.endsAt || 0) + 30000 }); },
  ordMarks(i) {
    const q = Act.Z && Act.Z.qs[i], ot = Act.G.qs && Act.G.qs[i] && Act.G.qs[i].ot, m = {}; if (!isOrd(q) || !ot) return m;
    const right = ot.map(t => q.ord.findIndex(o => (o.t || '') === t));
    Object.entries((Act.G.aord && Act.G.aord[i]) || {}).forEach(([id, v]) => { const pick = String(v).split(',').map(Number); m[id] = pick.filter((sh, pos) => right[sh] === pos).length; });
    return m;
  },
  /* aja lõppedes teele läinud järjestus võib jõuda kohale pärast lukustamist: ka see saab punktid ise */
  ordLate() {
    const s = Act.S(); if (s.phase !== 'grading') return; const m = Act.ordMarks(s.q), o = {};
    for (const id in m) if (Game.mark(Act.G, s.q, id) == null && Act.G.players && Act.G.players[id]) o[id] = m[id];
    if (Object.keys(o).length) return DB.update(Act.p('marks/' + s.q), o);
  },
  async lock() {
    const s = Act.S(); if (s.phase !== 'question') return; await Act.needZ();
    const q = Act.Z && Act.Z.qs[s.q] || {}; let om = null;
    const m = Act.ordMarks(s.q); if (Object.keys(m).length) om = m; /* järjestamine: punktid arvutatakse ise, saatejuht saab muuta */
    await DB.set(Act.p('ans/' + s.q), { a: q.a || '', e: q.e || '', img: q.img && (q.pos === 'expl' || q.pos === 'blur' || q.pos === 'tiles' || q.pos === 'zoom') ? q.img : '' });
    const did = await Act.sameQ(s, c => ({ phase: 'grading', q: c.q, at: now(), bl: c.bl || null, bm: c.bm || null, to: c.to || null, tn: c.tn || null, bz: c.bz || null }));
    if (did && om) await DB.update(Act.p('marks/' + s.q), om);
  },
  /* kogemata lukustamise vastu: vastused alles, küsimus avatakse uuesti täis ajaga */
  async reopen() {
    const s = Act.S(); if (s.phase !== 'grading') return; const t = Act.time(s.q);
    const did = await Act.step(s, () => ({ phase: 'question', q: s.q, at: now(), endsAt: t ? now() + t * 1000 + 600 : 0, bl: s.bl || null, bm: s.bm || null, to: s.to || null, tn: s.tn || null, bz: s.bz || null }));
    if (did) await DB.remove(Act.p('ans/' + s.q));
  },
  /* hägune pilt üks aste teravamaks; 5. aste on terav pilt */
  /* ruudud: pult paneb pildi kokku ja saadab; järjekord hoitakse, et hilinenud vastus vana pilti üle ei kirjutaks */
  async tiles(open) {
    const s = Act.S(), z = Act.Z && Act.Z.qs[s.q]; if (s.phase !== 'question' || !z || z.pos !== 'tiles') return;
    const N = z.tg[0] * z.tg[1], all = open.length >= N, my = (Act._tn = (Act._tn || 0) + 1);
    let bm = z.img;
    if (!all) { const src = await getMedia(z.img, 'tv'), r = await tileCompose(src, open); bm = `${Act.tm()}/${s.q}_${rid(6).toLowerCase()}`; await DB.set(bm, { tv: r.url }); MEDIA[bm] = { tv: r.url }; }
    if (my !== Act._tn || Act.S().phase !== 'question') return;
    return Act.step(s, c => ({ ...c, to: open.slice(), bm, bl: tileLevel(open.length, N) }));
  },
  sharpen() { const s = Act.S(), z = Act.Z && Act.Z.qs[s.q]; if (s.phase !== 'question' || !z || !z.bl || z.pos === 'tiles') return; const n = Math.min(5, (s.bl || 1) + 1);
    if (n === (s.bl || 1)) return; return Act.sameQ(s, c => (c.bl || 1) >= n ? c : { ...c, bl: n, bm: n >= 5 ? z.img : z.bl[n - 1] }); }, /* pult ja teler korraga: ikka üks aste */
  blurMark(q, ids) { const o = {}; ids.forEach(id => o[id] = Game.blurPts(Act.G, q, id)); return DB.update(Act.p('marks/' + q), o); },
  justStarted() { const s = Act.S(); return s.phase === 'question' && s.at && now() - s.at < 3000; },
  mark(q, ids, v) { const o = {}; ids.forEach(id => o[id] = v); return DB.update(Act.p('marks/' + q), o); },
  board() { const s = Act.S(); if (s.phase !== 'grading') return; return Act.step(s, () => ({ phase: 'board', q: s.q, at: now() })); },
  next() { const s = Act.S(), N = Game.N(Act.G); return s.q < N - 1 ? Act.goQ(s.q + 1) : Act.step(s, () => ({ phase: 'vote', q: N - 1 })); },
  pause(o) { return Act.step(Act.S(), c => ({ ...c, pause: o })); },
  unpause() { return Act.step(Act.S(), c => ({ ...c, pause: null })); },
  voteOpen() { const N = Game.N(Act.G); return Act.step(Act.S(), () => ({ phase: 'voteres', q: N - 1, bq: 0 })); },
  voteTop() { const c = {}; Object.values((Act.G && Act.G.votes) || {}).forEach(i => { c[i] = (c[i] || 0) + 1; }); return Object.entries(c).map(([k, v]) => ({ i: +k, v })).sort((a, b) => b.v - a.v || a.i - b.i).slice(0, 3); },
  voteNext() { const s = Act.S(), top = Act.voteTop(), b = s.bq || 0; if (b >= top.length) return Act.step(s, () => ({ phase: 'reveal', q: s.q, rev: 0 })); return Act.step(s, c => ({ ...c, bq: b + 1 })); },
  revealNext() { const s = Act.S(), n = Game.players(Act.G).length, r = s.rev || 0; if (r >= n) return Act.credits(); return Act.step(s, c => ({ ...c, rev: r + 1, revAt: now() })); },
  credits() { return Act.step(Act.S(), () => ({ phase: 'credits', q: Game.N(Act.G) - 1, at: now() })); },
  restart() { DB.remove(Act.tm()); return DB.update(Act.p(), { 'meta/hallSaved': null, 'meta/run': ((Act.G.meta || {}).run || 0) + 1, rxn: null, tq: null, aord: null, tm: null, alv: null, answers: null, marks: null, jokers: null, votes: null, ans: null, react: null, state: { phase: 'lobby', q: 0 } }); },
  async end() { const c = Act.code, live = await Lib.live(); await Lib.drop(c); if (live && live.code === c) await DB.remove(`${LIB}/live`); },
  /* mängijate haldus */
  rename(id, name) { return DB.set(Act.p(`players/${id}/name`), name); },
  async removePlayer(id) { const G = Act.G, u = { [`players/${id}`]: null, [`jokers/${id}`]: null, [`votes/${id}`]: null }; for (let i = 0; i < Game.N(G); i++) { u[`answers/${i}/${id}`] = null; u[`marks/${i}/${id}`] = null; u[`alv/${i}/${id}`] = null; u[`aord/${i}/${id}`] = null; } return DB.update(Act.p(), u); },
  async merge(keep, drop) { /* kaks kirjet üheks: puuduvad vastused ja punktid tõstetakse üle */
    const G = Act.G, u = {};
    for (let i = 0; i < Game.N(G); i++) {
      const a1 = Game.ans(G, i, keep), a2 = Game.ans(G, i, drop);
      const m1 = Game.mark(G, i, keep), m2 = Game.mark(G, i, drop);
      if (a2 != null && (a1 == null || (m2 ?? -1) > (m1 ?? -1))) { u[`answers/${i}/${keep}`] = a2; u[`marks/${i}/${keep}`] = m2 ?? null; u[`alv/${i}/${keep}`] = (G.alv && G.alv[i] && G.alv[i][drop]) || null; u[`aord/${i}/${keep}`] = (G.aord && G.aord[i] && G.aord[i][drop]) || null; }
      u[`answers/${i}/${drop}`] = null; u[`marks/${i}/${drop}`] = null; u[`alv/${i}/${drop}`] = null; u[`aord/${i}/${drop}`] = null;
    }
    const jk = (G.jokers && G.jokers[drop]) || {}; for (const k in jk) if (jk[k] && !Game.jok(G, keep, +k)) u[`jokers/${keep}/${k}`] = true;
    u[`jokers/${drop}`] = null; u[`players/${drop}`] = null; u[`votes/${drop}`] = null;
    return DB.update(Act.p(), u);
  },
  dupPair() { /* sama nimi + number või väga sarnane nimi */
    const ps = Game.players(Act.G);
    for (const [id, p] of ps) { const base = norm(p.name).replace(/\s*\d+$/, ''); const o = ps.find(([j, q]) => j !== id && norm(q.name) === base && (q.t || 0) < (p.t || 0)); if (o && base) return [o, [id, p]]; }
    return null;
  }
};
const PAUSES = [['🍖', 'Jõulusöögi paus'], ['☕', 'Kohvipaus'], ['🎁', 'Kingituste paus'], ['⏸', 'Paus']];
const RX = [['😂', 'naer'], ['👏', 'aplaus'], ['❤️', 'süda'], ['😮', 'vau'], ['🔥', 'tuli'], ['🤔', 'hmm'], ['😭', 'nutt']];

/* ---------- testmängijad (töötavad teleris) ---------- */
const Bots = (() => {
  const NAMES = ['Mari', 'Jaan', 'Kati', 'Peeter', 'Liis', 'Toomas', 'Ann', 'Rein', 'Kristi', 'Mart'];
  const plan = {}; let joinAt = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function answerFor(Z, q) {
    const right = mainAns(Z.qs[q] && Z.qs[q].a) || 'Ei tea', r = Math.random();
    if (r < .42) return right;
    if (r < .55) return right.toLowerCase();
    if (r < .62) return right.split(/[ ,]/)[0];
    if (r < .9) { const o = Z.qs[Math.floor(Math.random() * Z.qs.length)]; return mainAns(o && o.a) || 'Ei tea'; }
    return ['Ei tea', 'Tallinn', 'Midagi muud', '42'][Math.floor(Math.random() * 4)];
  }
  function step(G, Z, code) {
    if (!G || !G.meta || !G.meta.test || !Z) return;
    const p = s => `games/${code}/${s}`, s = Game.S(G), n = G.meta.test, ps = Game.players(G), bots = ps.filter(([, x]) => x.bot), t = Date.now();
    if (s.phase === 'lobby') for (const k in plan) delete plan[k]; /* uus ring: kõik vastavad jälle */
    if (s.phase === 'lobby' && bots.length < n && t > joinAt) { const i = bots.length; joinAt = t + 700; DB.set(p(`players/bot${i}`), { name: 'Test-' + NAMES[i % 10], t: Date.now(), av: AVS[(i + 1) % AVS.length].k, bot: 1, on: true, pre: { d: 1, n: 1 } }); return; }
    if (s.phase === 'question') {
      const jmax = Game.set(G).jok ?? 1;
      bots.forEach(([id]) => {
        const k = s.q + ':' + id;
        if (s.bl) { /* hägune pilt: iga testmängija tunneb pildi ära alles mingil astmel (harva 1. astmel) */
          if (!plan['L' + k]) { const r = Math.random(); plan['L' + k] = r < .1 ? 1 : r < .3 ? 2 : r < .55 ? 3 : r < .8 ? 4 : 5; }
          const near = s.endsAt && s.hold == null && s.endsAt - now() < 7000;
          if (!plan[k] && (s.bl >= plan['L' + k] || near)) plan[k] = t + rnd(1200, 4500);
          if (!plan[k]) return;
        }
        if (!plan[k]) plan[k] = t + rnd(2500, s.endsAt ? 14000 : 9000);
        if (t > plan[k] && Game.ans(G, s.q, id) == null && (!s.endsAt || s.hold != null || now() < s.endsAt)) {
          if (jmax && Game.jokUsed(G, id) < jmax && Math.random() < .14) DB.set(p(`jokers/${id}/${s.q}`), true);
          const ot = G.qs[s.q] && G.qs[s.q].ot;
          if (ot) { const pick = ot.map((_, k) => k).sort(() => Math.random() - .5); DB.set(p(`aord/${s.q}/${id}`), pick.join(',')); DB.set(p(`answers/${s.q}/${id}`), pick.map(k => ot[k]).join(' → ')); plan[k] = Infinity; return; }
          DB.set(p(`answers/${s.q}/${id}`), answerFor(Z, s.q)); if (s.bl) DB.set(p(`alv/${s.q}/${id}`), s.bl); plan[k] = Infinity;
        }
      });
    }
    if ((s.phase === 'grading' || s.phase === 'board' || s.pause || s.phase === 'reveal') && Math.random() < .09 && bots.length) {
      const [id] = bots[Math.floor(Math.random() * bots.length)]; DB.push(p('react'), { p: id, e: Math.floor(Math.random() * RX.length), t: now() });
    }
    if (s.phase === 'vote') bots.forEach(([id]) => { const k = 'v:' + id; if (!plan[k]) plan[k] = t + rnd(1500, 7000); if (t > plan[k] && !(G.votes && G.votes[id] != null)) { DB.set(p(`votes/${id}`), Math.floor(Math.random() * Math.min(Game.N(G), 8)) * (Math.random() < .5 ? 1 : 2) % Game.N(G)); plan[k] = Infinity; } });
  }
  return { step };
})();
