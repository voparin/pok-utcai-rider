# Munkanapló

Az 1–63. pont a `docs/naplo-regi.md`-ben van, ugyanazokkal a számokkal. Ide utcánként legfeljebb 5 sor kerül; a részletek helye `docs/utcak/<utca>.md`.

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

## 317. sétaút (Vitorla utca keleti oldala), s 0–150 (2027-01-02)
Kész: vonal, kerti utak, KEVE UTCA tábla, 2 tűzcsap, oszlop, bokor, 4 parkoló autó a járda mellett (a gépi parkoló a járdára lógott). s 150 után minden kivéve (`wip-317`-en megvan).
Fizika rendben; „kihagyott autó” 49 → 52 (a járdára eső gépi autók helyett fotóról 4). Részletek: `docs/utcak/keve-jarda.md`.
Átnézéskor javítva: a sövény kb. 2,5 m-rel a járda mellé került, a sarok aszfalt keskeny kősávval (nem térkő), a Varsa utca gyephézagos köve már nem fedi a járdát. `tools/pairs.py`: token nélkül a legközelebbi letöltött fotót veszi, nem áll le.

## 317. sétaút (Keve utca keleti oldala), s 150–300 (2027-01-02)
Kész: járdavonal, utcafronti kerítések kapukkal, oszlopok, kapuelőtető, virágtartók, szemetes, „Keve utca” táblák, fák egyenként, 3 lámpa, tűzcsap, 3 ház színe. `src/fences.js`: `nofences` mező (a térképi kerítésvonal kapuk nélkül futott volna).
A 2025-09-11-i sorozat helye a Keve utcán hosszában 5–12 m-t téved: a helyeket a térképi házakhoz és a 2026-os sorozatokhoz igazítottam. Átnézéskor: a törlőkörök helyett a gépi fák a fotó szerinti helyükre, fajtájukra javítva (treeClear 114 → 106); diófa, lucfenyő, három platán, téglaoszlopos kapu, zöld kapuk, sarki táblák megépítve; kiskapu s 283 → 276; `src/props.js`: `nosigns` mező. Részletek: `docs/utcak/keve-jarda.md`.

## 317. sétaút, s 300–366 (2027-01-02)
Kész: garázs, kerítések és kapuk, 2 lámpaoszlop, fák, a 29/B és a fehér ház fotóról megrajzolva (`ownhouses`: 232, 255). Egy gépi oszlop törölve (`things-hand.json`).
Átnézéskor: a hat panorámát a térképi garázshoz és a 29/B-hez illesztve a kapuk, a lámpa és a fal 1,5–3 m-rel, a fehér ház 12 m-rel délebbre került; az erkély a déli végre. Az s 295,5-ös lámpa 299-re.
