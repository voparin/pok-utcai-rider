# Római tér (43. gyalogos út) és Római sétány (310., 480.)

Forrás: a 360°-os utcafotók (csak a már letöltöttek). A helyek pontossága kb. 1–3 m (a fotók GPS-e ennyit téved); magasságok és színek szemre, a fotókról.

## Ami már megvolt (nem építettem újra)
Térórás hely a padokkal, napernyők, virágoszlop a téren; nyolcszögű szökőkút és a domb a sétány parkjában; boltfeliratok (`src/signs.js`); padok, szemetesek, lámpák, tűzcsapok, pollerek a gépi adatból. A dombhoz nem nyúltam.

## Mi épült
- Burkolat: a csarnok keleti oldala a falig (eddig fű és fölösleges oszlopsor), a délnyugati nyitott sarok, a megállótér a sétány déli végén, a gyógyszertár előtti sáv.
- Csarnok (498) délnyugati sarka nyitott: hat krémszín oszlop, hátrébb üzletfal, bordó párkány a „Közel van hozzám. Közel áll hozzám.” felirattal.
- Csarnok keleti oldala: barna fa rácsablakok krém pillérekkel, narancs sáv a fodrászatnál. Lipóti pékség: fehér fal, sötét keretes ablakok, csíkos lábazat, ajtó, asztalkák, a keleti falon csomagautomata és sötét péksüteményes mező.
- 124: a fekete és a narancs oromzatos homlokzat küllős íves üvegezéssel, közöttük barna fa árkád. 138: gyógyszertár földszintje cseréptetővel, két ajtóval, postaládával; emeleti íves ablakok.
- Tér: hét virágoszlop háromlábon, zöldségstand ládákkal és két napernyővel, két nyitott fehér napernyő asztallal és székekkel, négy karózott fiatal fa, a déli vak fal előtt földes ágyás cserjékkel.
- Térórás: a repkényes oszlop helyett két tuja (`src/street.js`).
- Sétány: sötét kétkorlátos kerítés a megállótér mögött (480. út s 12–24), emelt téglaszegélyű ágyás (s 138–146, keletre), alacsony betonszegély (310. út s 4–20) és hosszú betonfolyóka (s 206–230), négy szikla, fehér tetejű szemetes és fehér doboz (310. út s 210–213).

## A hiánylistából megépült
- „Nagy szikla a füvön: kb. -323, -286”

## Hiányzik (fotón látszik)
- A 498 nyitott sarkába nem lehet bemenni (az ütközés az alaprajzot követi): kb. -463, -10.
- A sétány fáinak koronája a játékban jóval mélyebbre lóg és sűrűbb, mint a fotókon (törzs 3–4 m-ig csupasz, ritkább park): 480. és 310. út végig. Fánként nem javítottam.
- Barna deszkakerítés és kapu a narancs ház kertjénél: kb. -418, 45.
- Sorban álló fekete székek a terasznál: kb. -391, -57 (hiánylista: -383, -54).
- A 138-as ház tetőablakai, az emeleti ablakok plakátjai, a kék cégér: kb. -414, 15.
- 124 íves sora: a kirakatok egyedi színei, a „ROMA” és a többi cégér faragása, türkiz teraszbútor, hordók: kb. -446, 19.
- Lipóti plakátja (ember, szándékosan nincs), zöld ajtó a keleti falon (a csomagautomata régebbi fotón): kb. -422, -8.
- A sétány padsorán kívüli karózott fák (310. út s 265, 345), kőrakások a fák között, villanyszekrények.
- Kisebb padlórajzok, rácsok, biciklitámaszok a nyitott sarokban.

## Fotó nélkül (nem nyúltam hozzá)
A csarnok északi oldala és a 43. út északi szakasza (z -66…-75); a 310. út északi vége (s 380-tól). A 498 nyugati oldala (parkoló felőli) nem tartozott ide.

## Bizonytalan
- A virágoszlopok, a stand, a napernyők és a karózott fák helye ±2 m; a standok, székek naponta változnak.
- A 310. út esti fotói nem használhatók; ott kevés nappali kép volt.
- A sétány burkolata a fotókon szürkébb a játékbeli térkőnél; a közös talajrajzolón nem változtattam.

## Szintek
Magasságot nem mértem, a terephez nem nyúltam.

## Közös fájlok
`src/geo.js` (új `plaza` mező az utcafájlokhoz), `src/buildings.js` (498 10–11. fala nem rajzolódik), `src/street.js` (tuják a térórásnál).

## Ellenőrzés
Fizikai hiba 0, kapu 313 (+5: fodrászat, pékség, két gyógyszertári ajtó, narancs homlokzat), elzárt 0, burkolt út nélkül 88 (változatlan), mérésből kihagyott autó 44 (változatlan). `tools/compare.py` és `tests/photo.mjs` nem futott: a talaj- és növényzetpontszám kiadás előtt ellenőrzendő.

Páros képek: `tests/out/romai-paros.jpg`.
