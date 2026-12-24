# Pákász utca (24, 20, 109, 21; x 268..306, z -243..-74)

Forrás: 360 fokos utcaképek 2025–2026-ból (a legfrissebb sorozat 2026. december 18.), függőlegesre állítva, a 139, 141, 145 és 146 falaihoz kötve. A helyek pontossága a falak közelében kb. 0,3–0,5 m, a parkban és a körúton kb. 1 m.

## Ami épült
- **Déli szakasz (24, z -142..-80):** 2,8–3 m aszfalt, két oldalt süllyesztett kockasor, kiemelt szegély nélkül. A 145 és a 146 udvarán betonsávok és rácskövek váltakoznak, a lépcsők előtt aszfalt van. Rácsköves parkoló a fák alatt (z -142..-130).
- **Körút (20, 109):** kb. 3,4 m széles, kockasorral. A park felől fakorlát, északnyugaton kívül drótos facövekek, kívül nyírt sövény. A parkon átvezető út (316) 2,2 helyett 1,3 m széles, kiskockás.
- **Park:** rönkgyűrű (288,2, -159,9 körül) és szabálytábla (288,2, -161,3) a decemberi képekről; tuskó (291,3, -169). Fűzek: 284,8, -160,7 és 283,5, -170,6.
- **Északi szakasz (21, z -235..-190):** 5,5 m aszfalt, merőleges parkolók, betonsáv nyugaton, két aszfaltfolt. Szabad garázsbehajtó z -208..-202 között.
- **Bejáratok:** a 145 két lépcsős kapuja eddig hiányzott (nyeregtetős üvegtető). A 139 és a 141 meredek piros lemeztetőt, piros csőkorlátot és piros üvegezett ajtót kapott, valamint egy-egy utcaszinti ajtót.
- **Olvasható feliratok:** 2 (145 déli), 6 és 8 (141), 7 (139 északi), „PÁKÁSZ U. 1” (146 déli). Sötét betű világos táblán, ezért a saját `build` rajzolja, nem a `names` mező (az világos betűt ír).
- **Homlokzat:** 145_5, 146_14, 141_8, 139_0 ablak- és garázssora a képekről; vadszőlő a 146 déli harmadán.
- **Növények:** bugás csörgőfa és kék luc a köves ágyásban (z -114), három törzsű platán, nyírek, két örökzöld bokor a 145 déli tárolója előtt, feketefenyő és alacsony sövény a 141 előtt (283, -224), tuják a 139 déli végénél.

## Ami hiányzik
- A park kis zöld táblája a korlátnál (kb. 291, -159): a felirata nem olvasható.
- A szabálytábla szövege nem olvasható, a játékban üres lap.
- Nagy tuja vagy ciprus a 141 északi végétől északra (kb. 279, -236): csak a koronája látszik, a törzs helye bizonytalan.
- Betonszegély a 145 előtti bokorágyás északi oldalán (276, -100).
- A déli szakasz aszfaltfoltjai és repedései (z -112..-104, -142).
- Lakásonkénti redőny- és klímaállás nincs egyenként egyeztetve.

## Bizonytalan
- A 145 északi, a 146 északi és a 139 déli kapujának száma nem olvasható, ezért nincs kiírva.
- Három sorozaton autó áll a körúton a korlátnál (288, -153,3). A keskeny út miatt kimaradt.
- Öt lámpát kivettem (283,1, -116,8; 275,4, -174,3; 291,4, -175,1; 290,3, -162,6; 296,2, -153,3): a képeken egy-egy lámpa van ott, ahol az adatban kettő.
- A vadszőlő a játékban ritkább, mint a nyári képeken.
- A vérszilva (z -84) a játékban barna, a képeken bordó.
- A tűzcsap a játékban kb. (284, -100), a képekről mérve (282, -98).

## Szintek (a terepet nem módosítottam)
- A 139 garázssorának lába a képeken kb. 0,5–0,6 m-rel az utca fölött van, a 141-é kb. az utca szintjén.
- A lépcsős kapuk küszöbe kb. 1,7–1,8 m-rel a járda fölött van.

## Szomszéd utcáknak
- Vitorla utca: magas zöld szellőzőcső (287, -71); a torkolattal szemben nagy, ferde törzsű fűz a parkolósor mögött.
- Kadosa utca: kerékpársáv festése és szaggatott vonal (292, -259).

## Közös fájlok
- `src/ground.js` `kerbsAndPaint`: új `nokerb` mező, sokszögön belül nem rajzol kiemelt szegélyt. Csak ez az utca használja.
- `src/layouts.js`: „Pákász utca” blokk, és a `SIDE` 145_5, 141_8, 139_0 tagja.
- `src/porches.js`: `STYLE` 139, 141 (piros lemeztető), 146 (világos rács), és a 145_5 nyeregtetője.
- `src/looks.js`: `GARAGE_DOORS` 145_5, 146_14, 141_8, 139_0.
