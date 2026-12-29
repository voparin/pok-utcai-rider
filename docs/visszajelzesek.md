# Visszajelzések, amelyeknek nem szabad visszatérniük

Minden új utca, tér vagy domb előtt végig kell olvasni. Minden sor: mit jelzett a felhasználó → mi volt a valódi ok → mi fogja meg legközelebb. Ha egy sorhoz nincs gépi szabály, az szemmel ellenőrzendő, és a naplóban le kell írni, hogy megtörtént.

| Mit jelzett | Valódi ok | Mi fogja meg |
|---|---|---|
| Lőpormalom utca: nem úgy parkolnak az autók | A térkép középvonala 2-3 m-rel elcsúszott; a parkolót szabály rakta, nem fotó | Utcánként mért sáv (`tools/streets.py`), „parkolo auto az ut kozepen”; páros kép (fotó mellett játék) mindkét irányban |
| (Saját lelet) Fotón ott az autó, a játékban nincs | Rosszul rajzolt járda vagy „füves” ítélet miatt a játék csendben eldobta | „meresbol kihagyott auto”: a szám csak csökkenhet |
| Autók a füvön | Az autó helye a fotóról jött, a burkolaté a térképről | „auto a fuvon”, „auto a jardan” |
| Bokrok rálógnak a járdára | Szélesség és járda nem egy forrásból | „bokor a jardan”, „bokor az uton” |
| Hiányzó bokrok, találgatott fafajták | Kitöltés szabályból | CLAUDE.md 1. szabály; `tools/compare.py` növényzet pont |
| Túl sok pad és szemetes | Kitalált tárgyak | Tárgy csak fotós hellyel; ami nem látszik, nincs |
| Behajtanak az autók, ahova nem lehet | A pollerek, lépcsők hiányoztak | `tests/reach.mjs` |
| A két kültéri fitneszpálya hiányzott | Fotón látszott, senki nem írta fel | CLAUDE.md 2. szabály, `docs/hianyzik.md` |
| Az iskola oldalán nem látszott a falkép | Mint fent | Mint fent |
| Az iskola és a Római tér között síkság volt | A magassági adat nem látja a kis dombokat | „hianyzo domb” |
| A domb rossz helyen kezdődik | Egyetlen sima harang alak lett illesztve; a lábát senki nem mérte | „a domb laba”: a mért talpvonalon kívül a magasság legfeljebb 0,3 m |
| Autók és parkolóhelyek állnak dombon | A domb alja ráfutott a parkolóra | „lejtos parkolo”: parkoló autó alatt a lejtés legfeljebb 4 % |
| A futópálya nem jó | Mi is tudtuk, csak „később” listán volt | A `hianyzik.md`-ben lévő, felhasználó által is jelzett sor a következő körben kötelező |
| Boltfeliratok nem olyanok, mint a valóságban | A térkép neve került a táblára, egyforma stílussal | `src/signs.js`: csak fotóról leolvasott tábla; „tabla tablan”, „takart tabla”, „egymasra irt felirat”, „bokor a tabla elott” |
| Lőpormalom utca: nincsenek kukatároló házikók | A hiánylistán ott volt kettő, de csak a rákérdezett tárgyakat építettük meg; a többi ötöt senki nem kereste | Utcánként külön kör a „háznál ismétlődő” tárgyakra: ha egy háznál van, a többi egyforma háznál is keresni kell |
| A házakhoz nem lehet értelmesen bemenni | Csak az úttestet, a járdát és az autókat mértük; a bejáratot és a hozzá vezető utat semmi nem nézte | `tests/doors.mjs`: minden ajtótól burkolt úton el kell jutni az utcáig; a szám csak csökkenhet |
| Néhány méterrel lejjebb van, nincsenek lejtők | A domborzat 60-100 m-es léptékű adat, a ház két oldala közti 1,85 m elveszett benne. Az első méréseim is rosszak voltak: a fotósorozatok 1-6°-ot dőlnek, és ezt nem javítottam | `tools/plumb.py`: magasságot csak a házak élei alapján függőlegesre állított képről szabad leolvasni; lépcső és kétféle szintű bejárat mindig szintkülönbséget jelent |
| (Saját lelet) Autó áll a garázskihajtón | A parkolósáv egyetlen folytonos sáv volt, 2,5 méterenként autóval | „auto a kihajton”: a zsebek és kihajtók külön mérve (`tools/streets.py`) |
| A visszapillantó tükrök nem működnek | A tükör egy festett színátmenet volt, nem a jelenet | `tests/mirrors.mjs`: minden jármű minden tükre a jelenetből rajzol, tükrözve, mozgásra változik, és a mögénk tett piros tábla a jó oldalon látszik (`src/mirrors.js`) |
| Kutyával, macskával nem lehet játékot dobni | Hiányzó funkció | `tests/toy.mjs`: billentyűn és telefonon dob; 400 dobás az egész telepen: a talajon és falon nem megy át, megáll, az állat odaér |
| Befagyás az elején | A fényszóró a test elrejtésével együtt tűnt el, ezért az „Indulás” után az összes shader újrafordult; a járművek, shaderek és a hang csak játék közben épültek fel | `tests/startup.mjs`: a játék láthatóvá válása után egyetlen képkocka sem lehet 100 ms-nál hosszabb |
| Túl sok a zöld a Lőpormalom utcával párhuzamos szervizúton, és máshol is; a valóságban nem úgy néz ki | A mérés és a koronaillesztés csak a horizont fölé látott, a szemmagasság alatti lombot semmi nem mérte; a szervizút fasora egy korábbi kézi lista (`src/plants.js`), amely a fotóból illesztett fák közé került; a telepen belül az OpenStreetMap fasorai 7 m-enként egy-egy szabályos fát tettek | „greenery low” pontszám a `tools/compare.py`-ban (alap 46,8); a `tools/crowns.py` 20°-kal a horizont alá is lát; a szervizút fánként fotóról (agent) |
| Fák az út közepén, szemetesek, egyéb tárgyak rossz helyen | Úttesten nincs fatörzs és tárgy (a `settle` letolja őket), de a parkolót egyik ellenőrzés sem nézte: 127 fa, 57 kuka, 10 sövényszakasz áll a rajzolt parkolón. A kukák nagy része a fotón is ott van (a ház előtti burkolaton), a fák egy része a beállók mögötti valódi fasor; két sövény (Pakász 278,−148; Varsa 191,−210) a fotón nincs | „sovenyfal az uton” (`tests/physical.mjs`, a ténylegesen lerakott sövényhosszokon); tárgyankénti fotós döntés: `docs/terv-adatok.md` |
| Nem változik a lombozat az évszakkal (tél: havas, csupasz; ősz: színes, avar; tavasz: most zöldül) | A váltó csak az ősz és tavasz lombszínét szorozta a zöld levélfotón (vörös így nem jön ki), télen csak a fák lombját rejtette el: hó sehol, a bokor, a vadszőlő, a tető, az autó, az út nyári maradt | `tests/seasons.mjs`: mind a 4 évszakban betölt és vált, a törzsek és bokrok száma azonos, váltás 300 ms alatt, új shader nélkül; a kinézet szemmel: 4 helyszín × 4 évszak |
| Indulás után a kép nagy részét a saját jármű vagy egy tárgy takarja (motornál óriási bordás kúp, gyalog és biciklivel kék, eget tükröző felület) | A betöltés közbeni bemelegítés mind a kilenc járművet láthatónak építette meg, és az első módváltásig úgy is maradtak egymásba rajzolva. Ezen felül a Római téri gyalogos kezdőpont egy tető alá esett | `tests/spawn.mjs`: minden mód × indulás és ugráspont, módváltás nélkül: csak a választott jármű rajzolódik, a saját modell 1 m-en belül módonként korlátozott, semmi más nincs 1 m-en belül (lombból legfeljebb 10 % a kép szélén), felette szabad ég |
| Az autóban fordítva fordul a kormány | A kormánykerék a vezető felé néz, a `rides.js` mégis a kormányszöggel azonos előjellel forgatta a z tengely körül: jobbra kanyarban az óramutatóval ellentétesen fordult. A kerékpár, roller és motor kormánya jó volt | `tests/steer.mjs`: mind a négy járműnél jobbra tartva a kormány része jobbra mozdul, és a jármű jobbra fordul; most 4/4 jó (előtte az autó rossz) |
| Kuka, oszlop, fa a gyalogút közepén; barna csőkorlát keresztben a járdán (képernyőképek, 2026-12-25) | A szabályok csak az úttestet nézték. Több tárgy rossz helyen volt vagy nincs a fotón; a `settle` az úttestről a járdára tolt; a bokrok a földutakat nem kerülték; több térképi sétány nem a valódi vonalán fut | `tests/physical.mjs`: „targy a gyaloguton” (109 → 0), „epitmeny a gyaloguton” (53 → 0), „fatorzs a gyalogutba log” (69 → 0), „bokor a gyalogutba log” (383 → 0). Ami a fotó szerint ott áll, a `tools/onpath-ok.json` kivételei között van (166, ebből 36 eldöntetlen: ezek nincsenek igazolva) |
| A domb a két kinti tornapark mellett hiányzott (2026-12-25) | A magassági adat nem látja; a fotón látszott, és a `hianyzik.md`-ben is ott volt, de csak „később” listán. A „hianyzo domb” szabály csak a már ismert dombokat nézi | „hianyzo domb”: új pár (6,-97 → -6,-97, legalább 1,2 m); `tools/gymmound.py`. Ami a `hianyzik.md`-ben dombként áll, az a következő körben megépítendő (még kettő: -426,149; -361,149) |
| (saját lelet, 2026-12-25) A dombokon a tárgyak besüllyednek vagy lebegnek | A talajháló 10 m-es rácsa levágta a dombtetőt, a tárgyak viszont a számított magasságon álltak | „rajzolt talaj elter”: a kirajzolt és a számított talaj legfeljebb 15 cm-re lehet egymástól |
| A part fatörzsei egyenes karók, a fotón görbék, villásak, közös tőről | törzsenként egy egyenes modell | `tools/part-shapes.txt` (pontok a panorámán), `shaped()` a `src/nature.js`-ben | `tests/part.mjs` törzsszabálya (a hely); az alak csak képpárral |
| Sehol sem lehet lemenni a partra, a part nem egybefüggő a lakóteleppel | a lakótelep keleti határán (x = 505) láthatatlan fal volt; a part csak négy keskeny folyosón volt elérhető, négy utca falba futott, a víztől 8 m-re is fal állt | `src/geo.js` `OPEN`: a Nánási út és a víz közti föld szabad, csak ház, kerítés és fa állít meg | `tests/bank.mjs` (minden utcán gyalog és autóval, és 48 helyen le a vízig); a régi kódon 9 hiba, most 0 |
| A Nánási út Duna felőli oldalán és a partra vezető utcákban nincsenek kidolgozva a házak és a tárgyak | a fotókat csak a telepre és a sétány 35 m-es sávjára töltöttük le; a köztes utcák 6060 fotója kimaradt, a házak térképi dobozok | `tools/fetch-cross.mjs` (photos/cross); utcánként egy agent | utcánként képpár és `tests/bank.mjs` |
| A sétány 15°-os lejtőn fekszik (z -340 … -230) | a partprofil a víztől 20 m-ig süllyed, a sétány ezen belül fut | `squeeze()` a `src/terrain.js`-ben (z -440 … -225) | `tests/part.mjs`: a sétány keresztben vízszintes; z -750…-600 és 75…200 között még dől |
| A parton „7–10 m kézzel” megadott törzs- és bokortávolságok | A meredek parton a talajmetszés 20–36 m-es fákat adott, ezért a távolság becslés lett; a becslés nem mérés | `tests/part.mjs`: minden alak-törzs és bokorcsomó vagy két irányból keresztezett, vagy „egy kép” / „szakasz” a megadott szakasszal |
| A parttól nyugatra a fotókon sosem látni messzire, a játékban nyílt rét van és 200 m-re házak | Csak a sétány menti és vízparti törzsek készültek el; a kerítésen túli fákat senki nem olvasta le | `tests/part.mjs`: a sétány minden 4 m-éről (z -10…84) van fa vagy bozót 30 m-en belül nyugat felé |
| (Saját lelet) Aelia Sabina köz torkolata: kétszer annyi oszlop, mint a fotón | Az utca fájlja és a part is megépítette ugyanazt (a ház kapujánál is volt egy ilyen oszlop) | `tests/part.mjs`: a torkolatban pontosan 5 oszlop. A többi találkozásnál nincs gépi szabály: szomszédos terület építése előtt meg kell nézni, mit rak oda a másik fájl |
| (Átnézés) Sárga kerek bokrok a vízparton, egy fotón sincsenek | Egy távoli képről jelölt, bizonyíték nélküli `bs` és a véletlen bokrai | `tests/part.mjs`: a sétány és a víz között nincs forrás nélküli bokor (egész sétány) |
| (Átnézés) Majdnem fekete négyemeletes ház | Egy sötétbarna szín egy fehér, fatáblás házra (`tools/part-read.mjs`) | Nincs gépi szabály; a ház fotóit kell mellé tenni |
| (Átnézés) Szürke „út” télen a víz mentén | A hó a földtől 20 cm-en belüli felületet letaposott latyaknak vette, a homok is annak számított | `SNOW_OPEN` a homokon és a talajon; téli lapok |
| (Saját lelet) Lakótelepi ház állt a MOLO tömb fölött | A térkép körvonala kétszer épült: `src/buildings.js` és a part | `tests/part.mjs`: a part házait a `buildings.js` nem rajzolja |
| (Átnézés) A nyugati oldal sík fű, messzi házakkal, ahol a fotókon kert, sövény, fasor van | A part csak a sétány és a víz között lett beolvasva | `tests/part.mjs`: a sétány minden 4 méteréről nyugatra 30 m-en belül fa, sövény, fal vagy ház, kivéve a fotón igazoltan nyitott szakaszt (z -30 … 404) |
| (Átnézés) Egyforma magas, egyenletes bozótkerítés a parton; barna lemezszerű lombok decemberben | Egy magasság szakaszonként; 2 m-es levéllapok | `tools/part-brush.py` csomónként mér a panorámán; gépi szabály a lombra nincs |
| (Saját lelet) A töltés az ösvény mellett hiányzott (z 298–399) | A két fotósorozat (ösvényről és koronáról) nem lett összevetve | Nincs gépi szabály; lásd `docs/naplo.md` 61. folytatás 6 |
| (Saját lelet, vö. „nem tudok lemenni a partra”) A z 97-es kavicsos utat a parti bozót zárta | A bozótszakaszt a sétány mentén olvastuk be, az út kimaradt | `tests/part.mjs`: a `part-west.json` `shorepaths` útjain fél méterenként nincs akadály és bozót |
| (Saját lelet) Ugyanaz a sárga ház kétszer állt (utcafájl és part) | Két külön menet építette | `tests/part.mjs`: utcafájl háza nem eshet a part házára |
<<<<<<< HEAD
| Váci Mihály tér: az utak nem kötődnek be rendesen, a forgalomtól elzárt szakaszon nincs korlát | A tér négy útjából csak a 95. (a 122. ház előtti zsákutca) készült el; a 90. és 91. út „gazdátlanként” volt felírva, a 39. a 122. ház hátulján ellenőrzés nélkül maradt. A fotók megvoltak: 90. út 118, 91. 75, 39. 131 panoráma | `tools/unowned.mjs` a kiadási kapuban: kézzel nem kidolgozott és gépileg sem mért utak, 2026-12-29-én 242 a 411-ből (15,9 km a 39,1-ből); a szám csak csökkenhet; csatlakozásonként páros kép minden irányból; kerítés és korlát fotó szerint |
| (saját lelet, 2026-12-29) A fizikai ellenőrzés „0 hibát" mondott az új parti utcákra | A `tests/physical.mjs` az x 460…590 sávot, valamint a z < -420 és z > 310 széleket kihagyta, és ezt a kiadások nem mondták ki; a kiterjesztés 119 hibát mutatott (46 oszlop úton, 33 + 1 tárgy gyalogúton, 14 autó füvön, 11 kerítés, 9 fa vagy törzs, 5 egyéb) | A szabály most az egész területet nézi (x -500…800, z -640…430); a rég nem nézett rész géppel mozgatott fái külön számlálóban (`…New`), a régi határok nem változtak |
=======
| Váci Mihály tér: az utak nem kötődnek be rendesen, a forgalomtól elzárt szakaszon nincs korlát | A tér négy útjából csak a 95. (a 122. ház előtti zsákutca) készült el; a 90. és 91. út „gazdátlanként” volt felírva, a 39. a 122. ház hátulján ellenőrzés nélkül maradt. A fotók megvoltak: 90. út 118, 91. 75, 39. 131 panoráma | `tools/unowned.mjs` a kiadási kapuban: kézzel nem kidolgozott és gépileg sem mért utak, 2026-12-29-én 242 a 411-ből (15,9 km a 39,1-ből); a szám csak csökkenhet; csatlakozásonként páros kép minden irányból; kerítés és korlát fotó szerint; `tests/joins.mjs` a kiadási kapuban (2026-12-29): két út találkozásánál a burkolatnak össze kell érnie, az egész lakótelepen 507 csatlakozásból 7 nem ér össze (`tools/joins.json`, csak csökkenhet; a járdaszegélyt nem méri) |
>>>>>>> main

