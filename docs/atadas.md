# Átadó

Ezt olvasd először, utána csak azt, amire hivatkozik. Minden kiadás után frissítsd; maradjon egy oldal. A régi előzmény a gitben van.

## Állapot (2027-01-02)
- **Élő:** `4aa3892`, <https://voparin.github.io/pok-utcai-rider/> (ezt a linket kapja a felhasználó). Utoljára kiment: a 317. út (sétaút a Keve utca keleti oldalán) s 150–300 szakasza; az s 0–150 már korábban.
- **Számok:** fizikai hiba 0; rossz csatlakozás 0 a 632-ből; kősáv 1 (Péter utca, valódi); ajtó 327, elzárt 0, burkolt út nélkül 88; elzárt út 0 hibás a 9-ből; növényzet 74,1, alacsony növényzet 47,1, épület 54,2, égbolt 50,3, talaj 81,5 (alap: `tools/baseline.json`, legfeljebb 0,3-mal lehet alatta).
- 411 útból 281-et nem dolgozott ki kézzel senki.

## Félkész
- **317. út, s 300–366 (a Keve utca keleti oldala, a vége):** a `wip-317` ágon (`82c72e8`) van róla teszteletlen vázlat a `src/streets/keve-jarda.js`-ben. Az ágat ne olvaszd be, csak a fotón igazolt elemeket vedd át; az s 150–300 részében több kapu 3–7 m-rel rossz helyen volt és téves tábla is akadt.

## Következő
1. 317. út, s 300–366 (fent).
2. Pók utca (68. és 10. út), 150 m-es darabokban.
3. Utána `$PY tools/next.py` sorrendje (fotók száma, játszótér közelsége, név).

## Egy szakasz menete
`PY=$HOME/.cache/pok-utcai-venv/bin/python`
1. Válassz: `$PY tools/next.py`; az adatlap: `$PY tools/next.py <way> <s0> <s1>`.
2. Egyetlen agent: `model: "sonnet"`, `isolation: "worktree"`, legfeljebb 150 m. A megbízás ennyi: *„Olvasd el a docs/utca-agent.md-t, az a teljes megbízás. Út: <way>, s <s0>–<s1>, port <port>.”* plusz ami csak erre a helyre igaz.
3. Ha kész: `bash tools/accept.sh <worktree> <port> <way> <s0> <s1>`. Ez beolvasztja a maint, lefuttat minden szabályt, és elkészíti a fotó | játék lapokat nyárra és télre.
4. **Minden lapot nézz meg.** Ezen nem spórolunk: a felhasználó kérte, hogy a minőség ne csökkenjen. Ha az agent tesztet vagy korlátot módosított, próbáld ki egy régi, hibás változaton is.
5. Kiadás háttérben, a főmappából: `bash tools/release.sh "<message>" <ág>`. Kb. 7 perc, tíz sort ír ki, a teljes kimenet `tests/out/ship.log`. Közben a főmappához ne nyúlj.
6. Ez a fájl frissítése, rövid jelentés magyarul a linkkel: mi épült, mi tér el, mit nem néztünk meg, romlott-e szám.
7. **Új szakasz, új session.** A felhasználó kérte, mert a hosszú session sok tokent visz.

## A felhasználóval egyeztetve
- A claude.ai-os másolatot nem frissítjük többé (2027-01-02); csak a GitHub Pages él.
- Nem kell utcánként engedélyt kérni a kiadáshoz, ha a kapu átengedi. Egyszerre egy agent.
- Google Street View / Maps letöltő: nem. Belső terek: elengedve. Fizetős vagy regisztrációs forrás: nem.
- Jelzett hiba: először szabály a tesztekbe, megszámolva az egész telepen, sor a `docs/visszajelzesek.md`-be, utána javítás.

## Nyitva
- 317. út s 0–150: a fák nincsenek egyenként leolvasva. s 150–300: s 226–251 kb. ±3 m, a 150-es ház tetőablakai és a sarokház Kadosa utcai kerítése (x 135-től) hiányzik; a hiányzó tárgyak a `docs/hianyzik.md` utolsó soraiban.
- A kétlábú utcanévtáblákat az egész telepen szabály rakja, nem fotó (`docs/hianyzik.md`).
- A felhasználó még nem mondta, jó helyen állnak-e a Silvanus sétány korlátai.
- Nincs ellenőrzés arra, hogy a lombok túl alacsonyan lógnak-e a parkoló autók fölé; 36 el nem döntött járdakivétel (`tools/onpath-ok.json`); valódi telefonon nem próbáltuk; két meg nem épített domb (kb. -426, 149 és -361, 149).
