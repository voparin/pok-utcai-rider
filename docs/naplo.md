# Munkanapló

## Terv (2026-12-23 éjszaka)
1. Iskola (falfestmény), Lőpormalom utca és a mögötte lévő szervizút, három játszótér.
2. Fák és sövények az egész telepen, mért helyekkel.
3. A többi utca házról házra: garázsok, bejáratok, erkélyek, parkolás.

Szabályok: minden évjárat számít (2015-2026), ellentmondásnál a frissebb nyer. Minden kész rész külön commit.
Feltöltés csak hibátlan tesztek után. Fizetős vagy regisztrációhoz kötött forrás nincs. Bizonytalan dolgok ide kerülnek.

## Források
- Mapillary: 134 830 fotó, 1483 sorozat a telepen és szegélyén (`tools/fetch-pool.mjs`).
- Mapillary 3D pontfelhők sorozatonként (`tools/fetch-sfm.mjs`), képenkénti felismerések.
- BP Fatár (budapesti fakataszter): letölthető adatot egyelőre nem találtam.

## Döntések és bizonytalanságok
- A 360°-os fotók rávetíthetők a falakra (`tools/facades.py`): szemből látható, torzításmentes homlokzatképek. Az ablakok, erkélyek, garázsok sorrendjét ezekről olvasom le.
- A Mapillary kamerahelyei sorozatonként akár 8-9 m-rel elcsúsznak, ezért minden pontfelhőt az OSM-házak alaprajzához igazítok (`tools/align.py`).
- A cseréptetős lakóházak valójában négyszintesek (garázs + 3 lakószint); az OSM csak a lakószinteket számolja. Javítva.
- Lőpormalom utca: az 50, 84, 47 számú (map.json szerinti) ház homlokzata fotóról leolvasva; a 48-as a 47-es mintáját kapta, mert a fotóin fák takarják. A déli oldal egyforma házait három ház fotójából raktam össze.
- Falfestmény: négy fotóból kiegyenesítve; az árnyalat közelítő.
- Játszóterek: a játékok típusa, színe és nagyjából a helye fotóról való (2-4 m pontosság); a hátsó, takart részeken a sorrend becslés.
- Iskola: előtér, virágágy, támfal, sorompó, lépcsőház fotóról; az aula kétszintes, a játékban még háromszintes.
- Tesztelésnél mindig friss fejlesztői szerver kell, különben a falellenőrzés üres térképet lát.

## Kész részek
1. Iskola, Lőpormalom utca, három játszótér.
2. Fák, bokrok, parkoló autók az egész telepen; a hét tízemeletes homlokzata.

## Fák és autók: honnan vannak
- 3792 jól illesztett 360°-os kép (minden évből) növény- és autókörvonalai, 610 pontfelhő, és a Meta/WRI 1 m-es lombkorona-térképe (CC BY 4.0).
- Az utcák mentén a fák, bokrok, autósorok helye mért (1-3 m). Az udvarok belsejében a lombkorona-térkép csúcsai adják: ott a folt valódi, az egyes törzsek helye közelítés.
- A fafaj mindenhol becslés magasság és koronaszélesség alapján. A lombkorona-térkép néhány éves felvételen alapul, azóta kivágott fák szerepelhetnek, ha az utcáról nem látszik a helyük.
- Az autók színe és típusa véletlen, csak a helyük és az állásuk valódi. Fotóval nem fedett utcában a régi szabály rakja le őket.
- Tornyok: két panelmodul és tükörképeik; a fával takart oldalakat (74, 76, 80 egy része, 110 és 143 hosszú oldala) ebből egészítettem ki.

3. Szinte minden panelház és tetős ház homlokzata: ablakok, franciaablakok, erkélyek, lépcsőházak, garázsok, emelt bejáratok a kukatárolóval.

## Homlokzatok: honnan vannak
- Fotóról olvasva a típusfalak; az azonos alaprajzú házak azonos oldalai ugyanazt kapták (ahol több fotó is volt, egyezett).
- A 139-142. és 158. ház a térkép szerint ötszintes, a fotón garázs + három emelet: négy szint lett.
- A zárt udvarok belső falairól nincs fotó, ott a régi, szabály szerinti kiosztás maradt.
4. A Lőpormalom utca mögötti szervizút: valódi szélesség, gyephézagos beállók, betonfalas fehér kerítés, hátsó garázsok; avaros föld a fák alatt az egész telepen.
- A szervizút fáit és cserjéit kézzel, fotó alapján ültettem (ott nincs jól illesztett kép), a helyük 3-5 m pontosságú. A házak hátsó oldalának kiosztása két fotóból általánosítva.
5. Aszfaltos kihajtó a garázsok előtt, alacsonyabb szegélykő, melegebb aszfaltszín, szárazabb gyep, avar a fák alatt, aljnövényzet (401 bokor) ott, ahol a fotókon térdtől koronáig zöld látszik.
- A kihajtók alakja számított (garázsajtótól a legközelebbi útig, legfeljebb 11 m), nem fotóról mért. Az aljnövényzet egyes bokrainak helye véletlen a sűrű sávon belül.
6. Burkolt kihajtó minden garázssorhoz, amely előtt út (15 m-en belül) vagy járda (11 m-en belül) van; a nyeregtetős házaknál gyephézagos beton. Két fotó (Lőpormalom utca kelet, 47-es és 51-es épület) alapján általánosítva a többi házra.
7. Egyedi színű garázsajtók a paneles házakon, a 113-as ház olajzöld garázsai piros erkélyrácsokkal; keskeny, fűzfás-sövényes összekötő út a szervizúthoz.
- Hogy pontosan melyik garázsajtó milyen színű, az véletlen (a színek és az arány fotóról valók, a sorrend nem). A garázsok előtti füves betoncsíkok még hiányoznak, helyettük aszfalt van.
8. Csak az látszik, amit fotó igazol: az egész terület mind a 18 448 használható 360°-os képe (2018-2026) feldolgozva.
- Képek helye: a képcsoportokat a házak sarkaihoz, tetővonalához és az utakhoz igazítottam (`tools/place.py`), így egy tárgy talppontja 1-2 m-re pontos.
- Autó csak ott áll, ahol a képeken is szokott; a szabály szerinti feltöltés megszűnt. A helyük és az állásuk mért, a típusuk és a színük véletlen.
- Pad (81), kuka (308), szekrény (35), tűzcsap (49), postaláda (2), pingpongasztal (2): egyenként, képről ellenőrizve (`tools/checked.json`). A kitalált porolók, asztalok és véletlen bokrok kikerültek.
- Lámpa (832), villanyoszlop (34), poller (128): legalább 3, 6, illetve 8 kép egyezése alapján, gépi felismeréssel. Szúrópróbán a lámpák kb. 85, a pollerek kb. 80 százaléka volt biztosan jó.
- Bokrok: a talajt érő zöld foltok, plusz a parkoló autók mögött takarásban lévő sövények, ahol térdtől fejmagasságig minden kép zöldet mutat. A bokor fajtája egységes, nem fotóról való.
- Fák: 1301 fáról néztem meg fotót. 273 kapott fajtát (fűz, nyír, lucfenyő, erdeifenyő, tuja, nyár, vérszilva, csörgőfa), 96 törlődött, mert a helyén nem látszott fa. A többi általános lombos fa, a fajtájuk nincs meghatározva. További 2795 fa a lombkorona-térképről való, ezekről nincs fotó.
- Sulyok utcai tér: kőpollerek (keleten egy, nyugaton kettő, északon és délen három), belül csak gyalogút, autóval nem lehet behajtani. Iskola: a két szárny közti alacsony bejárati rész fotó alapján.
- A lakóházak magassága mért (négyszintes kb. 13,3 m, toronyház kb. 33 m).
- Hiányzik: a házak közti kis zöld kukatároló házikók, a 80 803 síkfotó feldolgozása.
9. Új járművek és testrészek mind a hat módban (`src/rides.js`, `src/body.js`); a kézmodell forrása a `docs/licenses` mappában.

10. **Valóságellenőrzés (2026-12-23).** `tests/physical.mjs` az egész telepen megszámolja a lehetetlen dolgokat (bokor a járdán, autó a füvön, bármi a falban). Első futás: 3268 hiba, most 0. `tests/photo.mjs` és `tools/compare.py` 1956 fotó helyéről hasonlítja össze a játékot a fotóval. `tools/release-check.sh` nélkül nincs kiadás.
11. **Talaj a fotókról.** `tools/surface.py` 8840 fotóból leolvassa, hol út, járda vagy fű a talaj; `tools/ground.py` ez alapján 84 járdát a helyére tolt, és 291 parkolófoltot adott hozzá. 144 autó kimaradt, mert alatta fű vagy nem látható talaj van, 53 pedig falba ért volna.
12. **Fakoronák.** A lombos fák koronája 1,5-szer szélesebb lett, mert a fotókkal így egyezik jobban (kilenc beállítást próbáltam ki).
13. **Két fitneszpálya** (`src/fitness.js`) felülnézeti képről (`tools/topview.py`) és fotókról. Az eszközök helye kb. 1 m pontos, a formájuk egyszerűsített.
14. **Hagyományos fotók, próba (Lőpormalom utca, 412 kép).** Az 1 méteres pontossági határ nem teljesült, ezért ezekből a képekből nem került tárgy a játékba. Mérések ismert helyű képeken: nyers hely hibája jellemzően 7,3 m; képpárosítás 60 képből 6-ot helyezett el, 2,9 m hibával; egész séták házakhoz illesztése 2,2 m, 1 méteren belül 21%. Fő ok: a képek zöme 2024. szeptemberi, a 360°-osak 2025–26-osak, közös térbeli modelljük nincs. Eszközök: `tools/fetch-flat.py`, `tools/place_flat.py`, `tools/match_flat.py`. Használat: csak hiánykeresésre.
15. **Távvezeték és buszvárók** (`src/pylons.js`). Hét oszlop helye az OpenStreetMapről; alak és 23 m magasság a 10-es oszlop két 360°-os képéről, a többi oszlop ugyanilyen (magasságuk nincs külön mérve). Két üvegfalú buszváró a tömör betontömbök helyett. A megállókhoz szabályból odarakott várók és a kitalált plakát megszűntek. Mind a tíz megállót megnéztem: váró a -418, 256; -448, 156; 456, 160; 213, -242; -519, -125 és -102, -286 helyen áll. Az utolsó nincs a térképen, három 360°-os képről olvastam le, kb. 1 m pontos. A HÉV-peron várói (-498, 123 és társai) hiányoznak. Két megállóról (190, 381 és -345, 590) nincs kép, ott csak a tábla áll.
16. **Hiánylista az egész telepről.** 58 269 hagyományos fotó adatából 1179 képet válogattam ki (helyenként a legjobbat) 59 lapra, és mindet megnéztem. A `docs/hianyzik.md` ebből készült. Ezek helye 2-7 m-re pontos, ezért csak hiányt jeleznek, tárgy nem készült belőlük.
17. **Az esztergomi vasút** (`src/bank.js`, `src/railway.js`): töltés, 333 m betontömb támfal a Pók utcában, híd a Szentendrei út fölött boltíves átjáróval, rácsos híd, két gyalogos-alagút, peron, 33 fokos lépcső. Vonalak: OpenStreetMap. Magasságok: a fal 24, merőlegesen néző 360°-os képről (2,5-4,3 m, kb. ±0,3 m), a híd alja 5,0 m az út fölött, a töltés teteje kb. ±0,5 m.
- Becsült, nem mért: a rácsos híd mezőinek száma (8), a megállótetők és a lift magassága, a töltés déli rézsűjének szélessége, a keleti töltés (-9-től 276-ig) teljes keresztmetszete.
- Az állomás felső szintű járdáit a játék eddig a földre rajzolta, a perontetőt pedig háznak; ez megszűnt.
18. **Új szabályok a fizikai tesztben**, az első futás hibaszámával: út, járda, ház vagy oszlop a töltésben (6 + 114 + 28 + 19), növény a sínen (72 fa, 69 bokor), oszlop vagy kuka az úttesten (12, ebből 9 valódi kőgomba, ezek külön fajtát kaptak). Most mind 0.
- A második távvezetékoszlop 2,4 m-rel északabbra került (két 360°-os kép alapján). Négy tűzcsap a térképről, mind látszik fotón is.
19. **Lépcsőfeljárók és garázs előtti burkolat** (`src/porches.js`, `src/layouts.js`, `src/ground.js`). Az egyforma sablon helyett 76 feljáró házankénti színnel, bódéval, korláttal, tetővel; 1,75 m magas, tízfokos lépcső. A nyeregtetős házak utcai kapui oromzatot kaptak.
- Forrás: 360°-os képek szemből (`tools/fronts.py`). A kapuk száma falanként az OpenStreetMap házszámaival ellenőrizve: a 66 m-es falakon négy kapu van, a játékban öt volt.
- Pontosság: a kapu helye a falon kb. 1-2 m. Ikerházaknál a mért értékek átlaga, mert egyes képsorozatok 3-7 m-rel elcsúsztak a fal mentén. Magasság, lépcsőszám: képről számolva, nem mérve.
- A 112-es ház (280, 57 körüli) második kapujának bódéoldala az azonos alaprajzú 113-as és 118-as ház alapján készült, mert bokor takarja. A garázsok nyomsávjainak kiosztása (1,3 m) képről becsült.
- Négy út tengelye 1-5 m-rel a kamerák nyomvonalához igazítva (-135, -253; -187, -250; 217, -4; -286, -114), kettő 6 m helyett 4,6, illetve 5,4 m széles, mert a lépcsők az úttestbe lógtak.
- Szabály szerint odarakott kapuk megszűntek. Garázs- és korlátszín javítva: 68, 69, 70, 112, 114, 115, 136, 145, 146, 148, 149.
- Új szabályok, első futás hibaszámával: lépcső az úton (6), lépcső falban (0), két lépcső egymásban (0), bokor (8), fa (2), autó (2), kuka (19), oszlop (1) a lépcsőn. Most mind 0. Fényképezett fa, ami lépcsőre esett, a lépcső elé került.
- Változatlanul véletlen: a klímák, a garázsajtók színének sorrendje.
20. **Domborzat, fák, bejáratok** (`src/terrain.js`, `src/things.json` hills, `src/trees.json`, `tools/crowns.py`, `tools/crowns.c`, `tools/hills.py`, `tools/skyline.py`).
- **Két domb.** Az iskola és a Római tér között 3,4 m magas (közép -133, -97), a Római tér és a vasút között 2,9 m magas, lapos tetejű (közép -382, 125). Forrás: ahol a gyep a horizont fölé ér a 360°-os képeken; a park dombját három, az iskoláét három próbából kettő adta ki ugyanoda. Az alakjuk végül szemmel is igazítva a fotókhoz. Pontosság: magasság kb. 0,5-1 m, hely kb. 5 m. Nyílt, részletes magyar domborzatmodell nincs (a DDM5 fizetős).
- **1008 kimért fa hiányzott**, mert a mért helye 1-2 m-rel útra, járdára vagy fal mellé esett, és a játék eldobta. Most a legközelebbi szabad helyre kerül, ha az 2 m-en belül van.
- **Minden kimért fa koronája a fotókhoz illesztve** (sugár, tető, alj). 3640 kép, a mérő 1956 kép egyike sincs köztük. Próba kihagyott területen: 61,5 -> 69,0 %.
- **Új fa csak kettős bizonyítékkal**: legalább 6 fotó mellette és a műholdas lombtérkép is fát mutat. Az első változat csak a fotókra épült, szebb számot adott (72 %), de az új fák 36 %-ánál volt csak lomb a térképen (véletlen szabad ponton 52 %), ezért nem került be. Az új fák fajtája nem ismert (sima lombos), a törzs helye pár méterre pontos.
- Bokrok magasságának illesztése: a nem látott területen nem javított, ezért nem került be.
- **Mennyi a mérce teteje?** Két valódi fotó ugyanarról a helyről: 0,6 m-en belül zöld 88, ház 74, ég 75 %; 1,2-2,5 m-en belül 81, 64, 62 %.
- A fotó-horizont hibája jelentősen szór: 31 kép adja a látszólagos emelkedők felét, mert rossz a dőlésadatuk. További dombot ezért nem rajzoltunk.
- **Bejáratok:** mind a 154 fotózható hely összevetve a játékkal. Javítva: fehér üvegezett ajtók, vízszintes lamellás garázskapuk a nyeregtetős házakon, garázs nélküli fal a 135-ös háznál. Ahol a növény takar a fotón, ott nem ellenőrizhető.
- Új szabályok: lomb ott, ahol a fotós szabadon állt (első futás 249), hiányzó domb. Most mind 0.
21. **Kerítések** (`tools/fences.py`, `src/fences.js`, `src/fences.json`). 66 kerítésvonal az OpenStreetMapről (ortofotó alapján rajzolták). 44 helyen 360°-os fotóról olvastam le a fajtát (léc, pálca, deszka, kőláb, zöld háló, fehér rács); 21 fajta. A magasság szemre, kb. 0,2 m pontos.
- **Ahol nincs fotó az adott oldalról, sima drótháló áll** (kb. 4500 m, főleg a kertek közti határok, a telep szélén és azon kívül). A vonal valódi, a fajta nem ismert.
- 9 helyen a fotón van utcafronti kerítés, de a térképen nincs hozzá vonal: ezek kimaradtak, a hiánylistán vannak.
- Új szabályok: kerítés az úton (első futás 34), autó a kerítésben (7). A parkolók túl mélyek voltak: most a kerítés előtt 0,3 m-rel véget érnek. Ahol merőleges autó nem fér a kerítés és az út közé, ott a fotók szerint párhuzamosan állnak; emiatt 9 autóval kevesebb van. Most mind 0.
- Ahol út, járda, ház vagy kocsibehajtó keresztezi a vonalat, ott nyitva marad; kapuszárny nincs.

