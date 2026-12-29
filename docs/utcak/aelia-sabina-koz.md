# Aelia Sabina köz és a Nánási út keleti oldala (z −130…90)

Fájlok: `src/streets/aelia-sabina-koz.js` (A), `src/streets/nanasi-kelet.js`, `nanasi-ut.js`, `tools/things-hand.json` (B). Jelöltek: `aelia-sabina-koz-jelek.json` (41: 35 megépült, 4 elvetve, 2 hiányzik).
Forrás: `photos/cross` panorámák (2025-09-04 sorozat a mérésre; 2026 júniusa ±5 m-re téved), a Nánási útnál a régi döntött panorámák. Fekvés ±1–2 m, magasság ±0,5 m.

## Megépült
- A köz mért középvonala (a térképi egyenes 5 m-ig észak felé csúszott), burkolat, szegély, kockakő-sor, kapubejárók, földes padka.
- Északon: sarki fehér ház (nincs a térképen), barna lécfal kapukkal, bambusz, zöld rácskapu, fehér téglás kiülő, zöld hálós kerítés téglapillérekkel, a fehér téglás társasház, két földszintes ház, a csónaktelep fala, hálója, csónakjai, táblái.
- Délen: drótkerítés szegélyen, kapuk (no parking, 5 t), oszlopok és vezetékek, borostyános törzsek, sűrű bozót és fasor.
- Vég: kék nyomós kút, két oszlop lámpával, „behajtani tilos / kivéve engedéllyel”, zöld Újpest–Lánchíd kerékpáros tábla; sarkon utcanévtábla.
- Nánási út kelet: kerítések a helyükre (korábban 2 m-rel az úthoz közelebb voltak), sorompó, elhagyott emeletes ház (téglás attika, rozsdás erkélyek), zöld hálós kapu, kontyolt tetős ház fehér léckerítéssel, táblák, parkoló autók, sűrű zöld fal a kerítések mögött.

## Hiányzik
- (684, −21) a csónaktelep hálóján kis fehér tábla (szöveg olvashatatlan); (684, −21) falfirka a lazacszínű falon.
- 218-as térképi ház (512–526, −69…−52): egyik fotón sem látszik a tuják mögött; térképi doboz maradt.
- A fehér hirdetőtábla (559) és a kis táblák szövege; a csónakok egyedi alakja, transzparensek.
- Nánási út: a sárga táblák feliratai (466, −2; 466, 23); (460…505, −130) sövény melletti gömbjuhar koronája; a 488,1 −122,5 parkolótábla nem ellenőrzött.
- A Nánási út régi döntött panorámái nyári képek; az őszi sárga/barna lomb ott nem igazolt, a kerítés mögötti koronákat a parti palettára állítottam (piros nélkül).
- (619,5, −35,5) a behajtón belül álló fekete autó: ott a terep 8%-os, a parkolási szabály nem engedi; nem került be.
- Az A rész házainak ajtói nincsenek bejárható kapuként felvéve.
- A köz végén az e-rollerek (átmeneti), személyek.

## Bizonytalan
- A bozót egyes törzsei nincsenek bemérve (±2–3 m); a fal színe és magassága fotóról.
- A fehér ház mélysége (10 m) és hátoldala egy oldalról feltételezett; a 383-as és 392-es ház magassága egy-egy nézőpontból.
- A 383-as ház északi és keleti fala nem látszik fotón (sima fal).
- Az útpálya melletti és a nyugati oldali fák őszi színe a gépi paletta (nem nyúltam hozzá).
- Parkoló autók júniusi/szeptemberi állapot, ±1,5 m.
- Fotó–játék pár: `tests/out/cmp_{autumn,winter}_{along,sides}{0,1}.jpg` (a köz 9 helyén, 4 irányban). Nánási út: `tests/out/cmp_nanasi_{autumn,winter}{0,1}.jpg` (9 hely, 3 irány).

## Ellenőrzés
Fizikai hiba 0; kapu 317, elzárt 0, burkolt út nélkül 88; `bank.mjs`, `startup.mjs`, `part.mjs` rendben. Valódi sorompó a közt nem zárja le, a végén csak „behajtani tilos, kivéve engedéllyel” tábla áll.
