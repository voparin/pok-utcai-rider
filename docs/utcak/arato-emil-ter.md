# Arató Emil tér (34., 35., 136. gyalogos út)

Forrás: a 2025–26-os 360°-os fotók, függőlegesre állítva, világrácsra (x, z) vetítve. A helyek pontossága kb. 0,5–1,5 m (a fotók GPS-e ennyit téved).

## Ami már megvolt (nem építettem újra)
Iskola előtti térkő, falkép, virágágy, sorompó, sárga pad; a két fitneszpálya; a kerített játszótér; a bölcsőde nyugati eleje és az első sövény (Kanóc utca).

## Mi épült
- Parkoló az iskola nyugati oldalán (x −41…−16, z −188…−168): aszfalt, 6 autó, emelt ágyás szegélye, 2 új zöld poller a meglévő mellett. A 35. út térképi vonala itt a parkolón ment át: azon a szakaszon nincs külön járda.
- Bölcsőde a 34. út felől: lazacszínű fal, fehér, okker és rózsaszín sávok, kis magas ablakok, kerti ajtók, a bejárat (x −21, z −137) előtetővel és odavezető úttal, két zászló és a kerek címer (x −56,5).
- Nyírt sövény a 34. út déli oldalán (x −50…−6), nyílás a x −37,6 és −20,9 útnál; a helyén álló magas gépi bokrok törölve.
- Fekete rács a 34. út északi oldalán, x 43,6…94 (`src/fences.json`, a drótháló helyett).
- Betonfedlap vasfedéllel (49, −144), karózott fiatal fa (30,4, −149,5), két fekete poszt a 34. út keleti végén (94, −135), két zöld poller (−50,3, −156; −52,3, −156,3).
- Két festett pad a piros pálya szélén (16,8, −93; 22,7, −91,6).
- A fitneszpálya és a 34. út között 18 gépi bokor törölve, két fa koronája 2,8 m-ről indul.
- A sorompó karja meredekebb és szürke.

## A hiánylistából megépült
- „A két fitneszpálya részletei: … festett padok a piros pálya szélén (14,5, -93,7 és 24, -90)”: csak a padok; az oszlopfeliratok és a térkőminta nem.
- „Fekete pálcás iskolakerítés zöld hálóval, sportpályával: kb. 33, -146; …”: csak a rács x 43,6…94 között, zöld háló nélkül; a többi pont nem.

## Hiányzik (fotón látszik)
- Behajtani tilos tábla a parkoló déli végénél: kb. −20, −163.
- Zöld cső vagy oszlop az iskola előtti gyepen: kb. −16, −157.
- Kék krétarajz a járdán: kb. −50, −154.
- Az emelt ágyás sötét földje és alacsony növényei (most fű): kb. −16, −173.
- Bölcsőde: biciklik és a nyugati kerti bejárat részletei (−48, −145); kis rózsaszín szekrény a fal mellett (−31, −143).
- A téri térkő a játékban rózsaszínesebb a fotónál szürke kőnél (közös talajrajzoló).

## Bizonytalan
- A parkoló autói a napok közt cserélődnek; a leggyakoribb elrendezést raktam ki, az irány ±20°.
- A bölcsőde bejárati beugrójának mélysége: az ajtók helye ±1 m.
- A 136. úton a fotón a fitneszpálya felé vezető térkő egyenesebb, és kevesebb a díszfű a képben (15, −118); a meglévő építményhez nem nyúltam.

## Szintek
Magasságot nem mértem, a terephez nem nyúltam.

## Közös fájlok
`src/places.js` (sorompó sora), `src/layouts.js` (111. épület 3–11. fala üres, a saját fájl rajzolja), `src/fences.json` (egy sor kettébontva).

## Ellenőrzés
Fizikai hiba 0, kapu 308 (+1, a bölcsőde bejárata), elzárt 0, burkolt út nélkül 88, mérésből kihagyott autó 47 (változatlan). `tools/compare.py` nem futott: a növényzet pontszáma a törölt bokrok miatt ellenőrzendő.

Páros képek: `tests/out/arato-paros.jpg`.