## 22. Lőpormalom utca újramérve, táblák, domb, futópálya, évszakok, állatok (2026-12-23)

- **Lőpormalom utca.** A térkép középvonala 2-3 m-rel elcsúszott, ezért álltak rossz helyen az autók. A kiegyenesített talajképről mért adat: `tools/streets.py` → `src/streets.json`. Északon 56 merőleges hely, délen 30 autó a szegély mellett. 86 mért autóból 4 nem fért el.
- **Új szabály: parkoló autó az út közepén.** Első futás az egész telepen: 43. Az autók a saját szegélyükhöz kerültek; akinek így nem jutott burkolat, az kimaradt. Az autók száma 1508 → 1480, vagyis 28 mért autó elveszett. Ezeket az utcánkénti mérés adja majd vissza.
- **Boltfeliratok.** 41 tábla a fotókról leolvasott szöveggel, színnel, betűtípus-jelleggel. A méret és a betűtípus közelítés. Szabályból kirakott türkiz előtető nincs többé, csak ahol fotó mutatja (Blackhair, Reál, Római szépségszalon). Új szabályok: tábla táblán, takart tábla, egymásra írt felirat, bokor a tábla előtt; most mind 0. A „takart tábla” szabály első változata hibás volt: a domborzat nélküli nyers talajsíkba ütközött, ezért csak a saját magasságú tárgyakat nézi.
- **Az iskola melletti domb.** Az előző harang alak ráfolyt az utcákra és a parkolóra. Most mért talpvonala van (`mounds`): a parkolóhelyek mögötti él. Magasság 3,3 m, hat fotón a gyep gerincének szögéből. A horizontra illesztés (`tools/mound.py`) itt nem döntött: a külön tartott képeken a sík 1,59-1,84°, a régi alak 1,53-1,91°, az új 1,61-1,87° hibát ad. A gerinc helyét rávetített pontokkal, szemmel ellenőriztük 18 képen. Új szabályok: út a dombon, lejtős parkoló; most 0.
- **Futópálya.** 26 pontból álló vonal, 18 fotóra visszavetítve, 2,3 m széles, homokszínű, két sötét szakasszal. A dombra vezető lépcső két korláttal is megvan; a fokok száma a magasságkülönbségből számolt.
- **Nem fotóból, hanem kérésre:** kutya, macska, gekkó, a kosárban sör és chips, évszakok, reggel. A tavaszi, őszi, téli lombszín fajtánként becsült.

## 23. Minden utca a Lőpormalom utca módszerével (2026-12-23)

- **Mérő** (`tools/streetfit.py`): félméterenként megkeresi az úttest két szélét a fotókból gyűjtött burkolatszavazat és az autók körvonala alapján. A kézzel mért Lőpormalom utcán ellenőrizve: autósornál 0,1-0,2 m, szabad szegélynél 0,8 m az eltérés. A térkép 146 utcaszakaszból 110-nél fél méternél, 77-nél egy méternél többet tévedett.
- **79 utca kapott mért vonalat és szélességet**, átlagos eltolás 1,4 m. Csak ott, ahol a mért vonal jobban egyezik a fotókkal, mint a térkép; ahol nincs fotó, a térkép maradt. Kézzel javított utcához nem nyúlt.
- **Miért hiányoztak az autók?** A fotókról mért autókból 460-at dobott el a játék, és ezt semmi nem számolta. 372-t olyan járda tiltott le, amelyet a térkép a parkolósoron vezet át (`tools/pathfit.py`: 53 járda arrébb tolva, 1732 m-ből 252 m maradt autó alatt). A gyephézagos parkolót a játék járdának vette. A kimért autókból további 204-et a talajmérés hagyott ki („füvön áll”, „nem látszik a talaj”, „falban van”); most 66. A legalább két autóból álló csoportok kerültek vissza: a 24 legnagyobbat néztem meg fotón, 22-nél valóban ott parkolnak, egyhez nem volt kép, egy téves mérés volt (ez a kettő kint maradt). A többi, kisebb csoport ugyanezzel a szabállyal, **egyenkénti ellenőrzés nélkül** került vissza. Néhány helyen (451, -90; -54, -164) az autók taposott földön állnak, a játék ott aszfaltot rajzol, ezért az „auto a fuvon” szabály ezeket nem jelzi.
- **Autók: 1480 → 1858.** 78 mért autó még kimarad; a teszt felső korlátja 79, és csak csökkenhet.
- **Pontszám:** növényzet 70,7 → 71,4; ház 52,6; ég 49,0 → 48,8 (kicsit rosszabb, a mérce marad 49,0); talaj 71,6 → 75,7. A talaj mérőszáma részben ugyanazokból a képekből jön, mint az illesztés, ezért nem teljesen független.
- **Mért fák a parkolók között** is állhatnak, ha nincs ott autó.
- **Páros kép:** 137 ponton, 60 méterenként, mindkét irányban, kis képeken végignézve. Nagyjából minden tizedik nézethez nem volt használható fotó, és hat pont közelében egyáltalán nincs (Vízimolnár, Péter, Torma Károly, Ányos, Drótos, Tóga utca egy-egy pontja). Az utcák vonala és az autósorok iránya a legtöbb helyen egyezik. Az eltérések a `docs/hianyzik.md` „Páros képek” részében vannak; **ezek még nincsenek kijavítva**.
- Az út közelében készült 9909 fotó helyének 86 %-a a játékban is burkolatra esik. A maradékban gyalogos képek és helymeghatározási hibák is vannak, ezért ez nem szabály, csak tájékoztató szám.
- Elakadás: 393 útról vagy járdáról indított próbából (roller, bicikli, autó) 0. A `modes` teszt véletlen pontokról, bokorból is indít: ott a roller 60-ból 3-szor nem jutott 3 méternél messzebb.

## 24. Lőpormalom utca: szintek, bejáratok, házikók, parkolózsebek (2026-12-23)

- **Szintek.** Az utca maga közel vízszintes, a déli házak mögötti alsó út és a garázsok viszont 1,85 m-rel mélyebben vannak. Bizonyíték: kilenc lépcsőfok a 22,195 pontnál, a legfelső nagyjából szemmagasságban; a házak északról magasföldszintről, délről garázsszintről nyílnak. A Tóga utca itt lejt le, nyugat felé az alsó út visszaemelkedik (egyetlen fotósorozat mérte). `src/terrain.js` (`LOW`). Pontosság kb. 0,3 m; a lejtők alakja a Tóga utcán és a kerteknél becsült.
- **Rossz mérések, amelyeket elvetettem.** A fotósorozatok kerete 1-6°-ot dől. Az első három magasságmérés ezt nem vette figyelembe, és az utcára téves, 2-2,5 m-es lejtést adott ki. `tools/plumb.py` a házak függőleges éleiből számolja ki a dőlést. A szintkülönbséget végül a függőlegesre állított képek döntötték el, nem a pontfelhők: azok az utca két felére egymásnak ellentmondó értéket adtak.
- **Déli házak** (1, 3, 5, 7, 9, 11): négy lakószint a garázs fölött (eddig eggyel kevesebb volt), üvegezett kapu kis nyeregtető alatt az utca szintjén, zöld vagy szürke lábazat kerek szellőzőkkel, lépcsőházi üvegsáv, virágládák. `src/southrow.js`.
- **Bejáratok.** Új teszt, `tests/doors.mjs`: 264 ajtóból 131-hez nem vezetett burkolt út (8 teljesen el volt zárva). Most 124, ebből 7 elzárva. A Lőpormalom utca déli során mind a hét rendben; a többi 124 a telep más utcáin van, köztük a Vízimolnár köz 2. és 4. A szám csak csökkenhet, a kiadási kapu ellenőrzi.
- **Kukatároló házikó: 7**, mindegyik két fotóhelyről. A 15-ös, 11-es, 9-es, 7-es, 5-ös, 3-as és 1-es ház nyugati végénél. Hely kb. 1 m, a 9-esé kb. 2 m pontos.
- **Északi oldal:** 18 süllyesztett zseb és 13 kihajtó, a talajkép szegélyei és az autók évek közti gyakorisága alapján. Autó csak zsebben áll: 56 merőleges autóból 44 lett. Új szabály: „auto a kihajton”, most 0.
- **Egyéb:** két cseréptetős üzleti előtető (Vízimolnár köz 2. és 4.), öt nyírt sövény, két lámpa (a 199,190-es csak egy irányból, ±1,5 m), két tűzcsap, két betonláda, ferde deszkás erkélyek a 47-es tömbön, vörösbarna-fekete garázskapuk, szürkésbézs fal minden nyeregtetős háznál.
- **Pontszám** az előző kiadáshoz képest: növényzet 71,3 → 71,2; ház 52,5 → 52,6; ég 48,9 → 48,8; talaj 75,7 → 75,8. Vagyis a mérce szinte nem érzi a változást: az egész telepet átlagolja, egy utca keveset számít benne. Autó 1858 → 1847, fa 4046 → 4045, bokor 9958 → 9868.
- **Nem ellenőrzött:** a 13-as/15-ös ház és a Vízimolnár köz 2., 4. alsó szintje, az alsó úttól délre eső kertek, valamint a fal új színe a telep többi nyeregtetős házán (csak a Lőpormalom utcaiakkal vetettem össze).

## 25. Lőpormalom utca, második kör: ami az elsőből kimaradt (2026-12-23)

- **Módszer.** Méterháló (s az utca mentén, v keresztben) a függőlegesre állított fotókra vetítve; a foltok, víznyelők, térkő és fák helye erről olvasható le, 12 képről, 20-25 méterenként. A játékban ugyanez a rács az `onL(s, v)` (`src/geo.js`). A tárgyak az utca saját moduljában vannak: `src/lopormalom.js`.
- **Úttest:** kiemelt déli szegélykő végig, 14 szögletes javítófolt, tömített hézagok, 3,9 m széles térkősáv (s 75-79), 4 víznyelő, 3 felfestett parkolóvonal. A kerek sötét foltokat az egész telepről kivettem, mert kitalált minta volt; a repedésrajz gyengébb.
- **Családi ház (13-14.):** saját modell a két novemberi képről: csonkakontyos tető, erkély, téglalábazat, üveg előtető a pincelejáró fölött, kémény, vaskerítés kapuval. A magasságok kb. 0,5 m-re jók; a hátoldal nem látszik fotón, ezért dísztelen.
- **Vízimolnár köz 2. és 4.:** cserepes féltető az északi kapu fölött, járda az útig. Bejárat burkolt út nélkül: 117 → 115.
- **Növények:** 8 meglévő fa kapott fotó szerinti fajt, méretet vagy színt (2 platán, 3 nyír, ezüstfenyő, sárga és fehér virágú lombos), 8 új került be (platán, csörgőfa, 2 tuja, vérszilva, tarka levelű juhar, bokorfa, boróka), jukkák, egy kő, vadszőlő a keleti tömb északi végén. A két platán és a szomszédos nyír magassága eddig 4-10 m-rel hibás volt.
- **Lámpa** s 99,5-nél: egyetlen képről mérve, kb. 1,5 m pontos.
- **Autók (egész telep):** lencsés fényszóró, hűtőrács, alsó légbeömlő, hátsó lámpa, csomagtérajtó, él az oldalon, két új forma (kisautó, családi egyterű). A formák arányát a fotókról becsültem, nem számoltam meg.
- **Elavult listatételek:** a fehér korlát az alsó útnál és a P tábla már korábban megépült. Tanulság: a hiánylistát a játékban is ellenőrizni kell, mielőtt a felhasználónak felsorolom.
- **Pontszám:** növényzet 71,2 → 71,2; ház 52,6 → 52,5; ég 48,8 → 48,9; talaj 75,8 → 75,8. Fa 4045 → 4052, bokor 9868 → 9849.

## 26. Alap az utcánkénti munkához (2026-12-23)

Minden utca saját fájlt kap (`src/streets/`), a közös rajzoló a `src/streetkit.js`, a rács bármely utcára a `src/grid.js` és a `tools/gridview.py`. Az agentek munkarendje: `docs/utca-agent.md`; külön munkamásolatban, külön porton dolgoznak, a pontszámot és a kiadást csak a főmappa futtatja. Az átalakítás után a játék számai nem változtak (autó 1847, fa 4052, bokor 9850, bejárat 115 + 7).

## 27. Első hullám: Malomkerék utca, Városfal köz, Vízimolnár köz, Tóga utca (2026-12-24)

Négy agent, utcánként egy fájl és egy jelentés (`docs/utcak/`). A fő mappában összevetve a fotókkal.

Közös hibák, amelyek közben kiderültek, és az egész telepre javítva vannak:
- A `streetstrip.py` nem vette figyelembe a kamera dőlését (2-3 m csúszás). Javítva; a Lőpormalom déli szegélye s 28-135 között 0,7-1,4 m-rel délebbre került.
- A jól bemért fotók nagy része nem volt letöltve: 3837 kép pótolva 21 utcához (`tools/fetch-street.py`).
- Sikertelen letöltés törölte a fotó adatait. Javítva; képhez hiányzó adat: 0.
- A bejáratteszt 40 000 cellánál megállt, és 6 elérhető ajtót elzártnak írt. Most a teljes 60 m-t bejárja: 1 elzárt, 121 burkolt út nélkül. A korlát (122) nem változott.
- Autó és növény formája közös véletlensorból jött, egy utca átrendezte a többit. Most a saját helyéből számolódik.
- Kétoldalas talajlapok fordítva feküdtek, és sötétek voltak (folyóka, térkő, útfolt).
- Panelfal színe 268 fotózott fal mediánjából; gyephézagos kő mintája felülnézeti fotóból (37 cm-es lap, három 23 x 6 cm-es rés, egy keresztrés).

## 28. Második hullám: Váci Mihály tér, Őrlő köz, Sulyok utca, Őrlő utca (2026-12-24)

- Beolvasztás után: autó 1869, fa 4151, bokor 9849; bejárat 288 (1 elzárt, 119 burkolt út nélkül); fizikai hiba 0.
- **Elvi hiba:** a borostyánfalakat véletlen osztotta a házakra (`src/buildings.js`). Törölve az egész telepről; ezután csak fotóval igazolt fal kerülhet az `IVY` listába.
- A Váci Mihály tér földszintjén 24 kitalált garázskapu állt; a Sulyok utcai parkon úttest ment át. Mindkettő javítva.
- Új mezők az utcafájlokban: `names`, `pavers`, `nobays`, `nobenches`, `earth`, 0 széles út = rés.
- **Mérési hiba javítva:** a kiadási kapu megállt (épület 52,6 → 52,3). Az utcafájlok garázskapuit a mérés „egyéb” tárgynak vette, a fotó épületnek. `src/streetkit.js`: a falra tett elemek épületnek, a lapos burkolatok talajnak számítanak. Javítva 52,9; az alap is erre emelve (a többi változatlan).
- Romlott az előző kiadáshoz képest: növényzet 71,3 → 71,2 (Sulyok utca −0,13), talaj 75,6 → 75,5, Váci Mihály tér épületei −0,07 (300,-60 körül). Megkeresi: `tools/scorediff.py régi.json új.json`.

## 29. Harmadik hullám: Pákász utca, Csónakház utca, Varsa utca (2026-12-24)

