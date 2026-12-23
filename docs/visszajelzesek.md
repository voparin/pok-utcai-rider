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

## Egy utca feldolgozása (sorrend, nem hagyható ki lépés)

1. Kiegyenesített talajkép (`tools/streetstrip.py`) és mindkét irányú fotók a teljes hosszon.
2. Leolvasni: úttest két széle, járda, parkolósáv helye, mélysége és iránya (merőleges, ferde, hosszanti), szigetek, kapubehajtók.
3. Gépi mérés: `tools/streetfit.py`, `tools/pathfit.py`, `tests/surface.mjs`, `tools/ground.py bays`, ebben a sorrendben, köztük a fejlesztői szerver újraindításával. Kézi mérés csak ott kell, ahol a páros kép eltér: azt a `tools/streets.py`-ba. Ahol nincs fotó, ott nincs mérés: marad a térkép, és a naplóba kerül.
4. Autó csak oda, ahol a fotókon a legtöbbször áll.
5. `tests/physical.mjs` minden szabálya 0, az egész telepre.
6. Páros kép legalább 60 méterenként, mindkét irányban, szemmel összevetve.
7. A pontszám (`tools/compare.py`) nem csökken.

## Ha a felhasználó hibát jelez

Nem a megnevezett helyet javítjuk először: a hibafajtára írunk szabályt, megszámoljuk az egész telepen, mindet javítjuk, és új sort írunk ebbe a táblázatba.
