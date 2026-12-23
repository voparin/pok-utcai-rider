# Tóga utca (4-es, 71-es, 523-as, 173-as út)

**Mérés.** 2025–26-os 360 fokos fotók. s = méter a térképi vonal mentén, v = méter jobbra tőle. A `roads` sorok bizonyítéka: saját felülnézeti kép és hálós kép, a házsarkokra rávetítve. A `streetstrip.py`-t nem használtam.
- 4-es út: a 84, 47, 52 és 54 sarka kb. 1 m-en belül esik a fotóra. Pontosság ±0,5 m, s mentén egyes fotóknál 4 m hiba is van.
- 71-es: a fotók helye 1–3 m-t téved, a 47 sarkához, az 52 falához és a 7., 8., 9. kapuhoz igazítottam. Pontosság ±1–1,5 m.
- 523-as: az 57 és a 92 sarka alapján, ±0,7 m. 173-as: a 91 és a 96 alapján ±0,5 m; a 92 nyugati fala a fotón 1,5–2 m-rel keletebbre látszik, mint a térképen.
- Közben új fotók érkeztek, ezekből javítottam a 173-as út keleti oldalát, és olvastam le a 4-es kapu feliratát.

## Megépült
- 4-es: 5,5 m aszfalt (a gépi mérés 8 m-ig ment), két oldalt világos betonkő folyóka, a keleti oldalon végig merőleges, aszfaltos beállók (s 14–75, 82–142), mögöttük járda, a nyugati oldalon gyeprács és járda a garázsok előtt.
- 4-es autói: 25 keleten, 6 nyugaton, ott, ahol a fotókon a legtöbbször állt autó; a fotókon üres helyek üresek.
- 71-es: 3,4 m-es sáv folyókákkal, északon 2 m járda a 9-es ház előtt, terméskövek a déli szélen, két alacsony lámpa: 148,121 és 99,114.
- 523-as: 3,2 m-es út, zsákutca tábla (96,6;195,6), sövények, nyírek; a déli végén két kőoszlop (91,7;227,4 és 90,5;227,2). A 173-as út itt külön kezdődik, így a forgalom nem megy át az oszlopokon.
- 173-as: 3,5 m-es út (6,6 volt), rácsos vízelvezető, térköves járdák, lábazatos barna deszkakerítés fehér oszlopokkal (nyugat), barna és zöld kerítés (kelet), tujasor, rácsos betonoszlopok, kábelszekrény, virágtartó téglák, tűzcsap (93,5;231,2).
- Házak: a 91, 92, 94, 96 szintszáma és színe; a 84, 47 garázskapuinak színe; a 47 északi falán a kapu 3,8 m-rel nyugatabbra; feliratok: Tóga u. 4, 6, 8 és 7.
- Fák egyenként: erdeifenyő 118,104; ezüstfa 132,112; szomorúfűz 113,121; juhar 132,121; tuja 107,176.

## Hiányzik
- Oszlopos tuják a gyeprács kivágásaiban: 138,9;80,8 – 138,7;84,4 – 138,4;86,2 – 119,82 – 117,82 – 132,143 – 131,149 – 130,161. A `src/geo.js` 177. sorának listája („earth round the trees”) nem bővíthető utcafájlból; egy `earth: [[x, z, r]]` mező megoldaná.
- Lapos tető a 91-es és 96-os házon, manzárdtető, üvegtégla ablakok és napelem a 94-esen, redőnyök és ajtó a 92-esen: közös kód kellene hozzá.
- A rózsaszín virág a 71-es út déli oldalán álló fán (s 60): csak a lomb van meg.
- A 47 északi falának keleti 3,8 m-e a valóságban beugró erkélyes rész, a játékban sima fal.

## Bizonytalan
- A 84 keleti kapui a fotón 1,5–2,5 m-rel délebbre látszanak. A kapuk és garázsok sorrendje egyezik, ezért nem mozdítottam.
- A terméskövek pontos száma; a 173-as úton álló két autó egy-két fotón látszik.
- A 48, 52, 54 `_8` falai ugyanazt a sort használják, mint korábban a 47: ezeket nem ellenőriztem.
- A 4-es út északi végéről (s 150) és a 71-es nyugati végéről (s 5) nem volt használható, helyben lévő fotó.
- Az 523-as út mentén a játék szegélyt rajzol, a fotón nincs.

## Szintek
Az 523-as lejtő magasságát nem mértem meg fotóról; a játékban lévő 1,85 m-hez nem nyúltam.

## Szomszédoknak
- Malomkerék utca: a 429-es járda közös. A `toga-utca.js` sora érvényesül, z 46-tól északra a `malomkerek-utca.js` számait másolja: ha ott változik, itt is át kell írni.
- Vízimolnár köz: piros tűzcsap a 71-es út keleti végénél, a 9-es kapu előtt; két zöld kuka 196,118 körül.
- Lőpormalom utca: az 57-es ház északkeleti sarkánál zöld mellvédes lépcső látszik.
- `docs/hianyzik.md`-ből megépült: két kőoszlop 92,228; barna kerítés 91,229 / 88,249 / 93,266; kettős villanyoszlop 87,265.