- Bejárat 290: 0 elzárt (volt 1), 108 burkolt út nélkül (volt 119). Fizikai hiba 0.
- **Valódi hiba, a pontszám találta meg:** a Pákász utcai körút két csomópontja túl szűk volt, fű nőtt a széles torkolatba (264–275,-180…-160 és 277–296,-156…-142). Új mező: `asphalt`. A többi utca csomópontját ugyanígy kell nézni; eszköz: `tools/groundwrong.py`.
- **Mérési szabály változott** (`tests/photo.mjs`): a betonkő folyóka útnak számít (a fotókon 79 % út), a gyephézagos kő is, mint az aszfaltos parkoló (46 % út, 31 % járda, 22 % fű). Ugyanezzel a szabállyal mérve az előző kiadás talaja 75,6, ez 75,5: tehát 0,1 ponttal romlott. A talaj alapértéke (75,7) nem változott.
- Növényzet 71,2 → 71,5, épület 52,9 → 53,2, égbolt 48,8 → 49,0; az alap a jobb értékekre emelve.
- Előtető falanként is megadható (`src/porches.js`, `styleOf`).

## 30. Vitorla utca, Vízimalom sétány, Városfal utca; a talaj-mérés szabálya (2026-12-24)

- Beolvasztva: Vízimalom sétány (148., 192., 193. út), Városfal utca (1., 577., 186. út), a Vitorla utca sávjának újramérése. Bejárat 299, 0 elzárt, 100 burkolt út nélkül (volt 296 / 0 / 106). Fizikai hiba 0.
- A kapu megállt: talaj 75,2 (alap 75,7; az előző kiadás, `17f83dd`, ugyanazzal a méréssel 75,5). Valódi hibák, javítva: a 148./193. út csomópontja (-105…-93, -91…-78) és a Malomkerék utcai sarok aszfaltja.
- **A szabály volt rossz:** a Vitorla utca sávja a házfalakhoz mérve 0–0,6 m-en belül van (10 fotó, `docs/utcak/vitorla-utca.md`), a fotók GPS-helye 1,5–3 m-t téved. A játék a GPS-helyről a sáv melletti füvet látta, a fotó a sávot. A régi szabály emiatt a keskeny, jó helyen lévő sávot büntette, és a régi, 6–8 m széles, téves sávot jutalmazta.
- **Új szabály** (`tools/compare.py`): a talajt a játék saját talajtérképéhez mérjük, és minden fotó egyben, legfeljebb 3 m-rel elmozdulhat (1 m-es lépés), oda, ahol a legjobban illik. A régi érték „ground, unmoved” néven tovább látszik. Ugyanezzel mérve: `17f83dd` 81,7 (régi szabállyal 75,5), most 81,6 (75,2). Utcánként: Vitorla −0,05, Vízimalom −0,02, Vízimolnár −0,02, Városfal +0,02. A talaj alapja 81,7 lett (a kiadott állapot értéke az új szabállyal).
- Tanulság: a `git checkout <c> -- src` nem törli a később hozzáadott utcafájlokat, így régi állapotot csak tiszta worktree-ben szabad mérni.
- Romlott: növényzet 71,5 → 71,4, égbolt 49,0 → 48,9 (a határon belül). Nem ellenőrzött: a Városfal utca s 213-as autója a sávban állhat.

## 31. Kanóc utca (2026-12-24)

- Beolvasztva (a félbehagyott munka és egy Sonnet agent befejezése). A 73, 77, 80 és 110-es ház földszinti boltjait az utcafájl rajzolja, ezért a bejárati teszt 11 ajtót nem látott (299 → 288 kapu, 100 → 93 burkolatlan): **a mérés gyengült.** Javítva: az utcafájlok a `build`-ben kapott `door(x, z, nx, nz)` függvénnyel bejelentik a saját ajtóikat (`src/streetkit.js`), és a `tests/doors.mjs` ezeket is ellenőrzi. Most kapu 304, elzárt 0, burkolt út nélkül 94 (egy új: -216,-108).
- Kiadási ellenőrzés átment: növényzet 71,3 (alap 71,5), épület 53,3, égbolt 49,1, talaj 81,5 (alap 81,7). Romlott a növényzet −0,2 és a talaj −0,2, a határon belül; utcánként nem bontottam.

## 32. Amfiteátrum utca (2026-12-24)

- Beolvasztva (a félbehagyott munka és egy Sonnet agent befejezése): a 67 léckerítése, névtábla, irányjelző tábla, tűzcsap, járda a 80/110 előtt, a 65 előterének tárgyai, lámpák. Kapu 307, elzárt 0, burkolt út nélkül 92. Fizikai hiba 0.
- Kiadási ellenőrzés átment: növényzet 71,4, épület 53,3, égbolt 49,1, talaj 81,5 (alap 71,5 / 53,2 / 49,0 / 81,7).
- Megnézve és elvetve: autó ott, ahol a fotós állt (s 95, s 421). A középpont 0,9 m-re a szegélytől, a fotós helyek 1,5 m-en belül nincsenek; a telepen 5 autó áll két fotós hely 0,8 m-es körében, mind a GPS-hiba tartományában. Szabály nem lett belőle.

## 33. Vízimolnár utca, fő vonal (2026-12-24)

- Beolvasztva: az 542., 543. és 2. út (kb. 950 m az 1565-ből), az úttest mért középvonalon 4,5–5,8 m (gépi 6–8 m volt), merőleges parkolósávok 216 autóval, torkolatok, előterek. Kapu 307, elzárt 0, burkolt út nélkül 89; mérésből kihagyott autó 64 → 46. Fizikai hiba 0.
- A kapu először megállt: talaj 81,5 → 81,2 (Vízimolnár −0,27). Valódi hibák: aszfaltos parkolótér 177–183,51–57; a 76-os udvara és a 2. út s 300–341 (3 m-rel rossz oldalra tolva); az 542. út s 6–34 2 m-rel nyugatra. Javítva, és két gépi kuka (`src/things.json`) a fotó szerinti helyre, illetve ki.
- Kiadási ellenőrzés átment: növényzet 71,3, épület 53,2, égbolt 49,1, talaj 81,4 (alap 71,5 / 53,2 / 49,0 / 81,7). **A talaj pont a határon van**, a növényzet 0,2-vel alatta: a következő utcánál bármilyen esés megállítja.

## 34. Silvanus sétány (2026-12-24)

- Beolvasztva: 32., 37., 172. út 2,8–3,8 m-es sávja folyókával (gépi 6 m), gyephézagos parkolók, autósorok, torkolat, két ezüstfenyő, korlát, névtábla, utak az 1528 ajtóihoz. Kapu 307, elzárt 0, burkolt út nélkül 88. Fizikai hiba 0.
- Kiadási ellenőrzés átment: növényzet 71,3, épület 53,2, égbolt 49,0, talaj 81,4 (alap 71,5 / 53,2 / 49,0 / 81,7). Közös fájl: a Malomkerék utca „Vigyázz!” táblája 3 m-rel a sávról.

## 35. Arató Emil tér; a téri térkő színe (2026-12-24)

- Beolvasztva: parkoló az iskola nyugati oldalán (aszfalt, 6 autó, ágyás, pollerek), a bölcsőde homlokzata, nyírt sövény, fekete rács, festett padok, sorompó. Kapu 308, elzárt 0, burkolt út nélkül 88. Közös fájlok: `src/places.js`, `src/layouts.js` (111), `src/fences.json`.
- **Hibafajta, az egész telepen javítva:** a téri térkő (óratér, szökőkút körüli tér, iskola előtti tér: a `src/ground.js` `beh` maszkja) lilás-rózsaszín volt, a fotókon világos meleg szürke. Napos részen mérve: fotó 183/171/160, játék 198/184/183 → most 190/176/165. Mindhárom tér fotón és játékban megnézve.
- Kiadási ellenőrzés átment: növényzet 71,3, épület 53,2, égbolt 49,0, talaj 81,4.

## 36. Péter utca (2026-12-24)

- Beolvasztva: mért úttest (5 / 6,4 m), kiemelt szegélyek, járdák, térkősáv a torkolatban, 19 autó a fotók szerint, a családi házak kerítései, öt ház színe és szintje. Közös fájlok: `src/looks.js` (95, 99, 100, 105, 109), `src/streets/vizimolnar-utca.js` (a 432. járda szegély mögé).
- Kiadási ellenőrzés: fizikai hiba 0; kapu 308, elzárt 0, burkolt út nélkül 88; mérésből kihagyott autó 44; növényzet 71,3, épület 53,2, égbolt 49,0, talaj 81,4.

## 37. Római tér, Római sétány (2026-12-24)

- Beolvasztva: burkolat a csarnok keleti oldalán, a délnyugati sarkon és a gyógyszertár előtt; a 498 nyitott sarka; földszinti homlokzatok (csarnok, Lipóti, 124, 138); virágoszlopok, stand, napernyők, asztalok, ágyás, karózott fák, két tuja; a sétányon szürke, cikcakkos térkő (22 × 11 cm, `src/ground.js`), kerítés, ágyás, szegély, folyóka, sziklák. Kapu 313, elzárt 0, burkolt út nélkül 88.
- A kapu először megállt: növényzet 71,0 (határ 71,2), égbolt 48,7. Ok: 115 cserje törlése és 117 korona emelése a sétányon, valamint a csarnok öblében a burkolat eltüntetett 9 cserjét. Visszaállítva (a cserjetörlésből 14 maradt, a koronaemelés teljesen visszavonva).
- Kiadási ellenőrzés átment: növényzet 71,3, épület 53,2, égbolt 48,9, talaj 81,4. Az égbolt 0,1-gyel az alap alatt.

## 38. Vízimolnár utca mellékútjai (2026-12-24)

- A 38., 36. és 354. úton a 6 m-es gépi úttest helyett mért, 3,7–4,3 m-es aszfaltsáv került folyókával, gyephézagos előterekkel és a fotók szerinti autókkal. A 38. északi ferde parkolója, a 36. fordulója, a 101. hiányzó nyugati autósora és rönkkorlátja megépült. A 366. keleti szakasza 2,2 m-es gyalogút (fotón mért aszfalt, 1,7–2,0 m, szegéllyel 2,2 m). A 25. út nem változott.
- A kiadási ellenőrzés kétszer megállt (talaj 81,3, határ 81,4). Okok: a 366. gyalogútja 0,5 m-rel északabbra volt, és egy lekerekített aszfaltos sarok fű volt; a 36. csatlakozásainál a fotón aszfalt volt, a játékban fű; egy gépi öböl fedte a füves szigetet; a 38. sávjába a folyóka is beleszámolt. Mind javítva.
- Kiadási ellenőrzés átment: fizikai hiba 0, kapu 313, elzárt 0, burkolt út nélkül 88, kimaradt autó 44; növényzet 71,2, épület 53,2, égbolt 48,9, talaj 81,4. A növényzet 0,3-del, az égbolt 0,1-gyel, a talaj 0,3-del az alap alatt (a határon).

## 39. Sóvári utca, Palicsi utca (2026-12-24)

- Első szélső utcák a frissen letöltött fotókkal (a Kadosa, Ányos, Torma Károly, Palicsi és Sóvári utcához 784, a Nánási úthoz 1143 panoráma, `tools/fetch-street.py`). Palicsi: 6 m-es úttest a fotók szerinti helyén (a gépi 2–3 m-rel nyugatabbra volt), térköves járda, falak, kapuk, fenyők, villák. Sóvári: kerítések, betonlapos árok, folyókasor, behajtók, tujasövény, az Allegretto homlokzata és udvara. Autók a fotók szerint.
- Kiadási ellenőrzés átment: fizikai hiba 0, kapu 313 / 0 / 88, kimaradt autó 44; növényzet 71,2, épület 53,2, égbolt 48,9, talaj 81,4.

## 40. Fakoronák újraillesztése minden jó fotóval; Ányos utca, Torma Károly utca (2026-12-24)

- A `tools/crowns.py` 9 m-es cellánként csak a 2 legjobb fotóból tanult (3640 kép), most minden jó, nyári, nem mérőfotóból tanul (5181 kép, a 1956 mérőfotó továbbra is kimarad). A koronasugár felső határa 5,5 helyett 8 m: 5,5-nél az illesztett koronák 57 %-a a határon állt meg. Próba a tanításból kihagyott ötödön (`crowns.py check`): 5,5 m-rel 70,8 %, 8 m-rel 71,4 %, 10 m-rel 71,2 %. Egy korábbi, más kiinduló állapotú próbán a 2 kép/cella 69,0 %-ot adott.
- Két hiba a `crowns.py`-ban: nem ismerte a platánt és az ezüstfenyőt (le sem futott volna), és megállt, ha egy utcafájl kézzel mért fát tartalmaz (313 ilyen van; ezeknél a kézi méret nyer a játékban). Mindkettő javítva.
- A bokrot a fotós helyétől a fájlbeli helye és a magasságból becsült sugár szerint tolta el, a játék viszont a bokrokat a falaktól és utaktól még elmozdítja, és a `tests/physical.mjs` a játékbeli helyet és méretet nézi (14 hiba). Javítva: a játékbeli hely és méret dönt, és amit a játék fotós helyére tenne, az kimarad (247 bokor maradt ki, 450 került odébb).
- Eredmény: 882 fa új, 15 kivéve. Kiadási ellenőrzés az Ányos és a Torma Károly utcával együtt: fizikai hiba 0, kapu 317 / 0 / 88, kimaradt autó 43; növényzet 71,2 → 73,6, épület 53,2 → 53,6, égbolt 48,9 → 49,5, talaj 81,4 (az újraillesztés egyedül 81,362-ről 81,348-ra vitte, szétszórt, cellánként legfeljebb 0,003-as romlással; az ok valószínűleg az, hogy a talajmérés a játék talajtérképét a látható képpontokból rakja össze, és a korona eltakar belőle).
- Ányos utca, Torma Károly utca: gyephézagos előtér és parkolók a 161 előtt, a 161 földszintje, folyókasorok, járdák a Torma déli szakaszán, aszfalt a kanyarban, a 135 táblái.

## 41. Visszapillantó, dobható játék, indulás; Kadosa utca; lomb az úttest fölött (2026-12-24)

- A felhasználó kérése: az autó (belső és két oldaltükör) és a motor (két tükör) tükre a valódi jelenetet mutatja (közös hátranéző kamera, minden 2. képkockában, kb. 3,3 ms/kocka). Kutya és cica módban F billentyűvel vagy telefonos gombbal labda, illetve gombolyag dobható; a kutya visszahozza, a cica elkapja. Indulás után a leghosszabb képkocka 467–1333 ms helyett 17–50 ms (a fényszóró rejtése miatt indulás után újrafordultak a shaderek; most előre fordulnak). Új tesztek: `tests/startup.mjs`, `tests/mirrors.mjs`, `tests/toy.mjs`. A `startup.mjs` a fejlesztői szerveren egyszer 1 indulásnál 100 ms fölött mért, két ismétlésen nem: ingadozó.
- Kadosa utca (nyugati és középső rész): kerékpársávok és festett kerékpárok, úttest 6,4 m, folyókasor, kerítések, sövények, kapuk, megálló, óvoda, parkoló autók.
- Saját lelet a Kadosa képlapján: az újraillesztett koronák alacsonyan lógnak az úttest fölé, a fotókon magasan kezdődnek. Új szabály a `tests/physical.mjs`-ben: „lomb alacsonyan az uttest folott”, ha a korona felülete az úttest bármely pontja fölött 3,5 m alatt van (a közúti űrszelvény 4,5 m, az ellipszoid korona durva alak, ezért a mérce lazább). Az egész telepen 525 fa. Javítás a `src/nature.js`-ben: a korona alja addig emelkedik, amíg az úttest fölött 3,6 m marad, a teteje marad; ami ehhez túl alacsony, keskenyebb lesz. Az utcafájlokban kézzel mért koronák nem változnak. Ezután 0.
- Kiadási ellenőrzés: fizikai hiba 0, kapu 317 / 0 / 88, kimaradt autó 43; növényzet 73,6 → 73,2, épület 53,6, égbolt 49,5 → 49,8, talaj 81,4.

## 42. Szemmagasság alatti lomb; Nánási út (2026-12-24)

- Felhasználói jelzés: túl sok a zöld a Lőpormalom utcával párhuzamos szervizúton és máshol. Ok: a mérés (`compare.py`) és a koronaillesztés (`crowns.py`) csak 0–42°-ot nézett, a szemmagasság alatti lombot semmi nem mérte. Új pontszám: „greenery low” (18°-tól a horizontig), a kiadott `d062d7a` állapoton 46,8 % (hiányzik 36,0, túl sok 17,3); felvéve az alapba. A koronaillesztés 20°-kal a horizont alá is lát (ott a fotón föld látszik, ahol nem lóg korona; a talaj csak ott számít, ahol a sugár a korona előtt nem éri a földet). Kihagyott ötöd: a horizont alatt 34,9 → 37,4 %, fölötte 71,4 % (változatlan). Újraillesztés után: greenery low 47,2 %.
- A telepen belül az OpenStreetMap fasorai és fapontjai nem tesznek fát (7 m-enként szabályos fát tettek); a pontszám nem változott.
- A szervizút fala nem ezekből jön: egy korábbi kézi lista (`src/plants.js`, „a fák alagútja”) fái a fotóból illesztett fák közé kerültek. Fánként, fotóról kell rendbe tenni.
- Nánási út s 80–836: 7,4 m-es úttest a fotók felezővonalához, padka, előterek, keleti járda, kerítések, felfestés, oszlopok. Kiadási ellenőrzés: fizikai hiba 0, kapu 317 / 0 / 88; greenery low 47,2, növényzet 73,2, épület 53,6, égbolt 49,7, talaj 81,4.

