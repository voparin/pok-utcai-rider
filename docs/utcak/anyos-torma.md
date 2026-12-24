# Ányos utca és Torma Károly utca (szélső utcák)

`src/streets/anyos-utca.js`, `src/streets/torma-karoly-utca.js`. s = méter a térképi vonalon; a koordináták (x, z) méterben.
Forrás: 360°-os fotók hálós, felülnézeti és oldalnézeti képei. Keresztben 1-2 m, hosszában 2-4 m.
Záró képlap: `tests/out/anyos-torma.jpg` (8 pár; a repóban nincs).
Ellenőrzés: fizikai hiba nincs, kapu 317 (313 volt), elzárt 0, burkolt út nélkül 88, kimaradt autó 43 (44 volt).
Ez nem családi házas környék: mindkét utca a négy-ötemeletes házak között fut.
Az úttest vonala a gépi mérésé (`src/roadfit.json`): a fotók ezt igazolják, a térképi vonal az Ányos déli felén 4-6 m-rel keletebbre van.
A `tools/gridview.py` a térképi vonalhoz rajzolja a hálót, ezért ott a v nem az úttesthez mért.

## Ányos utca (s 210-310)
- Keleten a 161-es ház előtt gyephézagos kövezett előtér (eddig fű), merőlegesen álló autókkal, beton járdalapok.
- A 161-es ház nyugati fala (`161_23`, `161_26`): sötétzöld garázskapuk sorban, kapuk, üzlet helye, boltíves kapualj (sötét nyílásként).
- Nyugaton két aszfaltos parkoló: s 222-235 (három autó a garázsok előtt, behajtóval) és s 262-295 (merőleges sor, a fánál megszakítva).
- Folyókasor mindkét szélen, három tuja saját ággyal, egy tűzcsap.

## Torma Károly utca
- Folyókasor mindkét szélen s 190-345, 424-466, 482-505.
- Járda a déli szakasz déli oldalán (s 385-420) és a keleti vég északi oldalán (s 512-550).
- A keleti kanyarban (s 492-522) a gépi fűcsík helyén aszfalt.
- A 135-ös ház: „Kozmetika & Makeup”, „Ügyvédek” és „HEG-MEN” tábla, fehér rácsok, ajtó üvegtetővel, kavicságy.
- A parkoló sorok a gépi mérés szerint maradtak: a fotókkal egyeznek.

## Kivéve
- Az Ányos s 210-310 sávjában (x -404…-371) a gépi parkolók és autók; helyettük a fotókról sorolt autók állnak.
- A HEG-MEN tábla elől a gépi bokor (-413, -177). Fát nem vettem ki.

## Más fájlhoz nyúltam
- `src/layouts.js`: `161_23`, `161_26`, `135_10`, `135_12`. `src/looks.js` `GARAGE_DOORS`: `161_23`, `161_26`.
- `src/signs.js` `EXTRA`: Kozmetika, Ügyvédek, Heg-Men.

## Hiányzik (a `docs/hianyzik.md`-be való)
- Ányos s 0-90 (-402,-503 … -408,-455): nincs helyi fotó. s 90-210 csak egy-egy nézetben ellenőrizve, nem módosult.
- Torma s 0-180 (-410,-441 … -504,-356): az úttestről nincs fotó, gépi állapot. A fotók a szomszéd gyalogutakon készültek.
- Torma s 350-385 és 550-554: nem néztem meg.
- Átjárható boltív a 161-es házban (-376,-255); a 161-es barna oromfalai, ereszei, lépcsőházi üvegsávja nem a fotó szerinti.
- 164-es ház keleti oldala (-478…-482, -285…-335): lépcsők fehér korláttal a lejtős fűben, bordó sövény a fal előtt.
- Félkész, állványos ház a déli szakasszal szemben (-483,-143), piros állvány, zöld oszlop; a játékban kész ház.
- Kamerás oszlop (-498,-256) és ecetfa-bozót mellette; motorkerékpár-parkolás a 162-es mellett.
- Pollersor (-461,-145); sárga/fehér útfestések, csatornafedelek, útfoltok mindkét utcán.
- Betonoszlopok (Ányos -392,-291; -395,-229); az Allatorvos-tábla a fenyőnél (-393,-262).
- 135-ös ház: oszlop és ferde csövek a sarkon (-405,-179), a többi üzlet.

## Bizonytalan
- Az autók száma fotónként változik; az Ányos keleti szélén álló három hosszanti autó (z -268…-253) egy-két felvételből.
- A folyókasor a Torma nyugati szárán csak s 190-240 között látszik tisztán; délebbre a kocsik takarják.
- A tuják magassága becslés (6-10 m).

## Szintek
Nem mértem, a terephez nem nyúltam. A 164-es ház kapuihoz lépcső vezet fel (lásd fent).

## Szomszéd utcák
- A 302-es gyalogút (z -258) a Torma és az Ányos között nem módosult.
