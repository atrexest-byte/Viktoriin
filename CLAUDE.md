# Viktoriin

GitHub Pages avaldab `main` haru juurkausta. GitHubis ehitamise sammu ei ole: failid lähevad üles nii, nagu nad on.

| Kaust | Mis see on | Aadress |
|---|---|---|
| `uus/` | Mälumäng (kasutusel) | https://atrexest-byte.github.io/Viktoriin/uus/ |
| `index.html` | Mälumängu vana versioon (varuks) | https://atrexest-byte.github.io/Viktoriin/ |
| `veebileht/` | Veebileht | https://atrexest-byte.github.io/Viktoriin/veebileht/ |

## „Saada üles“

Kui kasutaja ütleb „saada üles“ (või sama mõttega), siis küsimata:

1. tee commit ja lükka tööharu GitHubi;
2. lükka sama commit `main` harusse (ainult fast-forward, mitte kunagi `--force`);
3. oota, kuni selle commit'i „pages build and deployment“ on õnnestunud, ja alles siis ütle, et muudatus on üleval, koos aadressiga.

Enne seda ütlemist `main` harusse midagi ei lükata.

Veebilehe töö ei muuda mälumängu faile (`uus/` ja juurkausta `index.html`).

## Veebileht (`veebileht/`)

Kristjan Utsali foto- ja videoportfoolio. Eesti keel on juurkaustas, inglise keel kaustas `en/`.

| Fail | Milleks |
|---|---|
| `andmed.js` | Kogu sisu (pildid, filmid, lood, tekstid, lingid). Seda kirjutab redaktor. |
| `sonad.js` | Lehe sõnad mõlemas keeles, ka privaatsustekst. |
| `ehita.js` | Teeb sisust valmis HTML-i: avaleht, iga pildi leht, iga loo leht, privaatsus, `sitemap.xml`. Sama kood jookseb redaktoris ja käsureal. |
| `leht.css`, `leht.js`, `ava.js`, `uhine.js` | Kujundus, galerii ja vaataja, avapildi WebGL, kõigi lehtede ühised asjad. |
| `redaktor/` | Kasutaja redaktor. Kui kasutaja vajutab seal „Avalda“, teeb see commit'i `main` harusse. |

- HTML-faile (`index.html`, `en/`, `pilt/`, `lood/`, `privaatsus/`) ja `sitemap.xml` käsitsi ei muudeta. Pärast iga muudatust failides `ehita.js`, `sonad.js`, `leht.css` või skriptides käivita `node veebileht/tooriistad/ehita.mjs` ja pane tulemus samasse commit'i.
- Kasutaja võib vahepeal redaktorist avaldada. Enne tööd ja enne üleslükkamist tee `git fetch origin main` ja ühenda see oma haruga. Kui `andmed.js` on muutunud, jääb kasutaja sisu alles ja HTML ehitatakse uuesti.
- Avaldatud pildi ja loo `id` ei muutu, sest see on aadress, mida Google ja jagajad teavad.
- Kuni sisus on mõni `naidis`, on kõik lehed `noindex` ja `sitemap.xml` puudub. Kui näidised on eemaldatud, muutub see ise.
- Näidisfotod on teiste autorite omad (CC BY 2.0): autor peab jääma nähtavale ja Kristjani nime ega vesimärki neile ei panda.
- Oma domeeni korral muuda `andmed.js` väljal `aadress` ja ehita uuesti.
- Tekstid: kasutaja annab mõtte, lõpliku sõnastuse teeb Claude. Uued isiklikud tekstid (näiteks „Minust“) näita enne lehele panekut talle.
- E-posti ega võtmeid lehele ise ei lisata, need paneb kasutaja redaktoris.
- Leht peab töötama ka vanas teleribrauseris (Chrome 83) ja Safaris: uuemale CSS-ile (`color-mix`, `inset`, `aspect-ratio`, kerimisanimatsioonid) jääb alati varuvariant. Kontrolli telefoni püsti ja külili, arvutit ning telerit 1920×1080 nooleklahvidega.

### Tuleta kasutajale meelde

- Jagamispildid on valimata: mis pilt ilmub, kui keegi jagab lehe linki (redaktoris pildi juures „Pilt, mis ilmub lehe linki jagades“). Seni on seal nimega pilt `jagamine.jpg`. Iga pildi enda link näitab juba seda pilti.