## 43. Lőpormalom szervizút növényzete fánként (2026-12-24)

- Agent, fotóról: a kézi listából 13 fa törölve, 13 mért koronát kapott, 3 áthelyezve; 4 gépi fa törölve, 18 mért koronát kapott; 14 új fa; 64 gépi bokor ki, 56 a fotó szerinti magassággal vissza; az s 102–121 sövény törölve. Az s 210–246 zöld alagút maradt (a fotón is sűrű).
- Kiadási ellenőrzés: fizikai hiba 0, kapu 317 / 0 / 88; greenery low 47,2 → 47,1, növényzet 73,2 → 73,0, épület 53,6 → 53,7, égbolt 49,7 → 49,6, talaj 81,4. A kis visszaesés az alapértéken belül van; a szervizúton a fal szemre megszűnt.
- Hibafajta a közös kódban, nincs javítva: a `src/nature.js` eldobja a mért fát, ha 3 m-en belül kézi növény (akár bokor) áll. Az agent itt 8 fát ezért `plants`-ként írt be. Ellenőrzés és javítás: `docs/terv-adatok.md` 0. fázis.

## 44. Tárgyak és sövények a parkolón (2026-12-25)

- Utcabútor a fotós bizonyítékhoz mérve (`photos/objects.json`, legalább 3 fotó, 2,5 m-en belül): kuka 289/301, pad 81/81, szekrény 34/34, tűzcsap 48/49, villanyoszlop 16/20, aknafedél 462/462; a 832 lámpa a `tools/posts.py` háromszögeléséből jön (legalább 3 fotó). A fotón látott, de a játékban nem szereplő helyek: 129 kuka, 55 pad, 24 szekrény, 22 postaláda, 30 tűzcsap, 115 villanyoszlop (egy részük szemre kiszűrt téves felismerés, `tools/checked.py`).
- 57 kuka a rajzolt parkolón: kivágott fotón a többségük valóban ott áll, a lépcső mellett, a ház előtti burkolaton. Erre nincs szabály.
- Új szabály: „sovenyfal az uton”, vagyis lerakott nyírt sövényszakasz, amelynek közepe a sövény fél vastagságánál (0,45 m) mélyebben van az úttesten vagy a parkolón. Előtte 10 a 455 utcafájlbeli szakaszból (Csónakház 2, Pakász 3, Városfal köz 2, Varsa 3). A fotó szerint nincs ott sövény: Pakász 277–281, −150…−146 (nyitott útcsatlakozás) és Varsa s 33,7 (parkoló autók); ezek törölve. A többi valódi sövény vége, amely a rajzolt szélen túllóg: ezeket a szakaszokat a lerakás kihagyja. Utána a szabály 0.
- Nincs ellenőrizve: a `HEDGES` (növénysor) 4 eleme a parkolón; 127 fa a parkolón (105 illesztett, 22 kézi) tárgyanként, fotón (agent).
- Fejlesztési hiba: a dev szerver a fájlok módosítása után régi modulpéldányt ad a `/src/...` importra (üres `planted`). Módosítás után újra kell indítani.

## 45. A tárgylista újraépíthető (2026-12-25)

- Kockázat: az utcaagentek a `src/things.json`-t kézzel írták át (fotó alapján). A `tools/build-things.mjs` újraépítése visszahozott volna 6 kukát, 1 szekrényt, 1 régi helyű tűzcsapot, 7 táblát, és két kuka darabszámát átírta volna.
- Javítás: a kézi módosítások listája a `tools/things-hand.json` (drop: 8 kuka, 1 tűzcsap, 1 szekrény, 9 tábla; add: 2 kuka, 2 tábla). Az építőszkript a végén alkalmazza, és kiírja, ha egy törlendő elemet nem talál. Ellenőrizve: újraépítés után a tartalom elemről elemre azonos a kiadottal (0 eltérés; csak a sorrend más, ezért a kiadott fájl maradt).
- Szabály mostantól: tárgyat kézzel a `tools/checked-add.json` (új, fotóval) vagy a `tools/things-hand.json` (javítás) fájlba írunk, és újraépítünk; a `src/things.json`-t nem szerkesztjük kézzel.
- A kiadás első próbája megállt („doors 0”), mert az újraépítés próbája futás közben átírta a `src/things.json`-t; nem a játék hibája.

## 46. Évszakok (2026-12-25)

Hiányzik, nincs forrás: melyik fajtalan lomblevelű juhar (ősszel fánként vegyesen sárga, narancs, vörös, olajzöld); a falra futó zöld növények faja (mind vadszőlőnek véve, csak a 146-os ház déli harmadánál van rá feljegyzés); cseresznyefa a fajlistában nincs; a bokrok lombhullató vagy örökzöld volta (mind lombhullatónak véve, a boróka kivételével). Az őszi, téli és tavaszi színeket nem vetettük össze fotóval. A `src/streets/` saját, kézzel épített növényei (nád, kardlevelűek, gazok) nem változnak az évszakkal, csak a hó ül meg rajtuk.

## 47. Indulási nézet (2026-12-25)

- Felhasználói jelzés (képpel): motorral indulva egy szürke, bordás forma takarja a képet; gyalog, babakocsival, biciklivel és rollerrel egy kék, fényes felület. Ok: a betöltéskori bemelegítés mind a 9 járművet láthatóra építette, és az első módváltásig egymásra rajzolva maradtak; a Római téri kezdőpont tető alatt volt. Javítva (`src/bike.js`, `src/main.js`, `src/game.js`).
- Új teszt: `tests/spawn.mjs` (9 mód, kezdőpont és 11 ugráspont). Előtte 108-ból 108 indulás takart, utána 0. Kiadási ellenőrzés: fizikai hiba 0, a pontszámok változatlanok (greenery low 47,1, növényzet 73,0, épület 53,9, égbolt 49,5, talaj 81,4). Startup, visszapillantó, játékdobás, évszak: OK.
- A `spawn.mjs` más tesztekkel párhuzamosan futtatva túllépi a 30 mp-es határt (TimeoutError); egyedül futtatva átment.

## 48. A járókelők kidolgozása (2026-12-25)

- Kérés: a sétáló emberek legyenek jobban kidolgozva. Új `src/people.js`: egy közös test (törzs vállal és csípővel, nyak, arc, fül, kéz, cipő), külön comb, lábszár, boka, felkar, alkar; térd és könyök hajlik, az álló láb tartja a csípőt (nem lebeg, nem süllyed), az árnyék is lép. Frizurák (rövid, hosszú, copf, konty, kopasz, sapka), szoknya vagy nadrág, hátizsák, válltáska, szatyor. Gyerek, felnőtt, idős (görnyedt, 0,68-szoros tempó). Évszak: nyáron rövid ujjú és rövidnadrág, télen kabát, sapka, sál; őszi-tavaszi dzseki (`uSeason`, `src/season.js`; váltáskor nincs új shader).
- Kitalált, névtelen alakok; valódi személy nincs köztük. Az útvonalak kockája és a létszám (84, mobilon 36) változatlan; aki a jármű közelében megáll, most áll, nem menetel helyben.
- Rajzolási hívás az emberekre 12-ről 2-re (árnyékkal együtt); háromszög 381 ezerről kb. 420 ezerre.
- Nincs gépi szabály a kinézetre: szemmel ellenőrizve (sorfal elölről, oldalról, hátulról, járás közben, nyáron és télen; játékbeli nézet nyáron és ősszel, telefonméretben is).
## 49. Rejtett zúzós mód (2026-12-25)

- Kérés: G billentyűre a jármű élethűen törik, ha nekimegyünk valaminek; gyalogosan nincs változás. A súgóban, menüben nem szerepel, csak a rövid felirat mutatja a be- és kikapcsolást. Telefonon és játékvezérlőn nincs kapcsolója.
- `src/crash.js`: az ütés helyén és irányában, a sebességgel arányosan horpad a jármű (a lemez csak ott oszlik finomabbra, ahol ütés éri), a sérülés halmozódik. Autó: motorháztető, sárvédő, ajtó, megrepedő szélvédő, leszakadó külső tükör, ferde kormány. Kerékpár, roller, motor: nyolcasra hajló kerék, elfordult kormány, hajlott villa; motoron leszakad a tükör. A lecsukódott lámpa nem világít. Szilánk, műanyag, festék, tükör a földre esik, 60 mp-ig marad (legfeljebb 160 + 110 darab és 4 egész alkatrész).
- Vezetés: a sérült jármű félrehúz, rázkódik (két keréken), a végsebesség legfeljebb 45 %-kal csökken. Módváltás, ugrás a térképről és a G kikapcsolása ép járművet ad.
- Egyszerűsítés: emberrel való ütközés nem töri a járművet. Az autó kerekei a saját nézetből nem látszanak, csak a lemezzel együtt nyomódnak; a fényszóróknak nincs külön modellje. Törés közben nincs külön hang (a meglévő koppanás szól). A szélvédő csak törött állapotban látszik (épen nincs üveg a modellben).
- Ellenőrzés: `tests/crash.mjs` OK; startup OK (leghosszabb képkocka 17 ms); visszapillantó 5/5; spawn 108/108; bejárat 317, elzárt 0, burkolt út nélkül 88 (nem változott, a világ nem módosult). Egy ütés feldolgozása fejnélküli Chrome-ban 11–33 ms, új shader nem fordul. Telefonon nincs mérve.

## 50. Terv, 0. fázis: ellenőrzések (2026-12-25)

- Tárgyak az úttesten: a játék saját úttérképe (amelybe az utcafájlok `asphalt` sokszögei is be vannak nyomva, `geo.js` 178. sor) szerint 0 oszlop, kuka, pad, fa az úttesten (eddig is mérte a `physical.mjs`). A tervben szereplő 81 lámpa / 37 kuka a nyers, eltolás előtti helyre vonatkozott: azokat a `street.js` `settle()` szabály tolja le az útról. Ez szabály, nem mérés: a 3. fázis váltja ki.
- Parkolón (a térkép `parking` felülete >0,8 m-rel): 79 fa, 90 oszlop, 34 kuka. Ezek többsége valódi (a 2026-12-24-i tárgyellenőrzés szerint), szabály nincs rá.
- Új számlálás (`src/nature.js` `treeFate`, `tests/physical.mjs`): a mért fák közül szabály döntött a telepen belül:
  - 450 fát 2 m-en belül, 86 fát 2–3 m-rel tolt odébb, mert útra, járdára vagy falra esett;
  - 116 fát kihagyott, mert 3 m-en belül sem talált neki helyet;
  - 307 fát kihagyott, mert 2,6–3,2 m-en belül már állt növény: ebből 238 mellett mért bokor, 20 mellett mért fa, 35 mellett kézi bokor, 14 mellett kézi fa (lista: scratchpad `nearplant.json`);
  - 74 fát a kézi tisztások (`CLEAR`) vettek ki: ezek fotó alapján készültek.
  A számok mostantól csak csökkenhetnek (`FATE` határ). A kihagyott 238 „bokor mellett” fa gyanús: a pontfelhő a fa alsó lombját is bokornak láthatta. Ez a 4. fázis dolga.
- Nem készült el: a `compare.py` tárgyfajtánkénti mérése. A maszkokban nincs tárgyosztály, ehhez a 3. fázis saját felismerése kell. Átkerül a 3. fázisba.

## 51. Terv, 1. fázis: közös illesztés (2026-12-25), nem hozott javulást

- `tools/bundle.py`: a panorámák szakaszainak eltolása és elforgatása, együtt a lámpák, oszlopok és pollerek helyével (52 522 oszloplátás, ebből 16–18 ezer köthető ismert oszlophoz, 994 oszlop, 6264 szakasz). Előzetes: a falillesztés helye (2 m, 1,5°). A fotók 10 %-a vizsgafotó, nem illeszt, csak mér.
- Eredmény a vizsgafotókon:

  | változat | oszlop a sugártól keresztben (medián / 80 %) | faltő a térkép falától (medián / 80 %) |
  |---|---|---|
  | mostani hely (`place.py`) | 0,43 / 0,92 m | 0,762 / 1,766 m |
  | csak oszlopok | 0,26 / 0,75 m | 0,847 / 1,917 m |
  | oszlopok + falak (1×) | 0,30 / 0,84 m | 0,770 / 1,697 m |
  | oszlopok + falak (3×) | 0,33 / 0,93 m | 0,794 / 1,731 m |

- Az oszlopok szerinti javítás a falakon rontást okoz, a közös illesztés egyiken sem javít egyértelműen. A panorámák helye már most kb. 0,8 m-en belül van a falakhoz: a hátralévő hiba nem a fotók helyéből jön. A `placed.npz` marad, az eszköz megmarad (`WALL=`, `RANGE=`, `WRITE=1`).
- `tools/posts.py` mostantól `PLACED=` és `OUT=` változót is elfogad (próbához).
- Következmény a sorrendre: a legtöbbet a 4. és 5. fázis ígéri (szemmagasság alatti lomb 47,1 %, ebből 35,1 % hiányzik; 307 mért fa kimarad egy szomszéd növény miatt, 116 hely híján).

## 52. Terv, 4. fázis: a mért fák nem tűnnek el egy bokor miatt (2026-12-25)

- Törzskeresés: a felismert fotókból (`contacts.npz`, 1°-os maszk) és a pontfelhőkből (`tools/trunks.py`, új) sem jön törzsjel: a megtartott mért fáknál a törzsoszlop 3,1 %-ban, véletlen helyen 3,9 %-ban jelenik meg. A téli törzsmérés ezekből az adatokból nem megy; nagy felbontású fotón felismerő modell kellene (helyben nincs). Ezért a döntést a fotós összevetés hozta.
- Próba: a `nature.js` 2,6–3,2 m-en belül eldobott minden mért fát, ha ott már bármilyen növény állt. Ha mind megmarad (`?keepnear`), minden pontszám javul. Végleges szabály: csak egy másik mért fa veszi el a helyét (ugyanaz a fa két felhőből), mért bokor vagy kézi növény nem.

  | | előtte | minden megmarad | végleges |
  |---|---|---|---|
  | szemmagasság alatti zöld | 47,1 | 47,3 | 47,3 |
  | növényzet | 73,0 | 74,4 | 74,3 |
  | épület | 53,9 | 54,3 | 54,3 |
  | égbolt | 49,5 | 50,4 | 50,4 |
  | talaj | 81,4 | 81,4 | 81,4 |

- Fák: 4025 → 4263 (+238). A szomszéd miatt kihagyott mért fa 307 → 69 (ezek mért fa mellett: kettős mérés). A határ (`FATE`) is 69 lett.
- Nem ellenőrzött: a megmaradt fák melletti 238 mért bokor lehet a fa saját alsó lombja; a „túl sok” alacsony zöld nem nőtt (17,8 → 17,9). A szabály szerint odébb tolt 536 és hely híján kihagyott 116 fa marad.

## 53. Törzskeresés nagy felbontású panorámán, felismerő modellel (2026-12-25)

- A felhasználó engedélyével letöltve: torch és transformers (külön környezet a scratchpadben, `mlenv`), és az OWLv2 nyílt szótáras felismerő (`google/owlv2-base-patch16-ensemble`, ingyenes, regisztráció nélkül). Helyben fut (MPS).
- `tools/trunkfind.py`: minden fához a legközelebbi 3–12 m-es szabad fotók, a fa felé fordított 80°-os kivágás, „tree trunk” dobozok, a dobozok irányainak metszése negyedméteres rácson; legalább 3 fotónak kell egyetértenie. A vizsgafotók csak mérnek.
- Eredmény két 20-as próbán (odébb tolt fák és megtartott mért fák): mindkettőben 1 fa lett meghatározva. A megtartott fák felénél (11/20) nincs eredeti panoráma a közelben (a 14 ezerből kb. 10,7 ezer van meg nagy felbontásban), a többinél a felismerő a fotók kb. harmadán-felén találja meg a törzset, így ritkán jön ki 3 egyező nézet. Fánként kb. 12 s.
- A megtalált fa (1910) 3,5 m-re van a mért helytől, és a kivágás közepén valóban törzs áll, de egy esetből nem lehet általánosítani. A módszer így nem éri meg a gépidőt; a játék nem változott.
- Ami még javíthatna: több fotó fánként (gépidő ×2), a hiányzó eredeti panorámák letöltése, vagy szegmentáló modell a dobozok helyett.

