'use strict';
/* Esimene mälumäng: lisatakse raamatukokku ainult siis, kui see on tühi */
const SEED_QUIZ = {
 "id": "vaskna2026",
 "title": "Mälumäng Vaskna talus 2026",
 "sub": "Jõuluõhtu",
 "th": "joul",
 "ic": "kuusk",
 "time": 60,
 "jok": 1,
 "pub": 75,
 "snd": true,
 "host": "",
 "qs": [
  {
   "q": "1801. aastal Riias sündinud noormees elas vaid 21-aastaseks ja tema luuletused avaldati alles umbes 100 aastat hiljem. Tema sünnipäeval tähistame nüüd midagi. Mida?",
   "a": "Emakeelepäeva (K. J. Peterson, 14. märts)",
   "e": "Kristjan Jaak Peterson sündis 14. märtsil 1801 Riias. Tema sünnipäeva tähistatakse emakeelepäevana."
  },
  {
   "q": "Eesti vanim eestikeelne teater kannab nime, mis kuulus jumalale, keda tegelikult ei olnud: 19. sajandi kirjamehed lõid ta ise. Mis nimi?",
   "a": "Vanemuine"
  },
  {
   "q": "Sündmuse kuupäev valiti nii, et see märgiks täpselt 50 aastat ühe salajase lisaprotokolli allkirjastamisest. Mis sündmus?",
   "a": "Balti kett (23. august 1989)"
  },
  {
   "q": "Eestis on trükitud tilluke eestikeelne raamat, milles on kokku vaid 78 sõna. Need 78 sõna oskab aga peaaegu iga eestlane peast. Mis tekst on raamatus?",
   "a": "Eesti hümni sõnad"
  },
  {
   "q": "Eesti sportlased on olümpiamängudel osalenud väga järjepidevalt, isegi okupatsiooni ajal NSV Liidu koondises. Viimati juhtus nii, et ühtegi eestlast mängudel polnud, ühel taliolümpial 1970. aastatel. Millistel mängudel?",
   "a": "1976, Innsbruck"
  },
  {
   "q": "Vabadussõja ajal ei kutsutud Eesti relvajõude veel sõjaväeks ega kaitseväeks. Neil oli teine nimi, mis rõhutas, kelle oma see vägi oli. Mis nimi?",
   "a": "Rahvavägi"
  },
  {
   "q": "Eestil on olnud neli põhiseadust ja kõik neli on nimeliselt maininud üht väljaannet. Mis väljaannet?",
   "a": "Riigi Teataja"
  },
  {
   "q": "Räpina sirelite aretaja Adolf Vaigla nimetas ühe oma sireli tütarlapse järgi, kes sündis 1951. aastal ja kelle isa oli Eestisse jäänud ameeriklane. Tüdrukust sai hiljem üks Eesti armastatumaid lauljaid. Kes?",
   "a": "Silvi Vrait",
   "h": "1994. aastal oli ta esimene, kes esindas Eestit Eurovisioonil, lauluga „Nagu merelaine“."
  },
  {
   "q": "Eestis kasvab looduslikult ainult üks paplite perekonna liik ja seda tunneb iga eestlane, kuigi ei tea, et see on pappel. Mis puu?",
   "a": "Harilik haab"
  },
  {
   "q": "Sangastes sündinud Hermann Lerchenbaum oli USA koondises 1896. aasta esimestel tänapäeva olümpiamängudel. Ta ei võistelnud, aga sellegipoolest on tal Eesti spordiloos eriline koht. Mis koht?",
   "a": "Esimene eestlane olümpiamängudel"
  },
  {
   "q": "Kui AS Viisnurk lõpetas 2004. aastal Pärnus suusatootmise, müüdi seadmed ja liinid ühele Austria suusahiiule, kes kolis need oma Lääne-Ukrainas asuvasse tehasesse. See Ukraina vabrik sai 1940. aastatel alguse mööblitehasena, kuid toodab tänapäeval suurema osa selle Austria brändi suuskadest. Nimetage nii see Eesti suusabränd, mille tootmine Pärnus lõppes, kui ka Ukraina tehas (sobib nii ametlik nimi kui ka ajalooline nimi/kaubamärk), kuhu liinid viidi.",
   "a": "Visu ja Fischer-Mukachevo (Tisa / Tysa)",
   "n": "Mõlemad peavad olema õiged."
  },
  {
   "q": "Euroopa Liidu riikide autonumbritel on enamasti 1–2-täheline riigitunnus. Eestil on kolmetäheline, EST. Veel kolmel EL riigil on samuti kolmetäheline. Millised riigid?",
   "a": "Soome (FIN), Iirimaa (IRL), Sloveenia (SLO)"
  },
  {
   "q": "1625. aastal sai Saksamaa hansalinna Stralsundi Maarja kirikust (151 m) maailma kõrgeim ehitis. Ta sai selle tiitli aga alles pärast seda, kui eelmise rekordiomaniku torni lõi pikne ja see maha põles. Millist kirikut peeti aastatel 1549–1625 maailma kõrgeimaks ehitiseks?",
   "a": "Tallinna Oleviste kirik",
   "e": "Oleviste kiriku torni on läbi aegade pikne korduvalt tabanud. Pärast 1625. aasta põlengut ehitati torn uuesti, aga varasemast madalam."
  },
  {
   "q": "2006. aasta Saksamaa jalgpalli MM-i maskotil, püksata lõvi Goleol, oli kaaslane – rääkiv jalgpall. Palli nimi valiti saksa kõnekeele järgi, kus see sõna tähendab slängis jalgpalli, tavakeeles aga hoopis tabletti. Eestis on see tuntud 5-täheline naisenimi ning samanimeline naistegelane on olemas ka telesarjas „Õnne 13“. Mis nimi?",
   "a": "Pille"
  },
  {
   "q": "Ühe Eesti krooni rahatähe tagaküljel oli kujutatud loodusobjekt, mille sisse valati 1970. aastatel umbes 8 tonni raudbetooni ja mille nimi pärineb tulejumal Lauritsalt. Rahatähe esiküljel oli aga Peterburi Jaani koguduse kauaaegne pastor. Nimetage kõik kolm: rahatähe väärtus, esiküljel olnud isik ja tagaküljel kujutatud loodusobjekt.",
   "a": "10 krooni, Jakob Hurt, Tamme-Lauri tamm",
   "n": "Punkti saamiseks peavad olema õiged kõik kolm.",
   "e": "Tamme-Lauri tamm kasvab Võrumaal Urvaste lähedal ja on Eesti jämedaim puu. 1970. aastatel täideti selle õõnsus betooniga."
  },
  {
   "q": "1870. aastal avati Eesti esimene raudtee. See algas ühest väikesest sadamalinnast, läbis Tallinna ja jõudis Narva kaudu Peterburi lähedale. Mis linnast see algas?",
   "a": "Paldiski"
  },
  {
   "q": "See ralli algas 1953. aastal kuninganna Elizabeth II kroonimise auks ja toimub väljaspool Euroopat, kus teedel võivad ees olla ka metsloomad. Eesti sõitjad on seal korduvalt poodiumil olnud. Mis ralli?",
   "a": "Safari ralli (Keenia)"
  },
  {
   "q": "Tiit Vähi ostis 1998. aastal Umblu saare Kaberneeme lähedal. Hiljuti müüdi 29 000 euro eest ühehektarine Väheloo saar Pärispea lähedal. Ostja on varem laulnud oma saarest, mille keskel on baar. Kes ostis Väheloo saare?",
   "a": "Nublu"
  },
  {
   "q": "1913. aastal elasid ühes Euroopa linnas mõne kilomeetri raadiuses korraga Hitler, Stalin, Trotski, Tito ja Freud. Mis linnas?",
   "a": "Viin"
  },
  {
   "q": "1978. aasta Eurovisiooni ajal katkestas Jordaania televisioon ülekande ja näitas selle asemel lillepilte. Hiljem teatati Jordaania vaatajatele, et võitis Belgia, kuigi tegelikult oli Belgia teine. Miks ülekanne katkestati?",
   "a": "Iisrael hakkas võitma"
  },
  {
   "q": "Need on maailma kõige põhja- ja kõige lõunapoolsem miljonilinn. Mõlemad on nimetatud ajaloolise isiku järgi, mõlemas on peetud olümpiavõistlusi ja kumbki ei ole oma riigi pealinn. Mis linnad?",
   "a": "Peterburi ja Melbourne"
  },
  {
   "q": "Selle sõidu sooritamiseks pead ühel ja samal mäel sõitma nii palju kordi üles ja alla, et kogutõus oleks 8848 meetrit. Mis on selle sõidu nimi?",
   "a": "Everesting"
  },
  {
   "q": "1959. aastal külastas Nikita Hruštšov USA-d. Ühte kohta, kuhu ta väga minna tahtis, ameeriklased teda julgeolekukaalutlustel ei lubanud. Kuhu?",
   "a": "Disneyland"
  },
  {
   "q": "1961. aastal rajasid Kuuba võimud Guantánamo baasi ümber umbes 10 km pikkuse tõkke, et inimesed ei saaks USA baasi põgeneda. Tõke ei olnud ehitatud betoonist ega okastraadist. Millest?",
   "a": "Kaktustest („kaktuskardin“)"
  },
  {
   "q": "Kolmas Harry Potteri raamat pandi 1999. aastal Ühendkuningriigis müüki alles pärastlõunal, kell 15.45. Miks?",
   "a": "Et lapsed ei jääks raamatu pärast koolist ära"
  },
  {
   "q": "Mary Anderson leiutas 1900. aastate alguses seadme, mille Cadillac lisas 1922. aastal standardvarustusse. Mis seade?",
   "a": "Klaasipuhastid",
   "e": "Mary Anderson sai oma käsitsi käitatava klaasipuhasti patendi 1903. aastal."
  },
  {
   "q": "Angola lipul on kujutatud kolm asja: täht, matšeete ja veel üks pool asja, mis erinevalt sirbist üksi kasulik ei ole. Mis?",
   "a": "Pool hammasratast"
  }
 ]
};
