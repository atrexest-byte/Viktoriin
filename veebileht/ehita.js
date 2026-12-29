/* Lehe ehitaja: teeb failist andmed.js valmis HTML-lehed (avaleht, iga pilt, iga lugu, mõlemas keeles) ja sitemap.xml.
   Seda kasutavad redaktor avaldamisel ja käsurida: node veebileht/tooriistad/ehita.mjs
   Tehtud HTML-faile käsitsi ei muudeta, muudatused käivad siin. */
(() => {
  'use strict';
  const h = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const https = s => /^https:\/\//.test(s || '');
  const lyhike = (s, n = 155) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };
  const loigud = s => String(s || '').split(/\n\s*\n/).map(l => l.trim()).filter(Boolean);
  const KEELED = ['et', 'en'];

  globalThis.Ehita = function (A) {
    const S = globalThis.SONAD, failid = {}, U = A.aadress;
    const naidised = [...new Map([...A.pildid, ...A.filmid, ...(A.lood || []), A.avaklipp].filter(x => x?.naidis?.link).map(x => [x.naidis.link, x])).values()];
    const naidisega = [...A.pildid, ...A.filmid, ...(A.lood || []), A.avaklipp].some(x => x?.naidis);
    const galerii = A.pildid.filter(p => p.kuju !== 'avapilt'), jrk = [...galerii.filter(p => p.vaade === 'ylalt'), ...galerii.filter(p => p.vaade !== 'ylalt')];
    const avapilt = A.pildid.find(p => p.kuju === 'avapilt') || jrk[0], lopp = jrk.find(p => p.kuju === 'lopp');
    const lood = k => (A.lood || []).filter(l => !l.mustand && l.pealkiri?.[k] && l.sisu?.[k]).sort((a, b) => (b.kuup || '').localeCompare(a.kuup || ''));
    const leiaPilt = id => A.pildid.find(p => p.id === id);
    const v = '?v=' + (A.kujundus || '1');

    for (const keel of KEELED) {
      const T = S[keel], teine = keel === 'et' ? 'en' : 'et', X = S[teine], K = o => typeof o === 'string' ? o : (o && (o[keel] || o.et || o.en)) || '';
      const O = A.otsing || {}, nimi = A.nimi, minuLood = lood(keel);
      const kohtAasta = p => [K(p.koht), p.aasta].filter(Boolean).join(', '), pildinimi = p => K(p.nimi) || [T.liik[p.vaade], K(p.koht)].filter(Boolean).join(', ');
      const alt = p => [...new Set([pildinimi(p), K(p.koht)])].filter(Boolean).join(', ');
      const kuup = d => d ? new Date(d + 'T12:00:00Z').toLocaleDateString(keel === 'et' ? 'et-EE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
      const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
      const isik = { '@type': 'Person', '@id': U + '#mina', name: nimi, url: U, jobTitle: keel === 'et' ? 'Loodus- ja droonifotograaf' : 'Nature and drone photographer', ...(K(O.marksonad) && { knowsAbout: K(O.marksonad).split(/\s*,\s*/).filter(Boolean) }), ...((A.sotsiaal || []).some(s => https(s.link)) && { sameAs: A.sotsiaal.filter(s => https(s.link)).map(s => s.link) }) };
      const pildiLd = p => ({ '@type': 'ImageObject', contentUrl: `${U}pildid/${p.id}-${p.laiused.at(-1)}.${p.laad || 'webp'}`, name: pildinimi(p), ...(K(p.jutt) && { description: K(p.jutt) }), width: p.w, height: p.h, ...(K(p.koht) && { contentLocation: { '@type': 'Place', name: K(p.koht) } }), creator: { '@type': 'Person', '@id': U + '#mina', name: nimi }, creditText: nimi, copyrightNotice: '© ' + nimi, license: `${U}${T.tee.kodu}#oigused`, acquireLicensePage: `${U}${T.tee.kodu}#kirjuta` });
      const rada = osad => ({ '@type': 'BreadcrumbList', itemListElement: osad.map(([name, tee], i) => ({ '@type': 'ListItem', position: i + 1, name, item: U + tee })) });

      const fail = (p, w) => `pildid/${p.id}-${p.laiused.find(x => x >= w) || p.laiused.at(-1)}.${p.laad || 'webp'}`;
      const img = (p, juur, sizes, lisa = 'loading="lazy" decoding="async"') => `<img src="${juur}${h(fail(p, 1280))}" srcset="${p.laiused.map(w => `${juur}pildid/${h(p.id)}-${w}.${p.laad || 'webp'} ${w}w`).join(', ')}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${h(alt(p))}" ${lisa}>`;
      const foto = (p, juur, sizes) => `<a class="foto" data-id="${h(p.id)}" href="${juur}${T.tee.pilt}${h(p.id)}/" style="--r:${(p.w / p.h).toFixed(4)};background-image:url(${h(p.udu)})">${img(p, juur, sizes)}<span class="nimi" aria-hidden="true">${h(pildinimi(p))}${kohtAasta(p) ? `<small>${h(kohtAasta(p))}</small>` : ''}</span></a>`;
      const silt = p => `<p class="silt">${h(pildinimi(p))}${kohtAasta(p) ? `<small>${h(kohtAasta(p))}</small>` : ''}</p>`;
      const sotsiaal = () => (A.sotsiaal || []).map(s => `<li>${https(s.link) ? `<a href="${h(s.link)}" rel="me noopener" target="_blank">${h(s.nimi)}</a>` : `<span class="ootel">${h(s.nimi)}</span>`}</li>`).join('');
      const uudiskiri = () => https(A.uudiskiri) ? `<p class="uudiskiri">${h(T.uudiskiri)} <a href="${h(A.uudiskiri)}" target="_blank" rel="noopener">${h(T.liitu)}</a></p>` : '';
      const allkiri = (juur, lisa = '') => `<span class="allkiri"${lisa} style="-webkit-mask-image:url(${juur}pildid/${h(A.allkiri)});mask-image:url(${juur}pildid/${h(A.allkiri)})"></span>`;

      /* ---- iga lehe pea ja jalus ---- */
      const leht = ({ tee, teineTee, pealkiri, kirjeldus, marksonad, jagamispilt, skeem, pilt, sisu, klass = '', ld: andmed, avaleht }) => {
        const juur = '../'.repeat(tee.split('/').length - 1), osa = x => (avaleht ? '' : juur + T.tee.kodu) + '#' + x;
        const alternatiivid = teineTee == null ? '' : [[keel, tee], [teine, teineTee], ['x-default', keel === 'en' ? tee : teineTee]].map(([k, t]) => `<link rel="alternate" hreflang="${k}" href="${U}${t}">`).join('\n') + '\n';
        failid[tee + 'index.html'] = `<!doctype html>
<html lang="${keel}" style="--toon:${pilt?.toon || '#0b1115'};--valgus:${pilt?.valgus || '#a6cade'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${h(pealkiri)}</title>
<meta name="description" content="${h(lyhike(kirjeldus, 170))}">
${marksonad ? `<meta name="keywords" content="${h(marksonad)}">\n` : ''}<meta name="robots" content="${naidisega ? 'noindex' : 'index,follow,max-image-preview:large'}">
<link rel="canonical" href="${U}${tee}">
${alternatiivid}<meta name="author" content="${h(nimi)}">
<meta property="og:type" content="${skeem || 'website'}">
<meta property="og:site_name" content="${h(nimi)}">
<meta property="og:title" content="${h(pealkiri)}">
<meta property="og:description" content="${h(lyhike(kirjeldus, 170))}">
<meta property="og:url" content="${U}${tee}">
<meta property="og:locale" content="${keel === 'et' ? 'et_EE' : 'en_GB'}">
<meta property="og:image" content="${U}${h(jagamispilt || 'jagamine.jpg')}">
<meta name="twitter:card" content="summary_large_image">
${avaleht && O.google ? `<meta name="google-site-verification" content="${h(O.google)}">\n` : ''}<meta name="theme-color" content="${pilt?.toon || '#0b1115'}">
<link rel="icon" href="${juur}ikoon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${juur}ikoon.png">
<link rel="preload" href="${juur}fondid/ysabeau-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${juur}leht.css${v}">
${ld({ '@context': 'https://schema.org', '@graph': andmed })}
</head>
<body class="${klass}">
<a class="otse" href="${avaleht ? '#galerii' : '#sisu'}">${h(avaleht ? T.otse : T.otsesisu)}</a>
<header class="pais${avaleht ? '' : ' alla'}" id="pais">
  <a class="pais-nimi" id="paisnimi" href="${osa('algus')}"${A.allkiri ? ` aria-label="${h(nimi)}"` : ''}>${A.allkiri ? allkiri(juur) : h(nimi)}</a>
  <nav id="menuu" aria-label="${h(T.lehed)}">
    <a href="${osa('galerii')}">${h(T.galerii)}</a>
    ${A.filmid.length ? `<a href="${osa('film')}">${h(T.film)}</a>` : ''}
    ${minuLood.length ? `<a href="${avaleht ? '#lood' : juur + T.tee.lood}"${klass === 'lugu' ? ' aria-current="true"' : ''}>${h(T.lood)}</a>` : ''}
    <a href="${osa('minust')}">${h(T.minust)}</a>
    <a href="${osa('kirjuta')}">${h(T.kirjuta)}</a>
    <a id="keel" href="${juur}${teineTee ?? X.tee.kodu}" lang="${teine}" hreflang="${teine}" aria-label="${teine.toUpperCase()}: ${h(T.teinekeel)}">${teine.toUpperCase()}</a>
  </nav>
</header>
${sisu(juur, osa)}
<footer class="jalus">
  <p>© ${new Date(A.versioon || Date.now()).getUTCFullYear()} ${h(nimi)}</p>
  <ul class="sotsiaal">${sotsiaal()}</ul>
  <a class="jalus-kiri" href="${osa('kirjuta')}">${h(T.kirjutamulle)}</a>
  <a class="jalus-kiri" href="${juur}${T.tee.privaatsus}">${h(T.privaatsus)}</a>
  ${K(O.tutvustus) ? `<p class="jalus-lause">${h(K(O.tutvustus))}</p>` : ''}
  <p class="jalus-lause" id="oigused">${h(T.oigused)} <a href="${osa('kirjuta')}">${h(T.kysiluba)}</a>${naidisega ? ' ' + h(T.naidisoigus) : ''}</p>
  ${uudiskiri()}
  ${avaleht && naidised.length ? `<details id="autorid"><summary>${h(T.autorid)}</summary><p>${h(T.autorijutt)}</p><ul>${naidised.map(p => `<li>${h(K(p.nimi) || K(A.lause))}: <a href="${h(p.naidis.link)}" rel="noopener" target="_blank">„${h(p.naidis.pealkiri)}“</a>, ${h(p.naidis.autor)}, <a href="https://creativecommons.org/licenses/by/2.0/" rel="license noopener" target="_blank">CC BY 2.0</a></li>`).join('')}</ul></details>` : ''}
</footer>
${avaleht ? '' : `<script src="${juur}uhine.js${v}"></script>\n</body>\n</html>\n`}`;
        return juur;
      };

      /* ---- avaleht ---- */
      const kodupilt = A.avaklipp?.poster ? 'filmid/' + A.avaklipp.poster : null, oma = A.pildid.filter(p => !p.naidis);
      const lugurida = (l, juur) => { const p = leiaPilt(l.pildid?.[0]); return `<li><a href="${juur}${T.tee.lood}${h(l.id)}/"><time datetime="${h(l.kuup)}">${h(kuup(l.kuup))}</time><span class="lood-nimi">${h(l.pealkiri[keel])}</span>${p ? `<span class="lood-pilt">${img(p, juur, '(max-width:640px) 100vw, 26vw').replace(/alt="[^"]*"/, 'alt=""')}</span>` : ''}</a></li>`; };
      const galeriiread = (l, juur) => l.map(p => `<div class="rida">${foto(p, juur, '100vw')}</div>`).join('');
      leht({
        tee: T.tee.kodu, teineTee: X.tee.kodu, avaleht: true, klass: 'avaleht', pilt: avapilt,
        pealkiri: K(O.pealkiri) || nimi, kirjeldus: K(O.kirjeldus) || K(A.lause), marksonad: K(O.marksonad), jagamispilt: A.jagamispilt && 'pildid/' + A.jagamispilt,
        ld: [{ ...isik, ...(A.jagamispilt && { image: `${U}pildid/${A.jagamispilt}` }) }, { '@type': 'WebSite', '@id': U + '#leht', url: U, name: nimi, inLanguage: KEELED, publisher: { '@id': U + '#mina' } },
          { '@type': 'CollectionPage', url: U + T.tee.kodu, name: K(O.pealkiri) || nimi, description: K(O.kirjeldus), inLanguage: keel, isPartOf: { '@id': U + '#leht' }, about: { '@id': U + '#mina' } },
          ...(K(A.tellimus?.nimi) ? [{ '@type': 'Service', name: K(A.tellimus.nimi), description: loigud(K(A.tellimus.jutt)).join(' '), serviceType: keel === 'et' ? 'Droonivõtted, aerofotod ja droonivideod' : 'Aerial photography and drone video', provider: { '@id': U + '#mina' }, areaServed: { '@type': 'Country', name: keel === 'et' ? 'Eesti' : 'Estonia' }, url: `${U}${T.tee.kodu}#film` }] : [])],
        sisu: juur => `
<div class="korgus" id="korgus" aria-hidden="true"><span id="korgusnr"><b>120 m</b></span></div>

<main>
  <section class="ava" id="algus">
    <div class="ava-kleep">
      <img class="ava-pilt" id="avapilt" alt="" fetchpriority="high" ${kodupilt ? `src="${juur}${h(kodupilt)}"` : avapilt ? `src="${juur}${h(fail(avapilt, 1280))}" srcset="${avapilt.laiused.map(w => `${juur}pildid/${h(avapilt.id)}-${w}.${avapilt.laad || 'webp'} ${w}w`).join(', ')}" sizes="max(100vw,133vh)"` : ''}>
      <canvas class="ava-louend" id="louend" aria-hidden="true"></canvas>
      <div class="ava-tekst" id="avatekst">
        <h1 id="nimi">${h(nimi)}</h1>
        <p id="lause">${h(K(A.lause))}</p>
        <a class="laskumine" href="#galerii"><span>${h(T.alusta)}</span>
          <svg viewBox="0 0 12 28" width="12" height="28" aria-hidden="true"><path d="M6 0v26M1 21l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>
      </div>
    </div>
  </section>

  <p class="mote" id="mote"${K(A.mote) ? '' : ' hidden'}>${K(A.mote).split(/\s+/).filter(Boolean).map((w, i) => `<span style="--i:${i}">${h(w)}</span>`).join(' ')}</p>

  <section class="lemmikud" id="lemmikud" hidden>
    <h2 class="peidus">${h(T.lemmikud)}</h2>
    <div class="lemmik-kleep"><ul class="lemmik-rada" id="rada"></ul></div>
  </section>

  <section id="galerii" class="galerii">
    <div class="peatykk">
      <h2>${h(T.ylalt)} <small>${h(T.lisapealkiri.ylalt)}</small></h2>
      <button type="button" class="nupp" id="esitlus"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor"/></svg>${h(T.esitlus)}</button>
    </div>
    ${A.pildid.some(p => p.naidis) ? `<p class="naidisjutt">${h(T.naidis)}</p>` : ''}
    <div id="read-ylalt">${galeriiread(jrk.filter(p => p.vaade === 'ylalt' && p !== lopp), juur)}</div>
  </section>

  <section id="film" class="film"${A.filmid.length || K(A.tellimus?.nimi) ? '' : ' hidden'}>
    <h2 class="peidus">${h(T.filmid)}</h2>
    ${A.filmid.length ? `<div class="lava">
      <video id="lava" muted loop playsinline preload="none"${A.filmid[0].poster ? ` poster="${juur}filmid/${h(A.filmid[0].poster)}"` : ''}></video>
      <button type="button" class="nupp lava-nupp" id="vaatafilmi">${h(T.vaatafilmi)}</button>
    </div>
    <ul class="filmid" id="filmid">${A.filmid.map((f, i) => `<li><button type="button" aria-pressed="${!i}">${h(K(f.nimi))}</button></li>`).join('')}</ul>` : ''}
    ${K(A.tellimus?.nimi) ? `<div class="tellimus" id="tellimus"><h3>${h(K(A.tellimus.nimi))}</h3><div>${loigud(K(A.tellimus.jutt)).map(l => `<p>${h(l)}</p>`).join('')}</div><a class="nupp" id="pakkumine" href="#kirjuta">${h(T.pakkumine)}</a></div>` : ''}
  </section>

  <section class="galerii">
    <div class="peatykk"><h2>${h(T.maalt)} <small>${h(T.lisapealkiri.maalt)}</small></h2></div>
    <div id="read-maalt">${galeriiread(jrk.filter(p => p.vaade !== 'ylalt' && p !== lopp), juur)}</div>
  </section>

  ${minuLood.length ? `<section id="lood" class="lood">
    <div class="peatykk"><h2>${h(T.lood)}</h2>${minuLood.length > 3 ? `<a class="nupp" href="${juur}${T.tee.lood}">${h(T.koiklood)}</a>` : ''}</div>
    <ul class="loorida">${minuLood.slice(0, 3).map(l => lugurida(l, juur)).join('')}</ul>
  </section>` : ''}

  <section id="minust" class="minust">
    <div class="minust-pilt" id="minustpilt">${lopp ? foto(lopp, juur, '(max-width:820px) 100vw, 46vw') : ''}</div>
    <div class="minust-tekst">
      <h2>${h(T.minust)}</h2>
      <div id="minustjutt">${loigud(K(A.minust)).map(l => `<p>${h(l)}</p>`).join('')}</div>
      ${A.allkiri ? allkiri(juur) : ''}
      <ul class="sotsiaal">${sotsiaal()}</ul>
    </div>
  </section>

  <section id="kirjuta" class="kirjuta">
    <form id="kiri" novalidate>
      <p class="lause">
        <span>${h(T.tere(nimi.split(' ')[0]))}</span>
        <span>${h(T.v_nimi)}</span> <input name="nimi" autocomplete="name" required placeholder="${h(T.ph_nimi)}" aria-label="${h(T.al_nimi)}">
        <span>${h(T.v_ja)}</span> <span class="valik"><select name="teema" aria-label="${h(T.al_teema)}">${T.teemad.map(t => `<option>${h(t)}</option>`).join('')}</select></span><span class="punkt">.</span>
        <span>${h(T.v_vasta)}</span> <input name="epost" type="email" autocomplete="email" inputmode="email" required placeholder="${h(T.ph_epost)}" aria-label="${h(T.al_epost)}"><span class="punkt">.</span>
      </p>
      <label class="sonum"><span>${h(T.v_sonum)}</span><textarea name="sonum" rows="3" required></textarea></label>
      <input class="mesi" type="checkbox" name="botcheck" tabindex="-1" aria-hidden="true">
      <div class="vormi-lopp"><button class="nupp taidetud" type="submit">${h(T.saada)}</button><p id="vormiteade" role="status"></p></div>
      <p class="vormiandmed">${h(T.vormiandmed)} <a href="${juur}${T.tee.privaatsus}">${h(T.privaatsus)}</a></p>
    </form>
  </section>
</main>
`
      });
      failid[T.tee.kodu + 'index.html'] += `
<dialog class="vaataja" id="vaataja" aria-label="${h(T.foto)}">
  <div class="v-lava" id="vlava"><img id="vpilt" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" draggable="false"></div>
  <div class="v-alus">
    <div class="v-info"><p class="v-nimi" id="vnimi"></p><p class="v-koht" id="vkoht"></p><p class="v-lisa" id="vlisa"></p><p class="v-juhis" id="vjuhis"></p></div>
    <div class="v-nupud">
      <a class="nupp" id="vkysi" href="#kirjuta">${h(T.kysi)}</a>
      <button type="button" class="nupp" id="vesita" aria-label="${h(T.al_esita)}"><svg viewBox="0 0 24 24"><path class="i-play" d="M8 5l11 7-11 7z"/><path class="i-paus" d="M8 5h3v14H8zM14 5h3v14h-3z"/></svg><span id="vesitasilt">${h(T.esita)}</span></button>
      <button type="button" class="ring" id="veel" aria-label="${h(T.al_eelmine)}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" class="j"/></svg></button>
      <button type="button" class="ring" id="vjarg" aria-label="${h(T.al_jargmine)}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" class="j"/></svg></button>
    </div>
  </div>
  <button type="button" class="ring v-kinni" id="vkinni" aria-label="${h(T.al_sulge)}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" class="j"/></svg></button>
</dialog>

<dialog class="kino" id="kino" aria-label="${h(T.film)}"><div id="kinosisu"></div>
  <button type="button" class="ring v-kinni" id="kinokinni" aria-label="${h(T.al_sulge)}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" class="j"/></svg></button></dialog>

<div class="kursor" id="kursor" aria-hidden="true">${h(T.ava)}</div>
<script src="${T.tee.kodu ? '../' : ''}andmed.js?v=${A.versioon || 1}"></script>
${['sonad.js', 'uhine.js', 'ava.js', 'leht.js'].map(f => `<script src="${T.tee.kodu ? '../' : ''}${f}${v}"></script>`).join('\n')}
</body>
</html>
`;

      /* ---- iga pildi oma leht ---- */
      jrk.forEach((p, i) => {
        const eel = jrk[(i - 1 + jrk.length) % jrk.length], jarg = jrk[(i + 1) % jrk.length], sarnased = [1, 2, 3, 4].map(d => jrk[(i + d) % jrk.length]).filter((q, k, l) => q !== p && l.indexOf(q) === k);
        const n = pildinimi(p), koht = K(p.koht), tee = `${T.tee.pilt}${p.id}/`, lugu = minuLood.find(l => l.pildid?.includes(p.id));
        leht({
          tee, teineTee: `${X.tee.pilt}${p.id}/`, klass: 'pildileht', pilt: p,
          pealkiri: `${[n, n.includes(koht) ? '' : koht].filter(Boolean).join(', ')}: ${T.liik[p.vaade].toLowerCase()} | ${nimi}`,
          kirjeldus: [p.naidis ? '' : K(p.jutt), `${T.liik[p.vaade]}: ${[n, n.includes(koht) ? '' : koht, p.aasta].filter(Boolean).join(', ')}.`, p.naidis ? '' : `${T.foto}: ${nimi}.`].filter(Boolean).join(' '),
          jagamispilt: p.naidis ? '' : fail(p, 1280),
          ld: [rada([[nimi, T.tee.kodu], [n, tee]]), ...(p.naidis ? [] : [pildiLd(p)])],
          sisu: (juur, osa) => `<main id="sisu">
  <div class="pl-lava" style="--r:${(p.w / p.h).toFixed(4)}">${img(p, juur, `min(100vw,${Math.round(82 * p.w / p.h)}vh)`, 'fetchpriority="high" decoding="async"')}</div>
  <div class="pl-info">
    <div><h1>${h(n)}</h1>${kohtAasta(p) ? `<p class="v-koht">${h(kohtAasta(p))}</p>` : ''}
    ${loigud(K(p.jutt)).map(l => `<p>${h(l)}</p>`).join('')}${p.naidis ? `<p class="v-lisa">${h(T.naidispilt)}: <a href="${h(p.naidis.link)}" rel="noopener">${h(p.naidis.autor)}</a>, CC BY 2.0</p>` : ''}
    ${lugu ? `<p><a href="${juur}${T.tee.lood}${h(lugu.id)}/">${h(T.pildilugu)}: ${h(lugu.pealkiri[keel])}</a></p>` : ''}</div>
    <div class="v-nupud"><a class="nupp" href="${osa('kirjuta').replace('#', '?pilt=' + encodeURIComponent(p.id) + '#')}">${h(T.kysi)}</a>
      <a class="ring" rel="prev" href="${juur}${T.tee.pilt}${h(eel.id)}/" aria-label="${h(T.al_eelmine)}"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" class="j"/></svg></a>
      <a class="ring" rel="next" href="${juur}${T.tee.pilt}${h(jarg.id)}/" aria-label="${h(T.al_jargmine)}"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" class="j"/></svg></a></div>
  </div>
  ${sarnased.length ? `<section class="galerii pl-veel"><div class="peatykk"><h2>${h(T.veel)}</h2><a class="nupp" href="${osa('galerii')}">${h(T.koikpildid)}</a></div><div class="rida reas">${sarnased.map(q => foto(q, juur, '(max-width:640px) 50vw, 25vw')).join('')}</div></section>` : ''}
</main>`
        });
      });

      /* ---- privaatsus ---- */
      leht({
        tee: T.tee.privaatsus, teineTee: X.tee.privaatsus, klass: 'tekstileht', pilt: avapilt, pealkiri: `${T.privaatsus} | ${nimi}`, kirjeldus: T.privaatsuskirjeldus, ld: [rada([[nimi, T.tee.kodu], [T.privaatsus, T.tee.privaatsus]])],
        sisu: (juur, osa) => `<main id="sisu"><div class="peatykk"><h1>${h(T.privaatsus)}</h1></div><div class="lugu-sisu">${T.privaatsustekst({ nimi: h(nimi), epost: h(A.epost), vorm: !!A.vormivoti, uudiskiri: https(A.uudiskiri), youtube: A.filmid.some(f => f.youtube), kiri: osa('kirjuta') }).map(([p, t]) => `${p ? `<h2>${h(p)}</h2>` : ''}<p>${t}</p>`).join('\n')}</div></main>`
      });

      /* ---- lood ---- */
      if (minuLood.length) {
        const teisel = lood(teine);
        leht({
          tee: T.tee.lood, teineTee: teisel.length ? X.tee.lood : null, klass: 'lugu', pilt: leiaPilt(minuLood[0].pildid?.[0]) || avapilt, pealkiri: `${T.lood} | ${nimi}`, kirjeldus: T.lookirjeldus, jagamispilt: A.jagamispilt && 'pildid/' + A.jagamispilt,
          ld: [rada([[nimi, T.tee.kodu], [T.lood, T.tee.lood]])],
          sisu: juur => `<main id="sisu" class="lood"><div class="peatykk"><h1>${h(T.lood)}</h1></div><ul class="loorida">${minuLood.map(l => lugurida(l, juur)).join('')}</ul></main>`
        });
        minuLood.forEach((l, i) => {
          const pildid = (l.pildid || []).map(leiaPilt).filter(Boolean), kaas = pildid[0], muud = pildid.slice(1), osad = loigud(l.sisu[keel]), tee = `${T.tee.lood}${l.id}/`, uuem = minuLood[i - 1], vanem = minuLood[i + 1];
          let k = 0; const sisse = juur => osad.map((o, n) => { let s = `<p>${h(o)}</p>`; while (k < muud.length && (n + 1) / osad.length >= (k + 1) / (muud.length + 1) && n < osad.length - 1 || k < muud.length && n === osad.length - 1) { const q = muud[k++]; s += `<div class="rida ${q.kuju === 'suur' ? 'suur' : 'solo' + (k % 2 ? '' : ' parem')}">${foto(q, juur, q.kuju === 'suur' ? '100vw' : '78vw')}${silt(q)}</div>`; } return s; }).join('\n');
          leht({
            tee, teineTee: teisel.some(x => x.id === l.id) ? `${X.tee.lood}${l.id}/` : null, klass: 'lugu', pilt: kaas || avapilt, skeem: 'article', pealkiri: `${l.pealkiri[keel]} | ${nimi}`, kirjeldus: osad[0], jagamispilt: kaas && !kaas.naidis ? fail(kaas, 1280) : '',
            ld: [rada([[nimi, T.tee.kodu], [T.lood, T.tee.lood], [l.pealkiri[keel], tee]]), ...(l.naidis ? [] : [{ '@type': 'BlogPosting', headline: l.pealkiri[keel], datePublished: l.kuup, inLanguage: keel, mainEntityOfPage: U + tee, author: { '@type': 'Person', '@id': U + '#mina', name: nimi, url: U }, ...(kaas && !kaas.naidis && { image: U + fail(kaas, 1280) }) }])],
            sisu: juur => `<main id="sisu"><article>
  <header class="lugu-ava">${kaas ? img(kaas, juur, 'max(100vw,130vh)', 'fetchpriority="high" decoding="async"') : ''}<div><time datetime="${h(l.kuup)}">${h(kuup(l.kuup))}</time><h1>${h(l.pealkiri[keel])}</h1></div></header>
  <div class="lugu-sisu">${l.naidis ? `<p class="v-koht">${h(T.naidislugu)}</p>` : ''}${sisse(juur)}</div>
</article>
<nav class="lugu-edasi" aria-label="${h(T.lood)}">${vanem ? `<a href="${juur}${T.tee.lood}${h(vanem.id)}/"><small>${h(T.eelminelugu)}</small>${h(vanem.pealkiri[keel])}</a>` : ''}${uuem ? `<a href="${juur}${T.tee.lood}${h(uuem.id)}/"><small>${h(T.jargminelugu)}</small>${h(uuem.pealkiri[keel])}</a>` : ''}<a href="${juur}${T.tee.lood}">${h(T.koiklood)}</a></nav>
</main>`
          });
        });
      }
    }

    /* ---- sitemap: ainult siis, kui lehel on ainult omaniku enda pildid ---- */
    if (!naidisega) {
      const kuup = new Date(A.versioon || Date.now()).toISOString().slice(0, 10), pildiga = t => { const p = jrk.find(p => t.endsWith(`/${p.id}/`)); return p ? `<image:image><image:loc>${U}pildid/${h(p.id)}-${p.laiused.at(-1)}.${p.laad || 'webp'}</image:loc></image:image>` : ''; };
      failid['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${Object.keys(failid).map(f => f.replace(/index\.html$/, '')).map(t => `<url><loc>${U}${h(t)}</loc><lastmod>${kuup}</lastmod>${pildiga('/' + t)}</url>`).join('\n')}\n</urlset>\n`;
    }
    return failid;
  };
})();
