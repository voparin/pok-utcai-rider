# Csónakház utca (23. és 72. út)

Forrás: a két út utcaképei (18 felvételi hely), a térkép és a fák jegyzéke. A képpár-összevetés 14 felvételi helyről, legfeljebb kb. 27 m-enként készült.

## Megépült (`src/streets/csonakhaz-utca.js`)
- Úttest mindkét ágon mért szélességgel, kockakő folyóka, szegély.
- Északi rész (z -220…-158): világos beton parkolózsebek és kocsibehajtók, felfestett mozgássérült-hely, P tábla „2 x” kiegészítővel (364,45, -167,4).
- Déli rész (z -140…-86): garázsok előtti sávok; nyugaton beton + fű, keleten beton + gyeprács.
- 72. út: kavicsos parkoló, gyeprácsos hely, kőszegélyes ágyások, borostyán a 148-as végfalán.
- A 139, 142, 146, 148 utcai homloklapja tábláról táblára (ablak, erkély, garázskapu színe).
- 139 és 142: piros féltetős lépcső; 146 és 148: zöld szélfogó, piros vázas oldal, fehér kapu házszámmal.
- Hat süllyesztett földszinti kapu, mindhez burkolt út.
- Két zöld szellőzős kukatároló (343,3, -151,85 és 397,4, -143,35), hullámlemez kerítés a 146 sarkánál, élelmiszerbolt ajtaja és megállító táblája, óriásnád (390, -211).
- A 146-os ház elzárt kapuja (348, -149): a képen a valódi bejárat 345,56, -148,9-nél van, a kukatároló és a kocsik közötti járdán át. Így épült meg.

Pontosság: a falak menti méretek a képekből háromszögelve, becsülten 0,2–0,5 m; a 72. út két végén (x < 325 és x > 404) gyengébb.

## Hiányzik vagy eltér
- Fehér kocsi a füvön a 142 kapuja mellett (387,6, -181,5): a szabály nem enged kocsit gyepre.
- A cédrus melletti, úttal párhuzamos kocsi (364,6, -92,6).
- Kékeszöld tábla a 148 végfalán: a felirata nem olvasható.
- A bolt második, kisebb cégtáblája (146, sarok).
- Klímák, redőnyök, erkélyek egyedi beépítései: a játékban nem a képek szerinti helyen vannak.
- A 146 és 148 lépcsőinek alsó, legyezős fokai egyenesek; a tető a képen barnás, a játékban üveges.
- A 146 bejárata melletti ablak a játékban osztott üvegfal.
- A sötét lomb: a képeken több bokor őszi, vörös; a játékban zöld.
- A kukák helye képenként más; a játékban egy állapot látszik.

## Szintek (a terephez nem nyúltam)
- Északon a járda kb. 0,27 m-rel van az út fölött, a lépcsőház padlója kb. 1,77 m-rel.
- A 142 lábazata a játékban 0,3–0,6 m-rel magasabban van a talajnál, ezért ott a lépcső több fokkal ér le, mint a képen látható 10.

## Közös fájlok
- `src/layouts.js`, `src/looks.js`: csak a 139, 142, 146, 148 sorai.
- `src/porches.js`: új `hood` tető, `cage` oldalváz, `foot` (talajig érő fokok); csak e négy ház kéri.
- `src/street.js`: a tűzcsap 385, -178 helyett 382,8, -173,3.
- `src/things.json`: kivéve 3 téves P tábla (353,1, -149,3; 346,1, -157,3; 358,7, -168,8), 3 téves kuka (380,3, -193,5; 368,1, -146,8; 372,6, -146,3), a zöld akna (344,9, -152,4; saját tároló van helyette) és 2 tábla a nádasban (lásd lent).

## Szomszéd utcáknak
- Kadosa utca: az elsőbbségadás- és a lakó-pihenő tábla (387, -207,9 és 388,6, -210,1) a nádban állt, kivettem. A képek szerint a torkolathoz, kb. 381,6, -222,7-hez valók; ott még fel kell állítani.
- Kadosa utca: lámpa 390, -225,4 körül ellenőrizendő; egy ottani parkoló kocsi (389,6, -220,3) nem fér el, kimarad.
- Aknafedelek kb. 3 m-rel odébb: mért helyük 378, -212,8; 376,3, -199,3; 375,7, -191,2. Nem javítottam.