## 54. Fordított kormány az autóban (2026-12-25)

- Jelzés: az autóban fordítva fordul a kormány. Új ellenőrzés: `tests/steer.mjs` (kerékpár, roller, motor, autó). Előtte 3/4 jó, az autó rossz (a kerék teteje 0,125 m-t balra ment jobbra kanyarban); a `rides.js`-ben a kormánykerék forgatásának előjele megfordítva, utána 4/4 jó. A zúzós mód ferde kormánya ugyanabba az irányba mutat, amerre a sérült autó húz.

## 55. A futópálya rajza és mezője ugyanaz a vonal (2026-12-25)

- Jelzés: fa és kuka az út közepén. A Vízimalom sétány parkjában a futópályát a `track.js` íves (Catmull–Rom) vonalon rajzolta, a távolságmező, a fák lerakása és az ellenőrzések viszont a töréspontos vonalat használták, ezért a kanyarokban a kettő eltért. Most mind a `TRACK.line` íves vonalat használja. Utána: a pályán nincs fa (nézetek: scratchpad `track.jpg`), a fizikai hibák száma 0. A pálya közepén álló kuka (-225, -61,8) a `things.json`-ból jön, a fotó szerint a pálya szélén van: a többi gyalogúton álló tárggyal együtt egy agent javítja.

## 56. Tárgyak a gyalogutakon (2026-12-25)

- Jelzés: kuka, oszlop, fa a gyalogút közepén, barna csőkorlát keresztben egy járdán. Négy új szabály a `tests/physical.mjs`-ben minden térképi sétányra, földútra és a futópályára, a tereken és parkolókon kívül. Egész telepen előtte: tárgy 109, építmény 53, fatörzs 69, bokor 383; utána mind 0 (kivételekkel).
- Törölve (a fotón nincs ott): 12 tábla, 4 kuka, 4 poller, 2 nyírt sövénydarab (303,-198 és 306,-209), 7 mért bokor (nincs hely: a fotós állt ott). Odébb került a fotó szerinti helyre: 11 kuka, 9 tábla, 4 lámpa, tűzcsap, szekrény, pad, poller, zöld szellőzőoszlop, 3 fekete oszlop, 2 virágláda. Néhány tárgy csak a térképi sétány széléig került (1 m alatt). Egy poller új (429.8,153.7). Két sövény rövidebb.
- A 34. gyalogút (Arató Emil tér) a fotókon 2,6 m széles, nem 4 m: az utcafájlban javítva.
- A bokrok most a földutakat is kerülik (`src/nature.js`), ahogy eddig a burkolt járdát; a 383 helyet nem egyenként néztem fotón.
- A szabály az épületek saját elemeit (küszöb, lépcső, falszerelvény) nem számolja: ott a sétány az ajtóban végződik. Ez a kezdeti 53 találat egy része volt.
- Kivételek: `tools/onpath-ok.json`, 166 bejegyzés (tárgy 61, építmény 35, fatörzs 70), ebből 36 `eldontetlen`. A fatörzsek többsége a sétány szélén áll, csak a törzs széle lóg be; a lapok 5–18 m-ről készültek, a törzs helyét deciméterre nem igazolják.
- A barna csőkorlátot a képernyőkép helye nélkül nem sikerült azonosítani: a keresés nem talált a járdát keresztező barna csőkorlátot. A -19,157 körüli rozsdás korlát a fotón is az ágyás szélén áll.
- Nem futott: `tools/compare.py` (a növényzet pontja ellenőrizetlen), `tools/release-check.sh`.

## 57. Külső nézet (C) (2026-12-25)

- A C billentyű átvált egy járművet követő, mögötte és fölötte haladó kamerára, és vissza. Gyalog is működik. A szünet képernyőn szerepel, a G (zúzós mód) továbbra is rejtett.
- Kívülről a vezető feje is látszik: bőrszínű, motoron sötét bukósisak. Belső nézetben továbbra is csak árnyékot vet.
- Az autónak eddig csak utastere volt, ahogy a vezetőülésből látszik. Kívülre a parkoló autók ferdehátú karosszériája került a játékos kék színében (`carShell`, `src/traffic.js`). Ez is behorpad ütközéskor, a szélvédő repedése a héj szélvédőjén is megjelenik. Külső nézetben az utastér rejtve van, mert átütne a héjon.
- Ha fal van a jármű mögött, a kamera nem jön 3,4 m-nél (két keréken 1,7 m-nél) közelebb, inkább megemelkedik.
- Új teszt: `tests/outside.mjs` (öt mód ki- és vissza, ütközés kívülről). Rendben: outside, startup, steer, crash, mirrors.
- Nem a valóságból mért: a játékos autója nem egy konkrét lakótelepi autó; a ferdehátú forma a forgalmi modellekből jön.
- Kapu: 0 fizikai hiba, pontszámok változatlanok (növényzet 74,3, épület 54,3, égbolt 50,4, talaj 81,4, szemmagasság alatti zöld 47,2).

## 58. Keréknyom a hóban (2026-12-25)

- Télen minden kerekes jármű nyomot hagy, kerekenként egy sávot. Az autónál ez négy, motornál, biciklinél és rollernél kettő, a babakocsinál négy. Gyalog nincs nyom. A sávok szélessége a gumi szélessége (`src/tracks.js`).
- Gyepen és földön a nyom lenyomott, árnyékos hó. Járdán és úton, ahol a hó már latyak, sötét, nedves keréknyom.
- A nyomok megmaradnak, de egyszerre legfeljebb 8000 sáv van (telefonon 3000), a legrégebbi tűnik el elsőnek. Évszakváltáskor a nyomok törlődnek.
- Új teszt: `tests/tracks.mjs`. Rendben van: nyáron nincs nyom, télen mind az öt kerekes mód hagy nyomot úton is és gyepen is, tavaszra a nyomok eltűnnek. A startup, crash, outside és seasons teszt is rendben.
- Kapu: 0 fizikai hiba, pontszámok változatlanok.

## 59. Domb a két tornapark mellett (2026-12-25)

- **Jelzés:** a két kinti tornapark melletti domb hiányzott. Új pár a „hianyzo domb” szabályban; javítás előtt 1 hiba (6,-97), utána 0.
- **Hol van:** a két pálya között, a nyugati gyalogút (x kb. -4) és a fűágyásos sétány (x kb. 15) közötti gyepen, kb. z -86-tól -115-ig. Teteje **1,52 m**, a (6,-98) pontban; 0,3 m fölött 301 m². Délen rövidebb, észak felé hosszan, laposan fut ki.
- **Mérés** (`tools/gymmound.py`): 14 fotón (5 séta) szemmel végigrajzoltam a gyep gerincét, ahol a mögötte lévő dolgok elé vág; a kameradőlés a `tools/plumb.py` szerint. A pontfelhő itt nem használható: a környék fotóinak nagy részéhez nincs letöltött felhő.
- **Kihagyott fotókon:** egy fotót kihagyva a sík 2,31°, az illesztett 1,19° hibát ad (14-ből 12 jobb); egy egész sétát kihagyva 2,34° → 1,29° (5-ből 5 jobb). Minden fotón: 2,31° → 0,85°.
- **A talp:** a négy él a sík burkolatokhoz van kötve (nyugati gyalogút széle, a sétány és a piros pálya sarka, a csomóponti gyalogút, a fekete pálya). Az élek helyét tehát nem a fotók döntötték el, hanem ez a korlát; a fotókból a magasság és a lejtők hossza jön. Utakon, pályákon, parkolón a domb magassága 0.
- **Bizonytalan:** a kameramagasság 1,8 m-es feltevés (1,6 m-rel a tető 1,38, 2,0 m-rel 1,71 m). A keresztirányú alak a négy él szorzata, a valódi felszín ennél egyenetlenebb lehet. A legnagyobb maradék hiba: 1,8° (12,6,-83,9) és 1,6° (16,7,-107,5).
- **Összevetés:** 8 helyről a játék képe a fotó mellett: a gerinc vonala és magassága egyezik.
- **Hiányzik még:** a dombon álló karózott fiatal fák (`hianyzik.md`). A meglévő oszlopok az új talajon állnak.
- **Ellenőrzés:** `physical.mjs` 0 hiba (egész telep), `startup.mjs` rendben, `doors.mjs` 317 ajtó, 0 elzárt, 88 burkolt út nélkül (a domb ezt nem érinti). **Nem futott:** `photo.mjs`, `surface.mjs`, `compare.py`, `release-check.sh`.

## 60. Körbejárás külső nézetben (2026-12-25)

- Külső nézetben (C) a húzás teljes körben forgatja a kamerát a jármű körül, föl-le is. A görgő és a kétujjas csippentés közelít és távolít, a vessző és a pont billentyű forgat (az E a csengőé).
- Álló járműnél a kamera ott marad, ahova forgatták; menet közben visszaáll a jármű mögé. A távolság megmarad a következő C-ig.
- Zúzós módban ütközés után a kamera egyszer az ütött oldal felé fordul, 3,5 másodpercig. Kérésre próbaképpen került be, `b.peek` a `src/bike.js`-ben; ha nem kell, a körülötte lévő `onHit` burkolóval együtt kivehető.
- A kamera falba és parkoló autóba nem megy bele, hanem fölé emelkedik. Fákra és bokrokra ez nem figyel.
- Új teszt: `tests/orbit.mjs`. A kétujjas csippentést nem próbáltam telefonon, és teszt sincs rá.
- Kapu: 0 fizikai hiba, pontszámok változatlanok.

## 61. Római part (2026-12-25)

A Duna-part az Újpesti vasúti hídtól a Rozgonyi Piroska utcáig (kb. 960 m), összekötve a lakóteleppel a Nánási úttól, a Nánási közön és a töltés alatti úton.

**Keret.** A mező 3072×3072-ről 3600×3072-re nőtt (mobilon 2048 → 2400). A BOUNDS nem változott; a sávban csak a `PART.allow` sokszögeiben lehet járni. A terep kapott egy külön partrézsű-tagot (terrain.js), ami a régi lakótelepen nulla. A talajháló oszlopai a parton a vízvonallal dőlnek, hogy a rézsű törései hálóvonalra essenek.

**Források és módszer.** Térkép (photos/part/osm-raw.json), 298 körpanoráma, 350 sík fotó. Házak: leolvasás a kiterített falakról (tools/partwalls.py → tools/part-read.mjs). Fák, oszlopok, padok, táblák, kerítések: talppontok a kiterített panorámákon (tools/partstrip.py, tools/part-marks.txt → tools/part-things.py). Utak szélessége és burkolata: felülnézet (tools/partview.py).

**Számok.** 34 ház, 11 móló, 4 sólya, 8 térképi kerítés; 363 jelölés → 332 tárgy (114 lombos fa, 9 nyár, 5 fűz, 3 tűlevelű, 67 bokor, 37 oszlop, 18 kuka, 13 pad, 9 lámpa, 8 tábla, a többi egyedi); 26 jelölt kerítés- és falvonal, 351 m.

**Pontosság (becslés, nem mérés független alappal).** Jelölt tárgy helye ±0,5–2 m (24 m-nél messzebbi jelölés kimarad); falmagasság ±0,3 m; útszél ±0,5 m; vízszint a sétány alatt 2,4 m, ±0,7 m; híd ±1,5 m. A térkép helyenként 2–3 m-t téved, ott a fotó döntött.

**Csak térképről.** z < −630 (északi vég) és z > 378 (déli vég) burkolata; a mólók; a meg nem jelölt kerítések; a túlsó part csak sziluett.

**Nem mértük.** Fák magassága és koronája (a törzsvastagságból számolt); a terep méteres részletei (durva nyilvános magasságadat); téli, lombtalan összevetés (a fotók decemberiek).

**Próbák.** physical 0 hiba (a „rajzolt talaj elter” szabály a sávra is fut: x 500…820, z −640…420); part.mjs: hat útvonal elakadás nélkül, 104 nekifutás a folyónak, a legközelebbi 5,3 m-re a víztől, JS és shader magasság eltérése 0, a talajra fektetett csíkok 232 896 pontjából 0 van a talaj alatt; doors, steer, outside, tracks, orbit, sled, startup rendben.

**Ára (a mainhez mérve).** Fájl 4989 → 5085 kB (gzip 2669 → 2696). Talajháló 225 702 → 232 062 háromszög. Indulás asztali gépen nem mérhetően lassabb (7,7–9,4 s mindkettőn), mobil-emulációban kb. +0,4–0,6 s; memória +5 MB heap, +32 MB (mobilon +20 MB) puffer. Képkocka a sávon 16,7 ms (vsync-korlátos mérés).

**Régi lakótelep.** A kerítések (2201) és 12 636 magasságpont azonos; a BOUNDS-on belül minden elhelyezett és ültetett tárgy azonos. A BOUNDS-on kívül, az új utcák helyén 19 növény kimaradt, 1 új.

**Javított saját hibák.** Az új utcák eltolták a régi lakótelep növényeit (isGrassOld); a kivett növény akadálya ott maradt (unplace); a parti utak a rézsű pereme alá süllyedtek, és a térképi burkolat aszfaltcsíkként látszott a kavics mellett.

### 61.2 Második kör (2026-12-25/26)

- **Burkolat szakaszonként** (24 m-enkénti nézetek), északról: taposott föld (z −630…−575), világos zúzottkő (−575…−232), föld (−232…−183), szürke térkő süllyesztetlen betonszegéllyel (−183…−88), zúzottkő (−88…240), szürke térkő (240…312), aszfalt (312…385), mellette a töltés taposott csapása. A térkép parti vonala itt már nincs felfestve.
- **Aranyhegyi-patak:** kb. 22 m széles, 3 m mély burkolt meder a terepben (JS és shader azonos), fehér korlátos beton gyaloghíd és két lépcső (csak díszlet: a mederhez 10,8 m-nél közelebb nem lehet menni), tujasövény az északi oldalon. Mélység ±0,5 m, szélesség ±1 m.
- **Hekkmester:** a sarok nyitott terasza lépcsőkkel, két piros oszlop, nagy és kis tábla, étlaptábla, Coca-Cola hűtő, fagylaltos bódé; a YU grill nádtetője. Egy panoráma talppontjaiból, ±0,7 m.
- **Törzsek:** 30 törzset olvastam le 1,3 m-en: medián 0,41 m, a talpnál jelölt szélesség 0,84-szerese. A játék törzse most ennyi, és világosabb.
- **A lakótelep keleti szélén** a szabály által nyílt terepre tett fák kikerültek (térképi erdő maradt); a BOUNDS-on belül minden növény azonos a maival.
- **Bizonyíték-nyilvántartás** (`tools/part-evidence.py` → `tools/part-evidence.json`): minden jelölt tárgyhoz a fotók és irányok, kereszteződés esetén a maradék. **A vizuális átvizsgálás nem készült el**; a panorámák letöltése még tartott.

| z szakasz | jelölés | keresztezett (≥2 hely) | egy fotó ≤12 m | egy fotó >12 m (átvizsgálandó) | elvetve |
|---|---|---|---|---|---|
| -630…-530 | 31 | 8 | 15 | 8 | 0 |
| -530…-430 | 28 | 13 | 13 | 2 | 0 |
| -430…-330 | 40 | 7 | 18 | 15 | 0 |
| -330…-230 | 29 | 7 | 9 | 13 | 0 |
| -230…-130 | 34 | 5 | 10 | 18 | 1 |
| -130…-30 | 34 | 6 | 12 | 16 | 0 |
| -30…70 | 31 | 3 | 9 | 19 | 0 |
| 70…170 | 44 | 4 | 10 | 30 | 0 |
| 170…270 | 29 | 2 | 11 | 16 | 0 |
| 270…370 | 29 | 4 | 21 | 4 | 0 |
| 370…470 | 3 | 1 | 1 | 1 | 0 |

Összesen 332: 60 keresztezett, 129 egy fotós, 142 még átvizsgálandó, 1 elvetve (a Dunába esett). Ismeretlen (nem keresett): a szakaszonkénti méteres újraolvasás nem történt meg.

**Visszatartott ötöd** (csak felismerhető osztályok, 10 m-en belül; találat/mulasztás, oldalirányú medián): oszlop 35/73, 0,24 m; lámpa 9/11, 0,57 m; tábla 4/19, 0,39 m; pad 3/42, 0,23 m; kuka 1/30; akna 0/9; kerékpártartó 0/3. A sok mulasztás a felismerő hiányosságát és a tárgylista hibáit együtt tartalmazza, ezeket nem választottam szét; fára, bokorra nincs felismerő.

