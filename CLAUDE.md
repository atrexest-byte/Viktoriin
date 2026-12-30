# Viktoriin

GitHub Pages avaldab `main` haru juurkausta. GitHubis ehitamise sammu ei ole: failid lähevad üles nii, nagu nad on.

| Kaust | Mis see on | Aadress |
|---|---|---|
| `uus/` | Mälumäng (kasutusel) | https://atrexest-byte.github.io/Viktoriin/uus/ |
| `ajajoon/` | Ajajoone mäng, ka äpina avakuval (kasutusel) | https://atrexest-byte.github.io/Viktoriin/ajajoon/ |
| `index.html` | Mälumängu vana versioon (varuks) | https://atrexest-byte.github.io/Viktoriin/ |
| `veebileht/` | Ainult suunamine veebilehe uuele aadressile | https://atrexest-byte.github.io/ |

## „Saada üles“

Kui kasutaja ütleb „saada üles“ (või sama mõttega), siis küsimata:

1. tee commit ja lükka tööharu GitHubi;
2. lükka sama commit `main` harusse (ainult fast-forward, mitte kunagi `--force`);
3. oota, kuni selle commit'i „pages build and deployment“ on õnnestunud, ja alles siis ütle, et muudatus on üleval, koos aadressiga.

Enne seda ütlemist `main` harusse midagi ei lükata.

Kristjan Utsali veebileht on eraldi hoidlas `atrexest-byte/atrexest-byte.github.io` (aadress https://atrexest-byte.github.io/, seal on ka selle juhised). Veebilehe töö ei muuda mälumängu faile (`uus/` ja juurkausta `index.html`).

## Ajajoone mäng (`ajajoon/`)

Toodi üle Claude'i lehelt „Ajajoone mäng“ ja on sellest nüüd eraldi: muudatused tehakse siin.

- `mang.js` on mäng ise (pildid, sündmused, mängu käik, pult, redaktor), `yhendus.js` ühendus, PIN ja pildifailid, `kokku.js` saatejuhi puldi kokkuvõtted (võti: teema + aasta). Uue sündmusega `EV` loendis lisa ka kokkuvõte ja pilt (`MAP`).
- Andmed on mälumängu Firebase'i projektis harus `games/_ajajoon` (`events`, `settings`, `live`, `room`, `cmd`, `media`). Mälumängu harusid (`games/_lib`, `games/<kood>`) mäng ei puutu.
- PIN on sama mis mälumängus. Seda küsitakse redaktoris, teleris ja puldis, mängijatelt ja üksi mängijalt mitte.
- Täisekraan: äpp avaneb ribadeta (`display: fullscreen`), varem paigaldatud äpp läheb täis esimesest vajutusest, brauseris on päises nupp `#nFull`. iPhone'i Safaris täisekraani ei ole, seal nuppu ei näidata.
- Testimiseks kohalik andmebaas: Firebase'i emulaator ja `?emu=9000&ns=nimi` (töötab ainult `localhost` aadressil). Päris andmebaasi testandmeid ei jäeta.
- `sw.js`: internetiga alati uusim versioon, võrguta viimati nähtud. Uue faili lisamisel täienda loendit `FAILID` ja suurenda `HOID` numbrit.
- Peab töötama ka vanas teleris (Chrome 83) ja Safaris: `inset`, `??=`, `light-dark()` ja muu uuem ei sobi, `aspect-ratio` vajab varuvarianti.
