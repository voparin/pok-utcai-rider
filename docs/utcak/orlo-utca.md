# Őrlő utca (16, 52, 53)

Forrás: a 2025–26-os 360 fokos utcaképek, a házsarkokhoz igazítva. `s` a térképi vonal mentén, `v` keresztben, méterben. Az út és a beállók 0,3–0,5 m-re, a tárgyak és törzsek 1–1,5 m-re pontosak.

## Megépült
- **Út:** a 16-os és az 52-es aszfaltszéle 10–15 méterenként mérve; szegély, burkolókő sáv, rácsok, aszfaltfolt, beállójelek; az 53-as sáv. A 7-es lépcsőjébe futó 513-as út a lépcső előtt ér véget.
- **Parkolás:** merőleges beállók a 16-os két oldalán, párhuzamos sor a végén, gyeprácsos sáv az 52-esen; csak a képeken látott helyeken áll autó. Az 1–5. ház garázsudvara.
- **1–17. ház (75, 82, 79):** öt szint, falanként ablak- és kapurend, garázskapuk színe, elfordított lépcsők deszkakorláttal, a leolvasott házszámtáblák.
- **66, 68, 69:** négy szint; a 66 és 68 utcai kapuja az utolsó erkélyoszlop előtt, járdával; a rövid déli falak ablakai.
- **Járdák:** betonlapos utak az 1–5., 7–11. és 13–17. ház kapuihoz.
- **Növények:** az 52-es déli fasora törzsenként (kb. 24 törzs), nyírt sövények az északi oldalon, tuja (-134;208), fenyő terméskővel szegélyezett szigeten (16, s 165–172), magas nyárfa (-106,5;100,5).
- **Kis tárgyak:** két utcanévtábla-keret (16 s 8,6; -38,8;165,4), zsákutcatábla (-156,4;145,4), három kuka (16 s 77–79), fakorlátok (-138;161–172), (-101,5;158–165), (52 s 177–191), zöld csőkorlát (16 s 110–125), betongomba (-116,7;163,2).

## Hiányzik
- **`src/buildings.js`** (nem az utca-ügynök fájlja, ezért visszavonva; a 4f567b0 commitban megvan, a 6a41ee7 visszafordításával visszatehető):
  - 75, 79, 82 a `GATED` listába: oromzat az utcai kapuk fölé;
  - 75, 79, 82 átlós erkélydeszkája; most vízszintes léc látszik;
  - 66, 68, 69 véletlen borostyánja: a 68-on most zöld fal látszik, a képeken nincs.
- 66, 68, 69: az első emeleten a képeken ablak van erkély helyett; a falleírás szintenként nem tud eltérni.
- Kapu burkolt út nélkül: 66_1, 66_3, 66_14, 68_3, 68_14, 69_3, 69_14 (oldalsó közök); 69_23 az utcára néz, de minden képen fa takarja.
- Kerítések: zöld deszka a 66 előtt (x -156…-147, z 123), vörös deszka és léckerítés a 68 nyugati végén; fehér rács a 68 földszintjén.
- Táblák: „ŐRLŐ U. 7-9-11” a 82 sarkán, „SZÍNES TV - VIDEO SZERVIZ” a 7-es kapunál. A 79_4 táblái olvashatatlanok.
- Kukák: 16 s 93–99 bal oldal (a képen 6–8, a játékban egy), s 164–167. Fehér hajlított csövek (-130;214).
- Gyeprácson, garázs előtt álló autók (16 s 127 és 131; 82_5, 79_5) és egy autó az 1–5. ház udvarában (z 172): kihagyva, mert behajtón állnának.

## Bizonytalan
- A fasor magassága (13–15 m, nyárfák 17 m) becsült; a képeken dőlt, többágú törzsek a játékban egyenesek.
- A gyeprács rései sötétebbek, mint a képen, ahol lomb fedi a burkolatot.
- A gépi tűzcsap (-200,2;121,1) és (-202,9;125,3) közül a képen csak egy látszik (`src/things.json`, nem nyúltam hozzá).
- A gépi oszlopok (16 s 102–103 és 164, v -10…-12) és az 53-as lámpái (valóságban kb. -121,9;226,5 és -121,4;246) nincsenek ellenőrizve.
- A fák magassága egyenként csak a közeli, feltűnő fáknál van egyeztetve.

## Szintkülönbség
A képeken külön lejtőt vagy lépcsőt nem mértem. A játék terepe a lépcsők és utak alatt (m): (-144,6;184) -0,06; (-159,5;184) -0,15; (-141,5;163) 0,25; (-124;190) 0,01; (-98;155) 0,61; (-79;170) 0,55; (-56;140) 0,91; (-52;175) 0,65.

## Szomszéd utcáknak
- 64, 65, 67, 70, 71, 115: ugyanaz a 13,4 m-es magasság, valószínűleg ezek is négyszintesek; képen nem ellenőriztem.
- A 79_4 fal az Őrlő közre néz: az ottani munkával átfedhet.
- Elzárt kapu: 146 (348;-149), nem ennél az utcánál.
