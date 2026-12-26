# Kadosa utca keleti szakasza és a Nánási út keleti oldala

Fájlok: `src/streets/kadosa-kelet.js`, `src/streets/nanasi-kelet.js`, `docs/utcak/kadosa-kelet-jelek.json`. Forrás: `photos/cross` panorámái (2025-09 … 2026-10).
Pontosság: úttest, kerítések, falak kb. 1 m; fák, tárgyak 1–3 m; épületmagasságok kb. 0,5 m, ahol két nézet volt, különben gyengébb.

## Megépült
- Kadosa u. 470–705: 5,6 m aszfalt, gyephézagos beállók (484–590), murvás sávok a sorompón túl, déli járda, festett mozgáskorlátozott helyek, felnyitott piros-fehér sorompók, lámpák.
- Autók ott, ahol a legújabb fényképeken álltak (orral a falatozók, illetve a sövény felé); a Nánási út menti parkoló sövény mögötti sora.
- Falatozóudvar: pavilonok, fagylaltos, Aperol kávézó, utánfutók (LOS MONOS, SMOKIN' MONKIES, 2026-10-13), vetítővászon, konténerek, biciklitartók.
- Fehér ötszintes ház (térkép 221), a sárga, zöld zsalus teraszos ház zöld saroktoronnyal, pergolával, támfallal, repkénnyel, klímákkal; barna kapuk.
- Saroktelek (Nánási 41–43): rózsaszín fél-kontyos oromfal, tégla oromfal, fehér rácskerítés „Kadosa u." táblával.
- Római WellnessOtthon II kapugerendája és sorompói, a két hordós tuja; Cziniel cukrászda, nyomtatott palánkja; a Dióbél gyümölcsárus bódéja; hirdetőtáblák.
- Sarokberendezés: bankautomata, világító kijelző, AMFI FESZT plakát, zöld infótábla, piros pad, zöld telefonfülke, fekete cégoszlop, táblák, faoszlopok, vezetékek, lámpabúra-füzérek.
- Sövények, a parkoló gömbjuharsora, nyárfák, platánok, lucfenyők; kukák, konténerek, mobil vécék.
- Téves táblaészlelések törölve, a keleti járda egyetlen táblaoszlopa felvéve (`tools/things-hand.json`).

## Közös fájlok módosításai
- `src/geo.js`: `footprints` megállít; `nopart` (a Római part sárga háza, 265940290, helyette ez a fájl rajzol).
- `src/buildings.js`: `ownhouses` (a térképi dobozok nem rajzolódnak). `src/traffic.js`: mért autó a Duna felőli nyílt területen is állhat.
- `src/nature.js`: `noshrub` – a `trees.json` cserjéi elhagyhatók, ahol a fényképen nincs.

## Hiányzik
- (619…642, -198…-210): a fényképeken parkoló autók; a terepmodell itt 9 %-ot esik (2,8 m → -0,5 m a 612–648 szakaszon), lejtőn autó nem állhat. A terepet meg kell vizsgálni.
- (549, -224): szürke ponyvakerítés (a behajtani tilos tábla megvan a játékban). (482.6, -308): piros-fehér cölöp. (513, -208): vékony oszlop.
- (475, -180…-175): járdaszélre kitolt zöld kukák (ürítési nap, nem épült). (475, -175): kék kukákon kartondoboz.
- Térképi házak, amelyek a fényképeken nem látszanak (374, 375, 388, 482): megmaradtak. A 223-as (Wellness II, x > 503) nincs átrajzolva.
- A cégoszlop feliratai a „VIRÁG" kivételével olvashatatlanok; az AMFI és a kijelző plakátja csak jelzésszerű.
- A jelöltlista `hiányzik` sorai (`kadosa-kelet-jelek.json`), nagyrészt egyenként nem ellenőrzött oszlopészlelések.

## Bizonytalan
- A 221-es ház alsó szintjeit fák takarják: az ablaksor ott a felső szintek folytatása. Minden hátsó homlokzat sima.
- A sárga ház mélysége, keleti vége és gerince a `src/part.json` adata, nem saját mérés.
- A barna léckerítés (550–578, v = 10,4) egy panorámán látszik; a szakasz többi részén a sövény mögötti kerítés nem ismert.
- A sövény mögötti autók helye egy-két nézetből becsült (±2 m).
- Az északi oldal fehér házát a Római part adata (`part.json` 26) rajzolja, nem ellenőriztem külön.
- A sorompók, utánfutók, autók állása dátumfüggő.
