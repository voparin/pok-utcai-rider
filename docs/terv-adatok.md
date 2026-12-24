# Terv: minden fotó felhasználása (2026-12-24)

Cél: a játékban minden tárgy, fa, bokor és felület ott álljon, és akkora legyen, amit a fotók együtt mutatnak. Ne egy-egy kép, ne szabály, ne kézi tipp döntsön. Az utcaagentek ne helyezzenek le kézzel tárgyakat: a gép rakja le őket, az agent csak ellenőrzi és javítja.

## 1. Mi van meg (a telepen belül)

| Adat | Darab | Állapot |
|---|---|---|
| 360°-os panoráma, felismeréssel (lomb, ég, épület, út, járda, fű, autó, oszlop…) | 14 245 (ebből 1548 téli) | mind a házfalakhoz igazítva (`place.py`), 14 355 jó minőségű az összes közül |
| Sima fotó, felismert körvonalakkal | 58 227 (ebből 7839 téli, kb. 18 ezer 2015–2019-es) | **349 elhelyezve** (`place_flat.py`, próbaterület), a többi csak GPS-szel (2–7 m hiba) |
| Mapillary 3D pontfelhők, minden évből | kb. 1480 sorozat | a házakhoz igazítva (`align.py`, `align2.py`); ebből jönnek a fák (`trees.py`) |
| Mapillary saját tárgyfelismerése (pad, kuka, lámpa, tűzcsap, tábla…) | `photos/features.json` | a Mapillary háromszögelése, több méter hiba; ebből lett a `src/things.json` |
| Lombmagasság (Meta/WRI, 1 m), domborzat (AWS), OpenStreetMap | | használva |
| Kézi munka: 20+ utcafájl, `plants.js`, `checked.json` | | jó, megtartandó; a gép soha nem írja felül |

## 2. Ami most rossz, számokkal

- Tárgyak az úttesten belül (>0,8 m a játék saját úttérképe szerint): 81 lámpa, 37 szemetes, 21 oszlop, 5 tűzcsap, 2 rúd, 1 pad. Egyik ellenőrzés sem nézi ezeket.
- Fa vagy bokor a játék úttérképe szerint nincs az úton. Ahol mégis látszik, ott valószínűleg az utcafájl rajzolt olyan aszfaltot (`asphalt`, `bays`), amit az úttérkép nem ismer. Ezt az ellenőrzésnek is látnia kell.
- Szemmagasság alatti lomb: 47,2 % egyezés. A játékban 17,9 % fölösleges, és 34,8 % hiányzik (bokrok).
- A tárgyak helye a Mapillary háromszögeléséből jön, ezt sehol nem mértük vissza.

## 3. Elvek

1. **Egy tárgy = több független nézet.** Csak az kerül a játékba, amit legalább 3 fotó, lehetőleg 2 különböző sorozat ugyanott lát. Egy fotóból csak irányt kapunk, távolságot nem.
2. **Saját háromszögelés, a fotók helye szerint.** A Mapillary helyeit csak kiinduló tippnek használjuk.
3. **Vizsgafotók.** Minden fotó 10 %-a (id szerint, ahogy a `fetch-flat.py` `exam()`) soha nem épít, csak mér. A mérőfotók (`ref.json`) ebbe beleférnek. Minden lépés eredményét a vizsgafotókon mérjük: tárgyanként a visszavetítési hibát méterben, és a pontszámokat.
4. **Bizonyíték-nyilvántartás.** Minden gépi tárgy mellett ott van, hány fotó látta, mekkora a szórás, melyik évből. Az agent és a teszt ebből tudja, mit vegyen komolyan.
5. **Rangsor:** kézi mérés (utcafájl) > több nézetből háromszögelt gépi mérés > térkép > semmi. Szabály nem tesz le tárgyat.
6. **Évszak és év.** A lomb csak nyári képből jön. A törzs és az ághatár téliből is. A tárgyak, utak és házak friss (2023 utáni) képből jönnek, a régi kép csak megerősít.
7. **Felület és tárgy összevetése.** Minden lerakott tárgyat összevetünk a felülettel: úttest, járda, fű, fal. Ha ütköznek, a több fotóval igazolt dönt. A tárgyat nem tolja odébb szabály.

## 4. Alap: a fotók helye (minden ezen múlik)

- **Panorámák:** megvan (`place.py`), 1–4 m-es maradék hibával. Javítás: **közös illesztés (bundle adjustment)**. A lámpák, oszlopok és házsarkok közös pontok. Ha egy lámpát 20 fotó lát, a lámpa helye és a 20 fotó helye együtt pontosítható. Várható eredmény: méter alatti hely. Ez a többi lépés pontosságát is megemeli, és a pontszámot is igazságosabbá teszi.
- **Sima fotók:** a `place_flat.py` és a `match_flat.py` megvan, de csak 349 képen futott. Ki kell terjeszteni az egész telepre, a friss évekre először (kb. 40 ezer kép). Csak a jól illeszkedő képeket használjuk. A fotó letöltése nem kell, a körvonalak megvannak (`photos/flat`).

## 5. Tárgyfajtánként

