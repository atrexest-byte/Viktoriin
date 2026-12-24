'use strict';
/* Lõplik mälumäng: lisatakse raamatukokku üks kord, olemasolevaid mänge ei muudeta.
   sv = versioon. Kui mäng on vanema versiooniga juba olemas, lisatakse selle lõppu ainult küsimused alates numbrist SEED_ADD. */
const SEED_ADD = 17;
/* sõnastuse parandused juba lisatud mängus: [vana, uus]; muudetakse ainult siis, kui tekst on endiselt vana */
const SEED_FIX = [['Maailma suurim kruiisilaev Icon of the Seas', 'Icon of the Seas']];
const SEED_QUIZ = {
 "id": "vaskna2026l",
 "title": "Mälumäng Vaskna talus 2026",
 "sub": "Jõuluõhtu",
 "th": "joul",
 "ic": "kuusk",
 "time": 60,
 "jok": 1,
 "pub": 75,
 "snd": true,
 "host": "",
 "sv": 3,
 "qs": [
  {
   "q": "Eestis on trükitud tilluke eestikeelne raamat, milles on kokku vaid 78 sõna. Need 78 sõna oskab aga peaaegu iga eestlane peast. Mis tekst on raamatus?",
   "a": "Eesti hümni sõnad"
  },
  {
   "q": "Räpina sirelite aretaja Adolf Vaigla nimetas ühe oma sireli tütarlapse järgi, kes sündis 1951. aastal ja kelle isa oli Eestisse jäänud ameeriklane. Tüdrukust sai hiljem üks Eesti armastatumaid lauljaid. Kes?",
   "a": "Silvi Vrait",
   "h": "Ta on esindanud Eestit ka Eurovisioonil.",
   "e": "Silvi Vraidi (1951–2013) isa oli pärast sõda Eestisse jäänud ameeriklane. Adolf Vaigla nimetas oma sirelisordi lauljanna auks, kes esindas Eestit 1994. aasta Eurovisioonil looga „Nagu merelaine“."
  },
  {
   "q": "Eestis kasvab looduslikult ainult üks paplite perekonna liik ja seda tunneb iga eestlane, kuigi ei tea, et see on pappel. Mis puu?",
   "a": "Harilik haab",
   "e": "Botaaniliselt kuulub harilik haab (Populus tremula) paplite perekonda. Kuigi parkides ja alleedel kasvab Eestis ka teisi sissetoodud papliliike, on haab ainus, mis kasvab meil looduslikult."
  },
  {
   "q": "Sangastes sündinud Hermann Lerchenbaum oli USA koondises 1896. aasta esimestel tänapäeva olümpiamängudel. Ta ei võistelnud, aga sellegipoolest on tal Eesti spordiloos eriline koht. Mis koht?",
   "a": "Esimene eestlane olümpiamängudel",
   "e": "Ta oli liige USA sõjalaevastiku sõudemeeskonnas, kes pidi võistlema 1896. aasta Ateena olümpiamängudel, ent sõudevõistlused jäid tormi tõttu ära."
  },
  {
   "q": "Kui AS Viisnurk lõpetas 2004. aastal Pärnus suusatootmise, müüdi seadmed ja liinid ühele Austria suusahiiule, kes kolis need oma Lääne-Ukrainas asuvasse tehasesse. See Ukraina vabrik sai 1940. aastatel alguse mööblitehasena, kuid toodab tänapäeval suurema osa selle Austria brändi suuskadest. Nimetage nii see Eesti suusabränd, mille tootmine Pärnus lõppes, kui ka Ukraina tehas (sobib nii ametlik nimi kui ka ajalooline nimi/kaubamärk), kuhu liinid viidi.",
   "a": "Visu ja Fischer-Mukachevo (Tisa / Tysa)",
   "e": "Austria tootja Fischer ostis Pärnu Visu liinid ja koondas tootmise Lääne-Ukrainas asuvasse Mukatševo tehasesse.",
   "n": "1 punkt kummagi vastuse eest."
  },
  {
   "q": "1625. aastal sai Saksamaa hansalinna Stralsundi Maarja kirikust (151 m) maailma kõrgeim ehitis. Ta sai selle tiitli aga alles pärast seda, kui eelmise rekordiomaniku torni lõi pikne ja see maha põles. Millist kirikut peeti aastatel 1549–1625 maailma kõrgeimaks ehitiseks?",
   "a": "Tallinna Oleviste kirik",
   "e": "Oleviste kiriku torni kõrguseks hinnati toona umbes 159 meetrit, mis tegi sellest 16. sajandil maailma kõrgeima ehitise. 1625. aastal tabas torni pikne ja see põles maha; tänapäeval on kiriku kõrgus 123,7 meetrit."
  },
  {
   "q": "2006. aasta Saksamaa jalgpalli MM-i maskotil, püksata lõvi Goleol, oli kaaslane – rääkiv jalgpall. Palli nimi valiti saksa kõnekeele järgi, kus see sõna tähendab slängis jalgpalli, tavakeeles aga hoopis tabletti. Eestis on see tuntud 5-täheline naisenimi ning samanimeline naistegelane on olemas ka telesarjas „Õnne 13“. Mis nimi?",
   "a": "Pille"
  },
  {
   "q": "Ühe Eesti krooni rahatähe tagaküljel oli kujutatud loodusobjekt, mille sisse valati 1970. aastatel umbes 8 tonni raudbetooni ja mille nimi pärineb tulejumal Lauritsalt. Rahatähe esiküljel oli aga Peterburi Jaani koguduse kauaaegne pastor. Nimetage kõik kolm: rahatähe väärtus, esiküljel olnud isik ja tagaküljel kujutatud loodusobjekt.",
   "a": "10 krooni, Jakob Hurt, Tamme-Lauri tamm",
   "n": "Punkti saamiseks peavad olema õiged kõik kolm."
  },
  {
   "q": "See ralli algas 1953. aastal kuninganna Elizabeth II kroonimise auks ja toimub väljaspool Euroopat, kus teedel võivad ees olla ka metsloomad. Eesti sõitjad on seal korduvalt poodiumil olnud. Mis ralli?",
   "a": "Safari ralli (Keenia)",
   "e": "Ott Tänak ja Martin Järveoja on jõudnud WRC üldarvestuses poodiumile kahel korral – 2021. aastal (3. koht) ja 2025. aastal (2. koht). Lisaks võitsid Robert Virves ja Jakko Viilo 2026. aastal Safari ralli WRC2 klassis."
  },
  {
   "q": "Tiit Vähi ostis 1998. aastal Umblu saare Kaberneeme lähedal. 2020. aastal osteti 29 000 euro suuruse müügihinnaga pakkumisel olnud ühehektarine Väheloo saar Pärispea lähedal. Ostja oli varem laulnud oma saarest, mille keskel on baar. Kes ostis Väheloo saare?",
   "a": "Nublu",
   "e": "2022. aastal pani ta saare ise uuesti müüki 139 000 euroga."
  },
  {
   "q": "1913. aastal elasid ühes Euroopa linnas mõne kilomeetri raadiuses korraga Hitler, Stalin, Trotski, Tito ja Freud. Mis linnas?",
   "a": "Viin",
   "e": "1913. aasta jaanuaris viibisid nad kõik samal ajal Viinis ja selle lähiümbruses: Freud pidas oma kliinikut, Hitler püüdis kunstnikuna läbi lüüa, Trotski ja Stalin tegutsesid eksiilis ning Tito töötas lähedal Daimleri tehases. Mitmed neist käisid isegi samas Café Centrali kohvikus."
  },
  {
   "q": "1978. aasta Eurovisiooni ajal katkestas Jordaania televisioon ülekande ja näitas selle asemel lillepilte. Hiljem teatati Jordaania vaatajatele, et võitis Belgia, kuigi tegelikult oli Belgia teine. Miks ülekanne katkestati?",
   "a": "Iisrael hakkas võitma",
   "e": "Pariisis toimunud võistluse võitis Iisrael looga „A-Ba-Ni-Bi“. Kuna Jordaania ei tunnustanud toona Iisraeli riiki, näidati nende esinemise ajal lillepilte ning hääletuse lõpus katkestati ülekanne täielikult."
  },
  {
   "q": "Need on maailma kõige põhja- ja kõige lõunapoolsem miljonilinn. Mõlemad on nimetatud ajaloolise isiku järgi, mõlemas on peetud olümpiavõistlusi ja kumbki ei ole oma riigi pealinn. Mis linnad?",
   "a": "Peterburi ja Melbourne",
   "e": "Peterburi on nimetatud apostel Peetruse järgi ja võõrustas 1980. aasta OM-i jalgpallimänge; Melbourne sai nime Briti peaministri lord Melbourne'i järgi ja korraldas 1956. aasta olümpiamängud."
  },
  {
   "q": "Selle sõidu sooritamiseks pead ühel ja samal mäel sõitma nii palju kordi üles ja alla, et kogutõus oleks 8848 meetrit. Mis on selle sõidu nimi?",
   "a": "Everesting",
   "e": "Ratturite seas alguse saanud väljakutse, mille eesmärk on koguda ühe sõiduga kokku Mount Everesti kõrgus. Tänapäeval tehakse seda ka joostes."
  },
  {
   "q": "1959. aastal külastas Nikita Hruštšov USA-d. Ühte kohta, kuhu ta väga minna tahtis, ameeriklased teda julgeolekukaalutlustel ei lubanud. Kuhu?",
   "a": "Disneyland",
   "e": "Los Angelese politsei ja julgeolekuteenistus ei suutnud rahvarohkes lõbustuspargis Hruštšovi turvalisust tagada. Nõukogude liider sai sellest nii vihaseks, et küsis avalikult: „Mis teil seal on – raketibaasid või gangsterid, kes tahavad mind tappa?“"
  },
  {
   "q": "1961. aastal rajasid Kuuba võimud Guantánamo baasi ümber umbes 13 km pikkuse tõkke, et kuubalased ei saaks USA baasi territooriumile pääseda. Tõke ei olnud ehitatud betoonist ega okastraadist. Millest?",
   "a": "Kaktustest („kaktuskardin“)",
   "e": "Kuuba sõdurid istutasid USA mereväebaasi piirdeaia äärde tiheda viigikaktuste heki, et takistada kuubalastel Fidel Castro režiimi eest üle piiri baasi pääsemist ja seal USA-lt varjupaiga palumist."
  },
  {
   "q": "Kolmas Harry Potteri raamat pandi 1999. aastal Ühendkuningriigis müüki alles pärastlõunal, kell 15.45. Miks?",
   "a": "Et lapsed ei jääks raamatu pärast koolist ära",
   "e": "Kirjastus Bloomsbury palus raamatupoodidel alustada „Harry Potter ja Azkabani vang“ müüki 8. juulil 1999 alles pärast koolipäeva lõppu, et vältida õpilaste massilist puudumist."
  },
  {
   "q": "Järjestage järgmised objektid pikkuse järgi alates lühimast:",
   "a": "La Manche'i väina tunnel (Eurotunnel) (50,5 km) → Panama kanal (82 km) → Võhandu jõgi (162 km) → Suessi kanal (193 km)",
   "e": "Eesti pikim täielikult meie territooriumil voolav jõgi Võhandu on ligi kaks korda pikem kui Panama kanal ja üle kolme korra pikem kui Inglismaad ja Prantsusmaad ühendav merealune tunnel.",
   "ord": [
    {
     "t": "La Manche'i väina tunnel (Eurotunnel)",
     "y": "50,5 km"
    },
    {
     "t": "Panama kanal",
     "y": "82 km"
    },
    {
     "t": "Võhandu jõgi",
     "y": "162 km"
    },
    {
     "t": "Suessi kanal",
     "y": "193 km"
    }
   ]
  },
  {
   "q": "Järjestage järgmised objektid pikkuse või kõrguse järgi alates väikseimast:",
   "a": "Tallinki reisilaev Megastar (212 m) → Titanic (269 m) → Eiffeli torn (koos antenniga) (330 m) → Icon of the Seas (365 m)",
   "e": "Titanic oli üle 50 meetri pikem kui Tallinna–Helsingi liini suur kiirlaev, kuid tänapäeva suurim kruiisilaev on omakorda pikem kui Eiffeli torn on kõrge.",
   "ord": [
    {
     "t": "Tallinki reisilaev Megastar",
     "y": "212 m"
    },
    {
     "t": "Titanic",
     "y": "269 m"
    },
    {
     "t": "Eiffeli torn (koos antenniga)",
     "y": "330 m"
    },
    {
     "t": "Icon of the Seas",
     "y": "365 m"
    }
   ]
  }
 ]
};
