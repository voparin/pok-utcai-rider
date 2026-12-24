# Kanóc utca (145., 147., 311., 33. út)

Kód: `src/streets/kanoc-utca.js`. s = méter az út térképi vonalának elejétől, v = tőle jobbra. A fotók helye 1–4 m-t tévedhet; az úttest a 145-ös, 80-as, 73-as és 77-es házak sarkaihoz van kötve, a pontosság kb. 0,5–1 m.
Páros kép: `tests/out/kanoc-paros.jpg` (nincs a gitben).

## Mi épült meg
- Úttest a 145., 147. és 311. úton mért középvonallal és szélességgel, betonlapos folyókák, a kerékpársáv sárga vonalai, csomópontok és a 110-es ház két átjárója előtti aszfalt.
- Parkolás: gyephézagos kő és aszfaltos helyek, autók a fotók szerint mindkét oldalon.
- 145. észak: téglaburkolatú keleti járda kiemelt szegéllyel (s 28–52).
- 110, 80, 73, 77: magas földszint pillérekkel, üzletek, garázsajtók, átjárók, fotóról olvasott táblák, erkély- és falszínek.
- Bölcsőde és óvoda (111., 123. épület): egyszintes, lapostetős, ablakok, ajtók, színes sávok; faházas kukatároló, bambuszfal lila akáccal.
- Virágágyak alacsony támfalai, kövek és rönkkorlát a sétány mentén, sövények, kerítés, mért fák.
- 311. (-341,-69): horganyzott, íves fedelű konténer és kék kuka.
- 33.: a szökőkút melletti egybefüggő térburkolat, hat pad ívben (a térkép helyein, fotón ellenőrizve), két fiatal fa földnégyzetben (±1 m).

## Hiányzik
- -395,-78 és -385,-78: a tér keleti szélének alacsony falai, lépcsője.
- -404,-58…-65: a tér déli oldalán további padok; ebből a térkép két padja van a játékban, a helyzetüket nem mértem.
- -409,-55: piros virágos oszlop, karózott fiatal fa.
- -57,-207: „Kicsi kozmetika” kis tábla; „Pink Lady's” felirat az ajtó fölött (-60,-212).
- -114,-145; -168,-114; -224,-88: a sárga kerékpársáv piktogramjai (csak a vonalak vannak meg).
- -95,-150: víznyelőrácsok és aknafedők a Vízimalom sétányi torkolatban.
- -45,-217: a 110-es ház előtti fa a fotó szerint itt áll, a játék két törzse 3–5 m-re van tőle.

## Bizonytalan
- A 145. út s 0–35 között a fotókat nem lehetett függőlegesre állítani (nincs házél), ott szemre hasonlítottam.
- A 33. útnál csak őszi-téli fotó van; a fák faja és magassága becslés.
- Az autókat páros képeken vetettem össze, állásonként nem számoltam meg.
- A 123. és 111. épület hátsó (utcától távoli) falait nem néztem.
- `tools/compare.py` nem futott (ágon nem futtatható).

## Szintek
Magasságot nem mértem, a domborzathoz nem nyúltam.

## Szomszédoknak / közös
- A tér (33. út) a Római tér felé folytatódik; onnan nyugatra nem néztem.
- A 110, 73, 77, 80 földszinti üzletajtóit az utcafájl rajzolja, ezért a `tests/doors.mjs` nem számolja őket (kapu 299 → 288).