### Az első szakasz újraolvasva: z -640 … -530 (2026-12-26)

- Független lista (`tools/part-detect.py`): 88 jelölt, mind kivágáson megnézve (`tools/part-vetted.json`): valódi 21, kettős 40, téves 27 (oszlop 12 / 18 / 18, tábla 7 / 18 / 5, kuka 2 / 1 / 3, pad 0 / 3 / 1).
- A szakasz tárgyai most két helyről látott irányokból vannak: **69 áll** (ebből 22 törzs, 3 bokor, 44 egyéb). Az egy fotós 16 törzs és 2 bokor törölve.
- Újonnan megépítve: LANGOS és GIPSY KITCHEN bódé, íves ajtók, külső vaslépcső, tetőterasz korláttal és piros székekkel, Hekkmester pergola, YU grill (bódé, fedélzet, korlát, tetőfelirat), a víz fölötti beton kiugró korláttal és lejáróval, Coca-Cola hűtő, gofris bódé, játszótér tarka léckerítése és homokja, kamerás lámpa, kukák, parktábla, kerékpártartók, hirdetőtáblák, oszlopfeliratok, burkolatok, zöld kapukerítés.
- Javítás: a lapos fotók 360°-osként kerültek a felismerő-illesztésbe; most kimaradnak.
- **Visszatartott ötöd a szakaszon** (találat/mulasztás): oszlop 3/2 (0,11 m), pad 0/6, kuka 0/1, kerékpártartó 0/2. Kevés az adat, és az ellenőrzött jelöltekből átvett tárgyaknál nem független (a jelöltlista minden fotóból készült).
- physical 0 hiba, part.mjs rendben.

### Harmadik kör: növényzet az egész sávon, és a z -530 … -430 szakasz (2026-12-26)

**Az egész sávon (hibafajtánként).**
- Őszi színek a 2026. novemberi panorámákról, növényenként (`tools/part-colours.py` → `src/part-colours.json`, 227 növény: sárga 147, okker 48, olíva 16, barna 4, nem olvasható 12 → sárgásbarna). Piros nincs a sávon; a régi lakótelep növényei nem változtak.
- Avar a fák körül és a sáv burkolatán ősszel és hó nélküli télen.
- Fűszál a sáv burkolatán: új szabály a `tests/part.mjs`-ben, 28 549 pontból 0.
- A rézsű föld (fent) és homok (lent), nem csupasz szürke.
- Az egy fotó miatt törölt 16 törzsből 9-nek lett második iránya a szomszéd panorámákon, 7-nek nem; a 2 bokor egy fűzbokor, visszakerült. A kétirányú metszésnek nincs maradéka, ezért ez gyengébb bizonyíték, mint a háromirányú.
- Háttér: tíz térképi körvonalú ház (magasság ±1 m, ablak nélkül), 2 magas fenyő és 6 nyártörzs z -624…-606 között (±1 m). A többi magas fát és házat nem mértük ki. Az automatikus távoli törzs-szavazás nem adott jelet (valódi 86, véletlenre 109), ezért kidobtam.
- Az összevető lapok ősziek: a játékban nincs hó nélküli, lombtalan évszak.

**z -640 … -530 maradék:** YU grill fedélzete, lépcsői, nádszegélye és egy táblája; fagylalttölcsér (két fotóból mérve kb. 2,5 m, nem 1,7); dobozos és terméskő pillér; íves ajtók; a játszótér teljes kerítése, padjai és homokja; dőlő fehér nyárak (4-ből 3).

**z -530 … -430.**
- Független lista (`tools/part-detect.py`): 101 jelölt, mind kivágáson megnézve: valódi 16, kettős 10, ház falán lévő 25, téves 50.

| osztály | valódi | kettős | házon | téves |
|---|---|---|---|---|
| oszlop | 7 | 7 | 13 | 40 |
| tábla | 5 | 2 | 12 | 3 |
| kuka | 1 | 1 | 0 | 7 |
| pad | 1 | 0 | 0 | 1 |
| postaláda | 0 | 0 | 0 | 1 |

- Tárgyak: 24 áll, mind két helyről látott irányból (oszlop 3, lámpa 3, törzs 4, pad 3, bokor 3, kuka 2, hinta 2, egyéb 4). Egy helyről látott, ezért törölt: 4 (láda 1, törzs 3).
- Megépítve a fotók alapján: a teraszok zúzottköve, zöld léckerítések, folyóparti korlát, „Üdvözlünk a teraszunkon” keret asztalokkal és kerékpártartó ívekkel, csukott napernyők, átlátszó kupola két Dreher hordóasztallal, Party Cocktail pult sátorral, ITAL KIADÁS csíkos tető pultokkal, Party Sörkert feliratok, gurulós konténer, nádfonat paravánok, láncos oszlopok, deszkák (SUP), kapszulás játékautomaták, könyves oszlop, fehér favédő tábla. **Ezeknek a kódban megépített elemeknek nincs gépi bizonyíték-rekordjuk**, helyüket többnyire egy-két panorámáról olvastam le (±1 m).
- **Visszatartott ötöd a szakaszon** (találat/mulasztás): oszlop 7/0 (0,13 m), lámpa 6/1 (0,48 m), pad 0/3, kuka 0/4, tábla 0/1. Az egész sávon: oszlop 30/32, lámpa 7/1, pad 2/24, kuka 1/14, tábla 0/2, kerékpártartó 0/2, akna 0/7.
- **Ami a lapokon még eltér:** a lombkorona tele van (a fotók lombtalanok); a sátrak lapos tetők, díszcsík, füzér, asztalok és egymásra rakott padok nélkül; a nyugati sátor előtti automata, a partra vezető beton lejáró és lépcső hiányzik; a Lido kertje vázlatos; a kék adagoló a 744,-463-as novemberi képen nem látszik, a decemberieken igen.
- **Próbák:** physical, part, doors, steer, outside, tracks, orbit, startup rendben.

**Fák gépi keresése és a képsorok összeigazítása (2026-12-26).** `tools/part-see.py`: OWLv2 a 473 őszi, téli és áprilisi panorámán, 20-féle tárgy; `tools/part-spots.py`: helyek több irányból, a képek ötöde félretéve. Törzs: 117 hely, a félretett képek 27%-a látja (véletlen: 13%); kuka 41% (15%); tábla 41% (25%); oszlop 35% (27%). Csak jelöltlistának jó, elhelyezésre nem. Próba: a képsorok 80 m-es darabjainak saját eltolása közös oszlopokból; a félretett képeken rontott (0,3 m-en belül 34% eltolás nélkül, 20–28% eltolással), elvetve. Az elcsúszás tehát a saját, egy fotóról becsült jelöléseké. Ellenőrzés mostantól: `tools/part-over.py` a jelöléseket a fotóra vetíti.

## 62. Szánkó a babakocsi helyett (2026-12-25)

- **Kérés:** babakocsi helyett szánkóval közlekedés. A babakocsi mód kikerült; a szánkó (ródli: két hajlított fatalp vassal, léces ülés, húzókötél) a helyén van (második gomb, 2-es billentyű). A tárolt „babakocsi” beállítás nem rontja el az indulást: biciklivel indul. A módgomboknak a játékban nincs ikonja, ezért a szánkónak sincs.
- **Tél:** ha más évszakban választják, a játék télre vált, és kiírja. Szánkón B-vel lehet évszakot váltani: hó nélkül a szánkó csikorog, és alig mozdul.
- **Mozgás:** a lejtőn a valódi talaj dőlése viszi; havon messzire csúszik, taposott úton kevésbé, a latyakos úttesten sokkal kevésbé. W: lábbal lökés (Shift: erősebben), S: fék sarokkal (álló helyzetben lassan hátratol), A/D: lábbal kormányzás, állva helyben fordul.
- **Mért sebességek** (`tests/sled.mjs`, a legjobb irányban, billentyű nélkül):

| Hol | Sebesség | Megjegyzés |
|---|---|---|
| Nagy domb (-150,-85; 3,3 m) | 6,5 m/s (23 km/h) | 23 m-t csúszik |
| Kis domb (6,-98; 1,5 m) | 4,7 m/s (17 km/h) | 14 m-t csúszik |
| Sík, W | 1,8 m/s | |
| Sík, W + Shift | 2,8 m/s | |
| Sík, 5 m/s-ról elengedve | | 30 m-t csúszik |
| Fék 5 m/s-ról | | 1,2 s |
| Dombra fel, W | leglassabban 0,7-0,8 m/s | 16 m legfeljebb 15 s; minden szabad irányból feljut |
| Hó nélkül, W | 0,36 m/s | a dombon nem indul el magától |

  A felső korlát 9 m/s; a két dombon nem éri el.
- **Nyom:** két keskeny sáv a két talp alatt, fékezéskor mellettük a két sarok nyoma.
- **Zúzós mód (G):** a szánkó nem sérül; a négy jármű változatlan.
- **Talált hiba, a talajháló:** a rajzolt talaj rácspontjai a két dombnál 10 m-re vannak egymástól, ezért a kirajzolt felszín a számítottól legfeljebb 0,8 m-rel feljebb, illetve 1,0 m-rel (nagy domb), 0,6 m-rel (kis domb) lejjebb van. Emiatt a talpak a hó alatt voltak, és a dombon egyik jármű keréknyoma sem látszott. A szánkó és a nyomok most a rajzolt háromszögekre kerülnek (`drawn()`, `src/ground.js`). **Nyitott:** a gyalogos, a többi jármű és a dombon álló tárgyak továbbra is a számított magasságon vannak, tehát ott süllyedhetnek vagy lebeghetnek. A javítás a talajháló sűrítése a dombok körül.
- **Ellenőrzés, rendben:** sled, startup (a tárolt szánkóval és babakocsival is, leghosszabb képkocka 17 ms), modes, steer, crash, outside, orbit, tracks, seasons, mirrors, toy, spawn (szánkó), physical (kilépési kód 0).
- **Nem ellenőrizve:** telefonon (érintőgombok, képarány); a hangok (suhogás, csikorgás, csengettyű) füllel; a taposott út és a latyakos úttest csúszása külön mérve; `photo.mjs`, `surface.mjs`, `compare.py`, `release-check.sh`.

## 63. A dombok kirajzolt talaja (2026-12-25)

- A szánkó mutatta meg: a talajháló a lemért talpvonalú dombokon (`mounds`) 10 m-es rácson állt, ezért a kirajzolt felszín akár 1 m-rel eltért a `height()` értékétől, amin minden tárgy és jármű áll. Ami ott állt, besüllyedt vagy lebegett, és a domb teteje le volt vágva.
- Új szabály a `tests/physical.mjs`-ben: „rajzolt talaj elter”, 1,7 m-es ráccsal az egész telepen, 15 cm fölött hiba. Első futás: 763 pont. A háló a dombok körül 2 m-es lett: 0 pont, a legnagyobb eltérés 0,13 m (6, -91).

### 61. folytatás: fatörzsek a panorámákról, z -640 … -430 (2026-12-26)
- A régi fajelek helyett: törzsirányok a 8. és 4. decemberi panorámákról (`tools/part-trunks.txt`), keresztezve (`tools/part-trunks.py`); egy fa legalább két, egymástól távoli helyről. 44 törzs (35 legalább 3 helyről, 9 kettőről) és a szíves táblát hordó vékony fa. Két véletlen keresztezést kivettünk (749,7,-476,8; 750,2,-465,3).
- Magasság és koronaszélesség a fotón mért szögből (`tools/part-tops.txt`), egy képkivágásból, kb. ±15%; a képből kilógó nyárfáké becslés. A dőlés 12° és keleti iránya becslés, nem mérés. A villás törzs két külön törzs.
- Javítva: két hinta iránya 90°-kal és a közelebbi színe (barna, szürke rúd, piros korongok); egy oszlop, egy tábla, egy lámpa 0,7–1,2 m-rel. Megépítve: betonlépcső és sólya a partra, felfordított csónak, ételautomata; három ritka bozótfolt. A kódba írt szerkezetek forrásai: `tools/part-records.json`.
- Ellenőrzés: rárajzolt képek (`tools/part-over.py`) és játék/fotó párok. Nem teljes: a sétány nyugati oldalán z -620 … -545 között a nyárfaliget törzseinek nagy része hiányzik; 25 m-en belül nincs igazolva, hogy minden 10 cm-nél vastagabb törzs megvan. A sárga jelek közül 35-öt néztünk két-két fotón.

### 61. folytatás: part, oszlopok, liget, faalakok, táblák, z -430 … -330 (2026-12-26)
- **Partprofil a sólyánál** (z -485 … -425): a talaj már a sétány szélétől esik (`SLIP`, `src/terrain.js`), a víz szélének (-8°), a sólya végének (-10°) és a csónaknak (-12,5°) a látószögéből, egy panorámáról; a homok itt d=17 m-ig ér. A homok, a sólya és a csónak látszik a sétányról. **Máshol a profil nem változott**: 9 törzstalp (mind z -606 körül) alapján a régi profil hibája RMS 0,72 m; a kipróbált új 0,67 m volt, nem vettük át. Szelvényenkénti mérés 20-40 m-enként nincs, kihagyott pontos ellenőrzés nincs.
- Oszlopok és sétány menti lámpák két-három panorámáról újramérve (`tools/part-fixed.json`); a (745,9,-452) oszlop 0,5 m-t mozdult.
- Nyárfaliget (z -600 … -582): 6 új törzs, a világos nyárak fehérek és dőlnek. Nem teljes.
- A vastag (>0,5 m) törzsek 2,4-3,6 m-en két-három görbe vázágra oszlanak (`fork1`, `fork2`). A csonkolt koronák alakja nincs külön.
- A táblákon tömbökben a tartalom (térkép, kép, szövegsorok).
- **z -430 … -330**: 14 törzs (13 legalább 3 helyről); 15 egyéb jelet néztünk két fotón: 5 a helyén (ebből 4 csak az egyiken látszik), 6 mozgatva, 2 törölve, 1 négy gurulós kukára cserélve, 1 nem dőlt el (pad 731,7,-400,2). Hozzáadva: téglaszegély köteles oszlopokkal, tujasövény, menütábla, türkiz oszlopsor, pavilon, egy ritka bozótfolt.

### 61. folytatás: a z -430 … -330 szakasz újraépítése (2026-12-26)
- **Lido-ház** (`lido()`, `src/part.js`): magas, íves ablakos csarnok, két meredek oromfal türkiz deszkákkal, sötét tetejű tornác, a nyugati alacsony szárny, két felállított csónak. Az ablakszélek két panorámáról; a magasságok kb. ±0,5 m (eresz 5,4 m, gerinc 9,2–9,4 m). Az oromfal felirata egyik képen sem olvasható.
- **Kert**: virágágyások terméskőből, bennük fenyő (`cedar`; egy gyűrű a fotókon üres), téglaszegély, fehér golyós és türkiz oszlopok kötéllel, kavics, nyírt tuják lombbal, padok, fehér keret, becsukott napernyő, kerékpártároló, zászlórudak, ciprusok. Cukorkaárus jármű, pavilon (a helyére téve), lámpák, sötét paraván.
- **Csillag csónakház** és a CSÓNAKHÁZ homlokzata (`boathouse()`, `csonakhaz()`); egy dőlt, sötét törzsű fűzfa (`willow2`) a két régi jel helyett.
- **Parti fák** z -415 … -328: tőből induló törzsek dőléssel és vastagsággal (`tools/part-stems.json`), egy panorámáról, a távolság a tő lehajlásszögéből, ±2 m. A korábbi, 2–6 helyről keresztezett, vékony, átlagosan néhány méterrel kijjebb álló jelek helyén; hogy az új helyek pontosabbak, csak a képpárok mutatják, mérés nem.
- **Talaj** szakaszonként (`PATCHES`): burkolt udvar, letaposott föld, kavics, homokpálya, deszkaburkolat, betonlapos gyalogút a tornáchoz.
- **Háttér** 60 m-en belül nyugatra: a Ragazzi feliratos acélváza és kétszintes része, kordon, fehér konténer, kék kerítés.
- **Sorszámlálás**, 56 sor, mindegyik két panorámán nézve: 39 a helyén (egy részük csak az egyik képen látszik), 8 mozgatva, 5 törölve (kettőzés vagy bokor), 4 nem igazolható (3 zászlórúd, 1 vékony fiatal fa). Hozzáadva: 1 virágágyás fával, 1 dőlt platán, 1 bokor.
- Nem ellenőrzött: a kamerák iránya a 4. decemberi képeken 10°-ig eltérhet; a panorámák dőlését a túlpart vízvonalából vettük le.


### 61. folytatás: törzsalakok, majd z -330 … -230 (2026-12-26)

