# Rozgonyi Piroska utca (Nánási úttól a partig) és a Nánási úti torkolat északi fele

Fájl: `src/streets/rozgonyi-piroska.js`. Fotók: `photos/cross` (2025-09-04, 2026-04-28, 2026-06-25, 2026-07…10).
Mérőrendszer: s = méter (519; -587)-től kelet felé (100°), d = méter délre. Pontosság: hosszában kb. 2 m, keresztben 1 m,
magasságban 1 m. A jelöltlista: `rozgonyi-piroska-jelek.json`.

## Megépült, forrással
- Keresztmetszet: 4,5 m aszfalt (d -2,7…+1,8), gránit kockakő sáv (+1,8…+2,7), sárga szegélykövek, merőleges parkolás
  délen (+2,7…+10,7), falak a d +10,8-on; északon gesztenyesor a földsávban (d -4,3), járda (-5…-6,4), kerítés (-6,5).
- Északi kerítések és kapuk egyenként (zöld háló betonlábazaton, fekete kocsikapu, téglafal, ovális kovácsoltvas kapu,
  lécek, fehér rács, íves kapu, terméskő fal hullámos léckerítéssel, 40-42-es fedett kapu), betonterelők.
- Délen: sarki telek drótkötéllel és kősorral, kukák, garázs, drótháló, betonlábazat hálóval és ciprussövénnyel, kapu, építési táblák.
- Házak: csónakház-szín, krémszín ház napvitorlákkal, palatetős ház, sárga ház, fehér napelemes ház, krémszín társasház,
  a déli négyszintes társasház (nincs a térképen).
- Fák egyenként a talppontból vagy két irányból; oszlopok, vezetékek, lámpák, táblák, tűzcsapok; 34 parkoló autó és a magánparkoló négy autója.
- Torkolat: gyalogátkelő, felezővonal, a Nánási út északi csonkja, sarki zöld kerítés, betonoszlopok, táblák.

## Második kör: lomb, bokrok, aszfalt
- Lomb (s 20…135): 11 öreg gesztenye északon, 4 délen (s 48,5; 74,5; 81,4; 96,3), a korona sugara 4,2…6 m, teteje 10,5…18 m,
  alja az út fölött 4,8…5,4 m, a parkoló fölött 2,4…4,8 m. Új fiatal fák: 41,5 (észak), 56; 60,3; 65,5 (dél).
  A szélességek két irányból (utcahosszban és oldalról felfelé nézve) lettek becsülve, nem mérve: kb. +-1 m.
- 6 magas, tojásdad, nyírt tűlevelű a téglafal előtt (s 38,6; 40,2; 43,9; 45,3; 46,6; 47,9; d -4,4; 1,6…1,8 m).
- A parkoló töredezett aszfaltja: a szegély mögötti törött szél és a hátsó szél panorámánként átrajzolva (s 45…201,5),
  törmelékkel a szélén; 4 kátyú laza kövekkel (s 48,5; 62; 72; 123,5). A repedésrajz és a szél 0,4 m-es cakkjai általános
  felületminta, nem egyenként mérve.

## Közös fájlban változott
- `src/nature.js`: két új fafajta a lista végén (`chestnut` sűrű, széles korona, `sapling` vékony fiatal fa), a kockadobás
  és a többi utca fái nem változtak; az ágak hossza fafajtánként rövidíthető (`arm`).
- `src/terrain.js`: z < -520 alatt a part felé a terep 55 m helyett 160 m alatt ereszkedik le (z -520…-470 között átmenet).
  Ok: a fotókon az utca közel vízszintes és parkolnak rajta, a mi terepünkön 7,5% volt (9 autó lejtős parkolóban).
  Az esés nincs megmérve.
- `partroads` 7 (járda) a torkolatig rövidült, helyette saját keskenyebb járda; 21, 22 a sövény mögé került; 3 keskenyebb.
  `partfences` 1: a partsarki kerítésgyűrű déli oldala helyett a kőfal áll.

## Gyenge vagy bizonytalan
- A lomb világosabb és ritkásabb, mint a fotókon, a piros gesztenyevirág hiányzik; őszi nézetben sárga, a szeptemberi
  fotókon barnás. A törzsek helye +-1,5 m, a koronák mérete becsült.
- A déli társasház mélysége becsült, az ablakosztása egyszerűsített; a mellette álló, part adataiból épülő ház ablakai sötét rácsok.
- A feliratok közül csak az olvashatók kerültek fel; az „ár" a nyári tábor tábláján egy képről leolvasott érték.
- A fotóhelyek 1–4 m-t csúsznak; a sarki kerítés letörése két, egymástól eltérő mérés átlaga.
- A `tests/photo.mjs`, `tests/surface.mjs` és `tools/compare.py` nem futott (a feladat tiltotta): egyezési pontszám nincs.

## Hiányzik
Lásd `docs/hianyzik.md`, „Rozgonyi Piroska utca" sorok.
