# Malomkerék utca (way 17), 2026-12-23

**Mérés.** A környéken 182 megfelelő fotóból 94 van meg helyben, csak ezekből dolgoztam. A fotókat függőlegesre állítottam, és a 113-as, 118-as és 149-es ház sarkaihoz igazítottam. A két homlokzat közti 20,4 m csak 1,63 m körüli kameramagassággal jön ki (az eszközökben 1,8 m van), ezért a hálós képről olvasott távolság itt kb. 10 %-kal nagy. A gépi úttestmérés a két ház között kb. 2 m-rel keletre csúszott. s = méter a Tóga utcától, v = méter jobbra.
Pontosság: keresztirányban a két ház között kb. 0,3-0,5 m; a kanyarnál és a Vitorla utcánál (s > 90) 1-2 m.

## Ami épült (fotóról, a játékban megnézve)
- Úttest a teljes hosszon, saját középvonallal; a két járda -3,9..-2,6 és 4,05..5,3 között, nem a kihajtókon át.
- Világos betonkő folyóka mindkét oldalon, a lépcsők előtt megszakítva; a kanyar után is két sáv.
- Kiemelt szegély: s 5-19,5 nyugaton, s 3-43 keleten, a lépcsők előtti rövid szakaszok, a kanyar belső íve.
- Autók: hosszanti sor keleten, merőlegesen a garázsok előtt nyugaton. A hely fotókról, de több fotó összesítése, nem egyetlen pillanat.
- 3 beton virágláda (s 28, 62, 75), 4 betoncsonk, 2 zöld szellőzőoszlop (139,-58 és 142,-77), sárga „Vigyázz!” gyerekes tábla.
- Garázskapuk színe sorban: 118-as keleti fal (15 a 16-ból), 113-as nyugati fal (8).
- A 118-as kapuinak lapos, zöld keretes előteteje az íves helyett (a ház minden lépcsős kapuján).
- Burkolt út a 118-as belső sarkában lévő földszinti ajtóhoz (130,-56).
- Fák: hárs a kihajtók közt (134.6,-21.1) és (136.4,-37.4), fiatal fa (136.2,-47.8), kerek koronás fa a kanyarnál (134.8,-65.2), két fenyőféle és egy nyír a 118-as déli végénél. Két lámpa a mért helyére került.

## A 121,-26-os ajtó
Nincs elzárva. A 118-as nyugati, belső udvari oldalán van, az udvar délen nyitott, akadály nincs. A `tests/doors.mjs` 40 000 cella után abbahagyja a keresést, és ezt elzártnak írja. A korlátok nélkül a 118-as háznál 0 az elzárt ajtó, burkolt út viszont nem vezet ehhez az ajtóhoz. Az udvarról nincs helyi fotó, ezért nem építettem utat. A listán lévő többi „elzárt” ajtót is érdemes így újraszámolni. A tesztet nem módosítottam.

## Bizonytalan
- A déli két fenyő és a nyír helye kb. 3 m, a fajuk távoli képről; lehet, hogy sűrűbb, tujaszerű fák.
- A „Vigyázz!” tábla a fotón 144.4,-68.4-nél áll; a játékban ott a Silvanus sétány burkolata van, ezért 145.4,-65.9-re került. Az alsó felirata nem olvasható, kimaradt.
- A 118-as első (legdélebbi) garázskapujának színe nem látszott jól, a régi szabály festi.
- A hársak magassága becsült (8 és 10 m).

## Mért eltérés, amihez nem nyúltam
- A keleti park füve 144,30 körül kb. 0,7-1 m-rel magasabb az úttestnél (két irányból bemért fa töve); a játékban 0,1 m-rel alacsonyabb.
- A bejárati lépcsők a faltól kb. 5 m-ig nyúlnak ki, a játékban 3,8 m-ig (közös méret, `src/porches.js`).
- Csatornafedél: a valódi helye s 27,8, v -0,2 (kb. 137,5, 8,3), a játékban 134.7,7.7, a járdán (`src/things.json`).

## Hiányzik
- Nyírt sövénykocka a 118-as első kapuja mellett: kb. 129, 5.
- A nyugati járda virágládája s 6-13 között: kb. 132, 26.
- Növények (jukka, örökzöld bokrok) az északi szellőzőoszlop körül: kb. 138, -57.
- A 113-as kapuin lévő osztott üvegű fehér ajtó és a házszám („3”).

## A szomszéd utcákra tartozik
- Silvanus sétány (way 32): a valódi füves sziget (kb. 145,-66-tól északnyugatra) helyén a játékban útburkolat van.
- „Silvanus sétány” tábla fehér csőkereten: kb. 146,-68; „Malomkerék utca 1-8 / Silvanus sétány 15-27” tábla: kb. 126, 32.
- Lila masszázsszalon-kirakat a 113-as északi végén: kb. 162,-56.
- Vitorla utca: magas nyírt sövény a 149-es előtt (kb. 125..135, -93), gyalogosveszély-tábla kb. 138,-83.