- **Törzsalakok**: egy törzs 2–4 leolvasott ponton (tő, hajlás, villa, csúcs) megy át (`tools/part-shapes.txt` → `tools/part-shapes.py`), a közös tő egy vaskos alap. Fűzfa lelógó vesszőkkel kb. 2 m-ig; csupasz tősarj- és alacsony lombos bokrok, sűrű fiatal törzsek.
- **A sétány vízszintes keresztben** z -420 … -240 között (`squeeze()` a `terrain.js`-ben; új szabály: `tests/part.mjs` „the walk is level”). A sörkert terasza a kerítésig sík.
- **z -330 … -230**: Csónakház (vászonponyvás emelet, nyitott fa terasz, oromfal felirattal, terméskő fal púpokkal, napernyők, tábla), a padelklub kovácsoltvas kerítése kőpillérekkel és tábláival, mögötte fenyők, előtte fiatal platánok; Orange Garden (játéktábla, ernyők, sárga ház), két büfé, a fehér büfé betonládákkal; a terasz cölöpkerítése, pavilonjai, ládái, karcsú lámpakarói, égősora, sötét faoszlop; 5 villanyoszlop, 3 zöld kuka, kőpad, 2 kis tábla.
- **Detektorjelöltek** z -330 … -230 (a jelöléseinkkel nem fedett): 61 oszlop, 30 tábla, 7 kuka, 0 pad; mind megnézve képkivágáson. Oszlop: a valódiak beépítve (a kukás villanyoszlopok, a terasz karói és sötét oszlopa); a többi törzs, cölöp, ernyőrúd vagy üres hely; ami hiányzik, a `hianyzik.md`-ben. Tábla: a padelklub, a Csónakház és az Orange táblái beépítve, a többi ugyanezek ismétlése vagy üres. Kuka: a zöld oszlopkukák beépítve, a hátsó udvar fekete konténerei hiányoznak.
- **Partprofil**: a túlsó és az innenső vízvonal lehajlásszögéből a kamera a víz felett 2,9 m (-329), 3,2 m (-319), 3,2 m (-301), 4,7 m (-264, sólya); a modellben 4,0 m. A vízszintet nem változtattuk (globális érték, a korábbi becslés ±0,7 m); nyitott.
- **„none” bizonyítékú tárgyak**: 118 → 105; z -430 … -230 között 0 (ami maradt ott 5 jel, a decemberi panorámák nem igazolták: törölve). A többi 105 ezen a szakaszon kívül van, nem néztük.
- **Gyenge**: a homlokzatok méretei egy-egy panorámáról (±0,5 m), nem két nézetből mérve; az őszi koronák a parton sűrűbbek és sárgábbak a fotónál (a fotók decemberiek); télen a föld egyszínű szürke; a bokrok legyezőszerűek és nyáron is csupaszok; a „két képen” soronkénti ellenőrzés csak a páros lapokon látható sorokra történt meg.
- **Tesztek** az utolsó forrásmódosítás után: part, physical (0 hiba), startup, doors (317 ajtó, 0 elzárt), steer, outside, tracks, orbit mind rendben. A sávok rajzolási magassága a parton kb. 1 cm-rel nőtt, a talajháló z -240 … -190 között 1 m-es soros, x 690 … 750 között 1 m-es oszlopos.

### 61. folytatás: a YU grill, a csónakház fala, majd z -230 … -130 (2026-12-26)
- **Maradékok**: a csónakház fala terméskő hullámos tetővel és kerek pillérekkel; a YU grill három padja lapos mohás tetővel; az álló csónakok melletti faoszlop; a panorámákról olvasott parti törzsek koronája ritkább és barnább (csak a partsávon).
- **z -230 … -130 épületei**: piros-fehér büfé étlaptáblákkal; sötét kétormú fabódé (gerinc két nézetből, 5,2 és 5,8 m; eresz 3,4 m egy nézetből); halszálka-mintás Jancsi büfé tornáccal (egy panoráma, 708,-179); a turkiz villa két szintes verandája (egy-két nézet); a lakótömbök a térkép szerint, nem módosultak. Két térképi ház (340892430, 1051016886) törölve: a panorámákon nincs ott.
- **Egyebek**: parti terasz mért korláttal és lámpákkal, étterem-deszkaterasz, narancs kerítések lámpásokkal, fehér fal nyírt bokrokkal, zászlórudak, kukák, szemétgyűjtők, mobil vécék, kávézó napernyői és tornáca, kamerás árboc, oszlopok, táblák, homokpálya, sárga betonlapok, bozótok, a fenyő a helyére (679,6,-136,4). A sétány keresztben vízszintes z -130-ig.
- **Jelöltek**: 180 (oszlop, tábla, kuka, pad, doboz); 46 beépített dologhoz esik 2 m-en belül, 134 elvetve, mind egyenként: `tools/part-disposition.json` → `candidates`. Az elvetés okát képkivágásról, csoportszabállyal írtuk be, nem egyenként megfogalmazva.
- **„none” tárgyak** a szakaszon: 18 kivágva; 13 törölve, 1 áthelyezve (fenyő), 4 megtartva (2 bokor, 2 fa a villa előtt); ezen felül 1 lámpa törölve, amely a kerítés kis lámpása volt, és a terasz lámpái újra leolvasva.
- **Sorszámlálás**: 73 sor két panorámáról (`lines`): 51 mindkét képen rendben; 18-nél egy kép takart, elfordult vagy gyenge; 4 törölve (kettőzött Jancsi-tábla a tornácnál, két kettőzött oszlop, egy kettőzött bokor).
- **Gyenge**: homlokzatméretek ±0,5 m; a sötét bódé díszei és a villa oromzata egyszerűsített; a büfé folyóparti végéről a játék jóval üresebb a fotónál; a koronák még mindig tömöttebbek a decemberi képeknél; a jelöltek elvetési oka szabály szerinti.
- **Tájolás**: az irányjelző nyíl tükörképben állt, javítva. A 710,-174-es (11-17-i) panoráma tájolása kb. 90°-kal el van fordulva; az ottani páros képek nem hasonlíthatók.
- **Tesztek** az utolsó forrásmódosítás után: part, physical (0 hiba), startup (100 ms fölött 0 képkocka), doors (317 ajtó, 0 elzárt), steer, outside, tracks, orbit rendben. Az őszi és téli páros lapok a nyíl javítása előtt készültek, a folyó felőli őszi lap (-227 … -179) utána újra.


### 61. folytatás: a sörkert, a jachtszerviz udvara és a sólya, z -130 … -30 (2026-12-26)
- **Maradékok**: a boróka, a cserjeágy, a gallyrakás és a ládák növényei lombot kaptak pöttyfelhő helyett. A villa (708,-186): a tető szürke, a veranda fölötti kis faragott oromzat a fotón türkiz, mindkettő így.
- **Épületek**: a fehér büféház sötét cseréptetővel, kereszttetős oromzattal, két fekete keretes redőnnyel (a térkép 340892431 alaprajzán; a homlokzat két panorámáról, ±0,5 m); emeletes fehér irodakonténer a fal mögött.
- **Udvar**: a lazac színű fal 1,36 m (1,75 helyett), a zöld kapu a falban a betonbehajtó fölött (eddig 2 m-rel mögötte állt, a fal elzárta), transzparensek és táblák feliratokkal, két fehér hajó állványon, két sötét tuja.
- **Egyebek**: öt sörpad-garnitúra a fehér kavicson (a zöld parkpadok helyén), a sétány menti alacsony bokrok, faoszlopok vezetékkel (kettőn lámpa), sárga tiltótábla, kuka, fehér oszlopka, piros tűzcsap, kamerás árboc napelemmel, táblás oszlop („MAK SZERVIZ”, „Csillag Öböl 300 méter”, házirend), betonlapos ösvény a gyepen, homokpálya, avar.
- **Fák**: 10 törzs alakja és 17 bokor panorámákról (`tools/part-shapes.txt`), ±2 m.
- **Járhatóság**: a sétány keresztben vízszintes z -420 … -30 között (eddig -130-ig).
- **Jelöltek** (z -130 … -30): 25; 16 beépített dologhoz esik, 9 elvetve, mind saját indokkal (`tools/part-disposition.json`).
- **„none” tárgyak**: 16; 15 törölve, 1 megtartva (bokor, 717,-66); ezen felül törölve egy téves nyírfa (valójában visszanyesett sötét törzs, alakkal beépítve), a kapu melletti kuka és a megkettőzött oszlopok.
- **Sorszámlálás** (`lines2`): 53 sor két panorámáról: 43 mindkét képen rendben, 9 csak egyiken, 1 törölve (kuka). Lámpa a két bozótbeli oszlopon: innen derült ki, beépítve.
- **Utolsó javítások**: a konténer a térkép 340892450 épületének alaprajzára került (a térképi nyeregtetős doboz helyett); a falnál a betonoszlop helyett faoszlop; a kaputól északra támasztott lámpás faoszlop és transzparens; a betonrámpa szélesebb; a tuják alja kitöltve.
- **Tesztek** az utolsó forrásmódosítás után: part, physical (0 hiba), bank (minden utca nyitva, 48/48 hely a vízig), startup (100 ms fölött 0), doors (317 ajtó, 0 elzárt), steer, outside, tracks, orbit rendben. Az őszi és téli páros lapok (9 hely, mindkét irány) a végső forrásból készültek, mind megnézve.
- **Gyenge**: a fal mögötti konténer és hajók helye egy-egy képről, ±3 m; a transzparensek rajza csak felirat; a feliratok egy része olvashatatlan, a tartalmuk rövidítve; a ház a fotón krémszínűbb; a gyep ősszel zöldebb a fotónál; a sólya lejtése a sétányról alig látszik (a part éle takarja); a parti bozót szabályos vesszőcsokrokból áll, ritkább a fotónál; a kapu a legfrissebb képek szerint zárva (10-27-én nyitva volt).


### 61. folytatás: a PITA bódé és a köz torkolata, z -30 … 80 (2026-12-26)
- **Maradékok**: a sólya egyetlen síkként fut a vízig, mért profillal (JS és shader egyezik), a stég a végén; a z -130 … -80 bozót sűrűbb, barna, száraz levelekkel; a büféház körüli borostyános fák és sötét fenyők beépítve.
- **Épületek**: a SZITTYA PITA bódé a panorámákról (a térkép alaprajza 6 m-rel északabbra volt): gerendafal, ajtó, menütábla, oromfelirat, tornác piros oszlopon, fehér kemence, betonperem és járólapok. A hosszú fehér ház ablakai és erkélye.
- **A köz torkolata**: betonoszlop, két faoszlop behajtani tilos táblával és utcanévvel, kék kútoszlop; az Aelia Sabina köz autóval nyitva.
- **Egyebek**: kuka és oszlopcsonk, lámpaoszlop támasztékkal, folyami jelzőtáblák hátulról, villás holt törzs, kidőlt törzsek, rozsdás bak, fedlap, zöld kapufutball-keret, betonalap, borostyános oszlop, rozsdás és fehér kapu, vezetékek; a motorcsónaktelep táblája 6 m-rel közelebb, ahol három sugár metszi.
- **Fák**: 16 törzs alakja és 58 bokor z -30 … 90 között (`tools/part-shapes.txt`), ±2 m; a bokrok és néhány törzs távolságát egy képről, kézzel adtam meg.
- **Járhatóság**: a sétány keresztben vízszintes z -420 … 80 között (eddig -30-ig); bank.mjs: minden utca nyitva, 48/48 hely a vízig.
- **Jelöltek** (z -30 … 80): 53; 28 beépített dologhoz esik, 25 elvetve, mind saját indokkal.
- **Törölt tárgyak**: az egy képről olvasott parti bokrok és egyenes törzsek (helyettük mért bozót és alak), egy szomorúfűz, amely a decemberi képen nincs, két tábla, egy kuka.
- **Sorszámlálás** (`lines3`): 64 sor két panorámáról; ebből derült ki a kettőzött kis tábla (törölve). Több sornál az egyik kép takart vagy messziről való.
- **Gyenge**: a parti bozót ritkább és egyenesebb szálú a fotónál; a kerítésen túli rét fái hiányoznak, ezért a nyugati oldal a fotónál jóval üresebb; az őszi lombszín sárgább, mint a decemberi képeken; a bódé helye ±1 m; a bódé mögötti nádkerítés ritka léckerítés.

### 61. folytatás 2: keresztezett távolságok és a nyugati fasáv, z -45 … 90 (2026-12-29)
- **Kézzel megadott távolság helyett keresztezés** (`tools/part-match.py`, a második irány a `tools/part-shapes.txt` „X” soraiban; `tests/part.mjs` ellenőrzi, hogy minden törzs és bokor megmondja, hogyan került a helyére). z -30 … 90: 16 törzsből 11 keresztezett, 4 „egy kép” (p34d, q13a, q13b, w13a: a tövük látszik), 1 törölve (q37b: a töve a kuka mögött). 58 bokorból 7 keresztezett, 51 „egy kép”, a lehetséges szakaszával (a sűrű bozótban a második képen ugyanaz a tő nem azonosítható). A 18 keresztezett elmozdulása: medián 1,6 m, legnagyobb 3,9 m.
- **Nyugati fasáv** (`tools/part-belt-look.py`, `tools/part-belt.txt`, `tools/part-belt.py`): 18 fa legalább két, a legtöbb három panoráma irányából: a nyársnyárak sora (x 678–680, z 65–75), két távoli nyárfa, a nagy fehér nyár a bódé mögött, egy borostyános magas fa (663,33), barna fűz, további törzsek. A kerítés menti folytonos bozót 4 szakasz (37 csomó, „szakasz” bizonyítékkal). Öt egy képről olvasott törzs helyére ezek kerültek, egy bizonyíték nélküli törölve.
- **Egyéb**: az utánfutós hajó törölve (csak a 12-08-i képeken áll, 11-17-én nincs); a bódé mögött zárt, sötét deszka-/nádkerítés; a rozsdás kapu alsó lemeze szürke; a nyugati lombkoronák barnák és ritkák; az (675,76) lámpás faoszlop valójában (677,87) (három panoráma metszi).
- **Tesztek** a végső forráson: part, physical (0 hiba), bank, startup, doors, steer, outside, tracks, orbit rendben. Őszi és téli lapok z -30 … 78 között 12 m-enként, mindkét irány (`tools/part-sheet.mjs`), mind megnézve.
- **Gyenge**: a köz déli oldalának magas, sötét fái (z -14 … -10, az Aelia Sabina köz 12 m-es sávja) és a fal mögötti udvar fái hiányoznak, ezért z -30 … -6 között nyugat felé még messze látni; a fasáv a fotónál ritkább, a távoli nyársor nagy része hiányzik; a koronák a decemberi képeknél tömöttebbek; a fák magassága ±3 m.


### 61. folytatás 3: maradékok a köznél, a kapufutball-keret, a part és a távoli fasor (2026-12-29)
- **A köz torkolata**: két borostyános oszlop (681,8,-12,3 nyárfa és 684,2,-12,9 törzs, három-három irányból). A torkolat oszlopai, táblája és kék kútja kétszer álltak (az utca fájlja és a part is megépítette); a parti példány törölve, `tests/part.mjs` számolja (5 oszlop). A nyugati zártság ellenőrzése z -30-tól (a köz -24 … -14 között nyitott, a fotókon is).
- **Kapufutball-keret**: a két oszlop hat panoráma irányából és a tövek távolságából illesztve (`tools/part-frame.py`): (686,2, 30,8) és (686,5, 29,4), 1,4 m széles, a kerítés előtt (eddig mögötte, 3 m szélesen, x 683-on). Nem 4–6 m-rel északabbra, ahogy egy iránypárból gondoltam: kb. 3 m-rel keletebbre és 1,4 m-rel északabbra. A z 37–39-es két panoráma iránya csak 10–20° tájolási hibával illeszkedik.
- **Part z 18–45**: négy panorámából keresztezve (`tools/part-cross.py`, maradék < 1,3°): egy 4,5 m-es csonka holt törzs (700,8, 21,8), egy egyenes fa (700,0, 23,4; ez volt a q13c, 2,5 m-rel kijjebb) és a görbe törzsű (700,2, 26,2). A nagy törzsön (q37a) a hántolt folt lyukakkal, mellette a kidőlt tuskó (egy fotó). A sűrűség z 31–65 között megvolt (egy fotós csupasz bokrok); a fotók a z 37–39-es panorámákon nem egyeznek egymással (GPS ±4 m).
- **Távoli sárga–piros fasor nyugat felé** (692,40 és 692,90 az 270): nem a part fái, hanem a lakótelep és a Nánási út közének fái x 150–500-on (240–490 m-re); őszi színüket a `src/nature.js` `FALL` palettája adja (minden `fall`/`col` nélküli, x ≤ 510 fa). A partról nem módosítva.