## Egy utca feldolgozása (sorrend, nem hagyható ki lépés)

1. Kiegyenesített talajkép (`tools/streetstrip.py`) és mindkét irányú fotók a teljes hosszon.
2. Leolvasni: úttest két széle, járda, parkolósáv helye, mélysége és iránya (merőleges, ferde, hosszanti), szigetek, kapubehajtók.
3. Gépi mérés: `tools/streetfit.py`, `tools/pathfit.py`, `tests/surface.mjs`, `tools/ground.py bays`, ebben a sorrendben, köztük a fejlesztői szerver újraindításával. Kézi mérés csak ott kell, ahol a páros kép eltér: azt a `tools/streets.py`-ba. Ahol nincs fotó, ott nincs mérés: marad a térkép, és a naplóba kerül.
4. Autó csak oda, ahol a fotókon a legtöbbször áll.
5. `tests/physical.mjs` minden szabálya 0, az egész telepre.
6. Páros kép legalább 60 méterenként, mindkét irányban, szemmel összevetve.
7. A pontszám (`tools/compare.py`) nem csökken.
8. **Szintek:** a ház mindkét oldala, a mellékutcák és a lépcsők, függőlegesre állított képen (`tools/plumb.py`).
9. **Bejáratok:** minden ház minden ajtaja szemből; ajtó, előtető, lábazat, odavezető út; `tests/doors.mjs`.
10. **Háznál ismétlődő tárgyak:** kukatároló, sövény, lámpa, tűzcsap, virágláda. A helyük legalább két irányból.
11. **Parkolózseb vagy kihajtó?** A kettő határa a talajképről, az autók gyakoriságával ellenőrizve.

Egy utca akkor kész, ha mind a 11 pont megvan. „Az út és az autók stimmelnek” nem jelenti azt, hogy az utca kész.

Agenteknek a részletes munkarend: `docs/utca-agent.md`. Utcánként egy adatfájl: `src/streets/`.

## Ha a felhasználó hibát jelez

Nem a megnevezett helyet javítjuk először: a hibafajtára írunk szabályt, megszámoljuk az egész telepen, mindet javítjuk, és új sort írunk ebbe a táblázatba.
| A fizikai ellenőrzés nem nézte a telep szélét (x 460…590, z < -420, z > 310) | A vizsgált téglalap kisebb volt a telepnél | `tests/physical.mjs`: a téglalap x -500…800, z -640…430; 119 → 0. Kavicssáv és előtér: `offroad` |