| Fajta | Algoritmus | Meglévő eszköz | Új munka |
|---|---|---|---|
| **Lámpa, oszlop, pollerek, táblaoszlop** (vékony, függőleges) | A talppont iránya és magassági szöge minden fotón → sugár. A sugarak metszéspontja RANSAC-kal, legalább 3 nézet. Magasság a tetőpontból. | `fetch-poles.py`, `posts.py` | a sima fotók bevonása, bizonyíték, felületvizsgálat |
| **Kuka, pad, tűzcsap, szekrény, postaláda, bicikliállvány** | Ugyanígy, a felismert körvonal alsó középpontjából. Minden új helyről egy kivágott képlap (`crops.py`) kerül egy agent elé, aki igen/nem/odébb választ ad (ahogy a `checked.py`). | `objects.py`, `crops.py`, `checked.py` | a Mapillary-helyek cseréje saját háromszögelésre |
| **Fa: törzs** | A törzs talppontja a téli képeken (lomb nélkül jól látszik) és a nyáriakon (`contacts.py`). Háromszögelés. | `contacts.py`, `trees.py` | téli képek, egyesítés a pontfelhővel |
| **Fa: korona** | A nyári lombkörvonalakhoz illesztés (sugár, tető, alj), a horizont alá is. A korona alja a téli képek ághatárából. | `crowns.py` (+ horizont alatt, most) | téli ághatár, nem ellipszoid alak (aszimmetrikus, metszett) |
| **Bokor, sövény** | Térfaragás (`carve.py`): egy pont csak akkor bokor, ha szinte minden rálátó fotó annak látja. A szemmagasság alatti sáv a fő bizonyíték. | `carve.py`, `plant.py` | a 34,8 % hiányzó alacsony lomb célzott pótlása |
| **Felület** (úttest, járda, fű, föld) | Felületszavazat félméteres rácson, a közeli fotó többet ér (`surface.py`). Hozzájönnek a sima fotók és a felülnézet (`topview.py`). | `surface.py`, `ground.py`, `streetfit.py` | sima fotók, utcafájlok aszfaltja az úttérképbe |
| **Parkoló autók** | Talpvonalak (`contacts.py`) → sorok (`parked.py`), a legfrissebb évből. | megvan | |
| **Kerítés** | OSM vonal + a fotón látott fajta, a vonal eltolása a fotó szerint. | `fences.py` | eltolás mérése |
| **Házfal, tető** | Kiegyenesített homlokzatképek (`facades.py`, `walls.py`, `unfold.py`), tetőmagasság (`roofs.py`). | megvan | |
| **Domborzat** | A messzi gyep horizontja + kamera-magasságok. | `skyline.py`, `hills.py`, `mound.py` | |

## 6. Új ellenőrzések (`tests/physical.mjs`), mielőtt bármit javítunk

- Lámpa, kuka, oszlop, tűzcsap, pad az úttesten (a játék úttérképe **és** az utcafájlok aszfaltja szerint). Most: 81 + 37 + 21 + 5 + 2 + 1.
- Mért fa, amelyet a `src/nature.js` eldob, mert 3 m-en belül kézi növény (akár bokor) áll: megszámolni az egész telepen (a szervizúton 8 ilyen volt).
- Fa és bokor az utcafájlok saját aszfaltján (most csak az úttérképet nézi).
- Gépi tárgy, amely mellett nincs legalább 3 fotós bizonyíték (amint a nyilvántartás elkészül).
- A `compare.py` mostantól tárgyfajtánként is mér: a vizsgafotókon hány tárgyat lát a fotó és hányat a játék, és milyen messze vannak egymástól.

## 7. Sorrend

| Fázis | Mit | Ki | Eredmény mérve |
|---|---|---|---|
| 0 | Új ellenőrzések (6. pont) és tárgyankénti mérés a `compare.py`-ban; megszámolni | fő munkamenet | hibaszámok, kiinduló értékek |
| 1 | Közös illesztés: a panorámák helye a lámpák és házsarkok mint közös pontok alapján | fő munkamenet | a fotók helyének szórása, a talaj-pontszám |
| 2 | Sima fotók elhelyezése az egész telepen, a friss évekre először | fő munkamenet (hosszan fut a háttérben) | hány kép illeszkedik jól |
| 3 | Vékony tárgyak és utcabútor háromszögelése minden képből, bizonyítékkal; a `things.json` cseréje | fő munkamenet, a kétes eseteket képlapon egy agent dönti el | tárgyak az úton: 0; a vizsgafotókon mért helyhiba |
| 4 | Fák: törzs a téli képekből, korona alja, újraillesztés | fő munkamenet | szemmagasság alatti lomb, növényzet |
| 5 | Bokrok és sövények: a hiányzó alacsony lomb | fő munkamenet | szemmagasság alatti lomb |
| 6 | Utcaagentek: csak ellenőrzés és ami gépnek nem megy (cégérek, homlokzatrészletek), kész tárgylistával és bizonyítékkal | Sonnet, utcánként | képlap |

Minden fázis végén: kiadási ellenőrzés, napló, és csak javulás mehet ki. A 0. fázis után már látszik, melyik fázis hoz a legtöbbet. Ha kell, a sorrendet a számok alapján átrendezzük.

## 8. Kockázatok

- A Mapillary felismerése téved (például a kukát postaládának nézi). Ellenszer: legalább 3 nézet és képlapos ellenőrzés a kétes esetekre.
- A régi képeken más a valóság. Ellenszer: év szerinti súly; tárgy csak 2023 utáni képből.
- A közös illesztés elmozdíthatja a kézzel mért utcákat. Ellenszer: a kézi utcafájlok kötött pontok, és utána a `street-check` mindenhol lefut.
- Gépidő: a sima fotók elhelyezése és a háromszögelés órákig futhat. Háttérben, folytathatóan fut, a meglévő `fetch-*` mintájára.