### 61. folytatás 4: a part z 80–180, mindkét oldal (2026-12-29)
Tizenkét december 8-i panoráma „kiterített" képe; a helyeket és a panorámák tájolását együtt illesztettem (`tools/part-walk.json`, `python tools/part-cross.py tools/part-walk.json`).

| jelölt | hely (x, z) | panoráma | eredmény |
|---|---|---|---|
| nagy dőlt fekete nyár a nyugati szélen | 676,7, 120,5 | 9 | megvolt; két másolata (675,4, 123,3 és a `c` 671,9, 118,8) törölve |
| borostyános oszlop a ház sarkánál | 670,8, 107,2 | 4 | megépítve |
| borostyános oszlop a kertben | 673,4, 122,1 | 5 (maradék 9°-ig) | megépítve |
| két csupasz törzs a kertben | 667,7, 123,9; 668,3, 119,7 | 4; 3 | megépítve; a régi 668,8, 127,1 törölve |
| fa a vízparton | 689,7, 94,9 | 3 | megépítve |
| füzek a parti homoknál | 693,6, 107,2; 690,3, 105,4 | 4; 2 | megépítve |
| fiatal fák a víz felől | 689,3, 123,5; 694,4, 133,5; 689,6, 136,2; 680,5, 144,4 | 2–2 | megépítve |
| két fehér nyár | 676,2, 160,2; 675,0, 162,0 | 3; 3 (4,7°) | megépítve |
| borostyános nyárcsoport | 658,3, 151,8 | 6 | megépítve |
| nagy fűz z 191-nél | 662,1, 190,9 | 3 | megépítve |
| fa oszlopok lámpával | 684,5, 119,5; 669,8, 142,5; 678,8, 148,4; 673,9, 172,9 | 4; 3; 4; 2 | megépítve; a szürke betonoszlopok (`u`, 6 db, egy a 88-as ház oszlopának másolata) és két `p` törölve |
| aknafedlapok, két szürke szekrény, csőkorlát | 663–667, 155–161 | 4 (szekrények) | megépítve; a fedlapok és a korlát ±1,5 m |
| fakapu átlós merevítővel | 658, 176,8–180 | 2 | megépítve |
| farönkök a réten | 654,6, 169,9 | 3 | megépítve |
| bozót sávban (víz: 6, nyugat: 2) | `tools/part-shapes.txt` H | sáv | megépítve |
| borostyános oszlop z 143 (661,9, 142,9) | – | 3, maradék 12° | **elvetve** |
| lámpaoszlop 656,9, 184,0 | – | 3 | nincs megépítve (a szakaszon kívül) |

A sétány z 180-ig vízszintes (`src/terrain.js` SQ; `tests/part.mjs` z -420…180: 960 pontból 0 tér el 15 cm-nél jobban).

**Tesztek a végleges forráson** (z 80–180 után): part, physical, bank, startup, doors, steer, outside, tracks, orbit – mind 0-s kilépés. Őszi és téli lapok z -30…180, 12 méterenként, mindkét oldal (`tests/out/part/`), mind átnézve. **Ami a lapokon még eltér:** a víz felőli oldal z 84–120 és 160–175 ritkább a fotóknál, a parti füzek dőlt törzsei egyenesek, a két fehér nyár csak két szál (a fotón soktörzsű csokor); a nyugati oldal négyemeletes háza sötét tömb.

### 61. folytatás 5: a z 80–180 javítólistája, majd z 180–282 (2026-12-29)
**Javítások (z 80–180):** sűrű vesszős sáv a víz felől z 84–172 (a lejáró a füzeknél nyitva); a két fűz a fényképről körberajzolva; a sok szálú fehér nyár (676, 161) szálanként; bozót az oszlop körül (669, 174) és ösvény mellette; barna lomb a sávban; a gép rakta bokrok a sétány és a víz között törölve (26 bizonyíték nélküli észlelés és a véletlen bokrai; `tests/part.mjs`); a csupasz homok télen havas (a `src/season.js` a földtől 20 cm-en belüli felületet letaposott latyaknak vette); a hántolt törzs hat panorámából 696,8, 29,7-re; a kapufutball-keret sötétzöld, 2,05 m, 684,5-nél; a z 110–135 nyugati ház nem fekete (a `tools/part-read.mjs` egy sötétbarna tömbnek olvasta), fehér, fatáblás, loggiás, garázsajtós.

**Új szakasz (z 180–282), a december 8-i panorámákról:**
| jelölt | hely (x, z) | bizonyíték | eredmény |
|---|---|---|---|
| lámpás faoszlopok | 656,9, 184,0; 669,1, 213,7; 666,6, 243,7; 660,2, 250,1 | 3; 5; 3; 2 irány (maradék 1° alatt) | megépítve |
| vízparti törzsek | `tools/part-shapes.txt` b1…b6, w1, w2 | 32 alak: 3 keresztezett, 29 egy képről (távolság sík talajjal, ±3 m) | megépítve |
| vesszős sávok a vízen | z 182–212, 258–279 | szakasz (35 csomó) | megépítve |
| fűrészelt cölöpök | 670,0, 197,6; 664,8, 223,9; 663,9, 229,5; 664,6, 232,8; 664,7, 236,9 | egy kép | megépítve |
| burkolt lejáró | 658–669, 255–257 | egy kép | megépítve (a z 218-asat a térkép gyalogútja adja) |
| deszkakerítés téglalábazaton, lépcsővel | x 646,5, z 226–243 | 3 panoráma, a vonal x-e ±2 m | megépítve |
| dőlt hántolt platán | 651,8, 243,1 | keresztezett (2) | megépítve |
| farönkök | 657,6, 195,2 | egy irány | megépítve |
| MOLO keleti vége | 627, 244–256 | 2 panoráma | garázsajtók, felirat, üvegsávok |

**Fajtahiba:** a térkép három háza (a MOLO tömb) kétszer állt: a lakótelepi ház (kontyolt tető) a megolvasott MOLO fölött. `src/buildings.js` most kihagyja, amit a part rajzol; `tests/part.mjs` számolja (3, ebből 0 kétszer).
A vízszintes sétány z 282-ig tart (280-ig mérve: előtte 1128 pontból 20 tért el 15 cm-nél jobban, most 0).
A z 202–226, x < 660 sávot (Marcus Aurelius köz) nem építettem: a sárga ház rózsaszín útja, lépcsője, borókái, a nagy nyár (649,6, 217,9).

**Ami a lapokon még eltér:** z 188 és 255–275 a víz felől ritkább a fotónál (z 188-nál csak vessző, a fehér törzsű és a leveles fa hiányzik); a lombkorona tömörebb, mint a csupasz ágak; a MOLO előtti burkolt tér, a díszcserjék és a sétány menti utak hiányoznak; a sétány z 240–280 burkolata nem nézve.

### 61. folytatás 6: a nyugati oldal, a bozót szakaszonként, a decemberi lombok, z 280 … 410 (2026-12-29)
**Nyugati oldal (z 80–280, új fájlok: `src/west.js`, `src/part-west.json`):** a fehér ház oromfala előtti repedt betonudvar és fehér rácskapuk, kétajtós földszint; a négyemeletes ház kertje (két burkolt út, nyírt cserjék, sövények); MOLO előtti kockakő tér, utak, szegélyek, kúszócserjék; a sárga ház rózsaszín útja, borókái, kapuoszlopai, visszaugró felső emelete pergolával, az északi oldal galériái; a két oszlopos nyár; a rét mögötti zárt fasor, a lucfenyő és a barna platán (három panorámáról keresztezve), a félhengeres sátor; a sok törzsű csupasz bokor.

**Bozót (B):** `tools/part-brush.py` a 219-ből 217 szakaszcsomót mér a legközelebbi panorámán (magasság 2,0–5,0 m, medián 4,2; 154-nél magányos magas szálak; sűrűség, szín). Két csomó a vízhez vivő útról lekerült. A (668,188) fehér törzsű nyár és sötét leveles fa, valamint a (654,260)–(651,272) vékony törzsei egy-egy képről.

**Decemberi lombok (C):** a parti fák levéllapjai 2,05 → 1,15 m (oszlopos nyár 1,7 → 1,1), őszi ritkítás 0,76 → 0,84, több gally. Képidő a `tests/part.mjs` nyolc pontján előtte és utána 16,7 ms (a képernyő órajele, ennél finomabban nem mérhető). Háromszög a (660,230) pontnál a kör előtt 11,47 M, utána kb. 14,2 M: a nyugati oldal új növényzete drágább lett, nem olcsóbb.

**z 280–410:** az árvízi töltés az ösvény mellett (kb. 2 m, z 298–399), rajta fehér nyarak; a csomópont fala és zöld kerítése; a nyírott sövény z 327–372 és mögötte a nagy fák; a fűz; a tujasövény betonszegélyen z 377–400; a lucfenyő; a borostyános öreg fa a végén.

**Fajtahibák és szabályuk (`tests/part.mjs`):** (1) a sétánytól nyugatra nyílt kilátás, ahol a fotó zárt (z -30 … 404; két szakasz igazoltan nyitott); (2) a vízhez vivő, fotón látott út nem lehet elzárva (3 út, 92 pont; előtte 2 pont zárva, a z 97-es kavicsos útat a bozót zárta); (3) utcafájl nem építhet házat oda, ahová a part rajzol (8-ból 1 volt: a sárga ház a Marcus Aurelius köznél kétszer állt, a köz fájljából a ház, a téglaút, a kapu és a borókák törölve); (4) a sétány vízszintes z 405-ig. Télen a nyugati oldal lombhullató lombja eltűnik.

**Ami a lapokon még eltér (z 80–410, ősz és tél, 12 m-enként, mindkét oldal):** (661,224) a köz fájljának nagy sötét bokorgömbje a fotón nincs; z 92 és 116–164 a víz felől a vesszős sáv tömörebb és egyenletesebb a fotónál; z 248–260 MOLO felé a terasz emeletei, a téglalábazat mintája és a díszcserjék formája egyszerű; z 296 a csomópont szigete a fával hiányzik; z 308 a fenyő durva, alacsonyan lombos; z 320–374 a nyírott sövény egyöntetű és sötét; a ciprussövény csúcsai kúpok; a töltés oldala sima, kevés rajta a növény; a fűz leveles télen is eltűnik, de a törzse vaskos; a falfirkák nincsenek.

### Rajzolási teher (2026-12-29)
- A parti bozót egyetlen, 715 m hosszú, 2,1 millió háromszöges tömb volt, a telep bármely pontján rajzolódott, az árnyékkal kétszer. `src/chunks.js` 64 m-es cellákra vágja a hosszú tömböket; a bozót 240 m-en (telefonon 150 m-en) túl nem rajzolódik.
- Mérés: `tests/load.mjs` (tíz hely, asztali és telefonos beállítás). Telefonos beállítás: előző kiadás 6,1–10,1 M, ez az ág előtte 7,4–12,2 M, utána 4,0–7,5 M háromszög. Betöltés kb. 1 s-mal lassabb. Hat nézet ősszel és télen: legfeljebb 0,1 % eltérő képpont. Valódi telefonon nem mérte senki.

### A kibővített fizikai ellenőrzés nullázása (2026-12-30)
A vizsgált terület x -500…800, z -640…430 lett; 119 hiba jött elő, most 0.
- **Szabálymódosítás (`offroad`):** a kavicssávok és előterek aszfaltnak vannak rajzolva, de nem járja őket autó. Az utcafájlok `offroad` mezőben sorolják fel őket; rajtuk az „oszlop/pad/kuka az úton” szabály nem szól, de térképi úttest szélességén belül továbbra is szól. Érintett: Nánási út kavicssávjai, a Marcus Aurelius köz két előtere, a Nánási út észak keleti padkája. Határérték nem változott.
- **Javított utak** (a tárgy a fotón a helyén van): a Terrasse, a Wellness, a Nánási köz és a Kadosa utcai behajtók vonala vagy szélessége; a töltésösvény a gyaloghíd vége előtt és a távvezeték-oszlop körül (az oszlopnál nincs fotó); a bicikliút a hídnál; a Kadosa utcai járda a kerítés elé; a Monostori út déli ága keskenyebb; a csukott kapunál (470; 101) a behajtó véget ér. Új mező: `partroads`.
- **Burkolat alájuk:** kavicsos parkolósávok a Nánási köz és a Nánási út északi autói alatt.
- **Fotó nélkül, a felismerés hibáján belül (kb. 0,5–2,6 m) járdaszélre tett táblaoszlopok** (`tools/things-hand.json`): a z < -400 északi sáv és a z 310…375 déli csomópont táblái. A hely nincs fotóval igazolva. A szélesség alapértékből igazított, fotó nélküli útpontok a 26,7…149; -481…-468 és a 281…283; 314…335 járdán: a mért törzs a térképi vonalon állt.
- A Monostori útnál az első körben a szabály kedvéért eltolt oszlop, kapuoszlopok, tábla vissza a mért helyükre; helyettük az út és a járda javult. A sorompó végtömbjének ütközőfajtája maradt „wall/fence”.

## 64. Rozgonyi Piroska utca (2026-12-30)

Fotókról épült (docs/utcak/rozgonyi-piroska.md). A part felé eső terep z < -520 alatt 160 m-re nyújtva (src/terrain.js, EASY): az esés nincs megmérve.

### Az ellenőrzések területe (2026-12-30)
- A `physical`, a `joins` és a `doors` is csak a régi telepet nézte (x < 460). Mindhárom az egész területet nézi: csatlakozás 7 a 632-ből, ajtó 327, elzárt 1, burkolt út nélkül 88. Az ajtók korábbi 122-es határa 89-re szigorodott.

### Autóval elzárt utak (2026-12-30)
- `src/geo.js` `SHUT`: ahol a fotón az akadály mellett autónak kevés a hely, az autó nem mehet át (Váci Mihály tér két betonládája, az Őrlő utcai járda). A Tóga utca két kőoszlopa az út közepére került (kb. 1,1 m-rel keletebbre), így mindkét oldalon kb. 0,9 m marad.
- Új tárgy: sötét faoszlop (-129.1, 216.1), három fotóról; a sugarak 0,8–1,5 m-en belül találkoznak, a járda széléhez igazítva.
- Nem nézi semmi: autóval a füvön át meg lehet-e kerülni a zárat.

## 65. Silvánus park-sétány (355. út) (2026-12-30)

Fotókról épült (docs/utcak/silvanus-park.md): 3 csőkorlát, játszótér-kerítés kapuval, 5 festett pad, fák egyenként. Az útcsatlakozás nélküli helyek 7 → 5. A képek GPS-e itt 15 m-t is téved. Nem futott: `tests/photo.mjs`, `tests/surface.mjs`, `tools/compare.py`.
- Rozgonyi Piroska utca, második kör: sűrű gesztenyelomb (`chestnut`, `sapling` fafajta), tojásdad bokrok, töredezett parkolóaszfalt 4 kátyúval. Hiányzik: aszfaltszél 6 takart szakaszon és s 201 után, virágzat.

## 66. Csatlakozás-, kősáv- és ajtómaradék (2026-12-30)

Csatlakozás 5 → 0, keresztben fekvő kősáv 3 → 1, elzárt ajtó 1 → 0 (burkolt út nélkül 88 maradt). Nem futott: `tests/photo.mjs`, `tests/surface.mjs`, `tools/compare.py`.
- **Szabálymódosítás (`tests/joins.mjs`):** a vizsgált pont legalább 2,5 m² szabad burkolaton legyen. A (-16,95), (6,-398), (-130,-303) „hibája” egy parkoló autó oldala és a burkolat széle közé szorult néhány rácscella volt; ott a fotó szerint nincs mit javítani. A limit 0.
- **Vízimalom sétány:** a kis fal visszaforduló ága nem észak felé, hanem nyugat-északnyugatra megy, a térkő ösvény (151) a fal vége mellett éri el az utat (1545209007289061, 1076113258152883).
- **Palicsi garázsudvar:** a gyalogút (566) a téglafal résén megy át, nem a falon; a fal mögötti udvar burkolt (1422450979924126, 2140890873507371).
- **Palicsi utca:** a mért sáv s 132-ig egyenes, a kősáv nem kerül az úttestre (987448650942423). **Silvanus sétány:** a sarok ív, a belső kősor körbefut (1404794541790916, 4496558840610548).
- **Marcus Aurelius köz:** a horgonyos oszlop a gyalogút mellé került, burkolt út a két sövény között; a bejárat a középső ívnél (943886648345811, 1255049756305117).
- **Nyitott:** a Péter utca torkolati kősávja valódi (1427197489600589); javasolt szabály: az utcafájl `bands` mezőben, fotószámmal sorolja fel a keresztben lerakott sávokat, és a `joins` ezeket ne számolja. Nem vezettem be, a sávok határa 1.
