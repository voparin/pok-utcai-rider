# Sulyok utca (40. és 42. vonal)

Forrás: 2025-26-os 360 fokos fotók függőlegesre állítva, a 53-as, 54-es, 50-es és 84-es ház homlokzatához és kapuihoz igazítva. A fotósorozatok az utca mentén 2-5 m-t csúsznak, ezért a helyek ±1-2 m pontosak. Helyek: x, z méterben.

## Megépítve
- Úttest: 2,85 m mért aszfalt (a játékban 3,02 m, a két széle a folyóka alatt), két oldalt süllyesztett betonkő folyóka, kiemelt szegély nélkül. Eddig 6 m széles volt. A déli szakasz tengelye 1,3-1,9 m-rel nyugatabbra került.
- A parkban nincs úttest: két 2,7 m-es aszfaltút, négy lapos ösvény, bejáratonként három kőoszlop, egy szikla.
- Gyephézagos kő a garázsok előtt mind a négy háznál, 1,2 m-es járdasáv a fal mellett, út mind a nyolc kapuhoz.
- Homlokzat: a négy utcai fal ablak-, erkély- és garázsrendje falanként leolvasva (14 egyforma mező), a garázskapuk színe, az üvegezett kapuk a házvégeken, a nyolc kapufelirat; a kapuk szintben, lépcső nélkül.
- Autók: 14 hely, ahol a legtöbb fotón állt autó.
- Növények: kőris a 8-as kapu előtt, tiszafák a 7-esnél, tuják az 5-ösnél és az 1-esnél, nyírott sövény az 1-es kapu útja mellett, öreg nyár a déli parkbejáratnál, platán az úttest mellett (45,6, 168,2). A park közepéről négy gépi fa kikerült (48,5, 113,5; 42,5, 103; 62, 109; 71,5, 110,5): a fotókon ott gyep vagy út van. Három karózott fiatal fa.
- Tárgyak: két utcanévtábla-keret, zöld kútoszlop két aknával, virágládák, szemetes (38,7, 96), öt kettőzött lámpa és egy kettőzött pad törölve vagy áthelyezve.

## Közös fájlok
- `src/layouts.js`, `src/porches.js` (NAMES), `src/looks.js` (GARAGE_DOORS): 53_8, 54_5, 50_5, 84_8.
- `src/geo.js`: a `roads` sorban a 0 szélesség rést hagy; új mező: `pavers` (gyephézagos kő sokszögként).
- `src/props.js`: új mező: `nobenches`. `src/buildings.js`: e négy falnál nincs kapulépcső. `src/street.js`: hat saját kőoszlop helye.

## Hiányzik vagy bizonytalan
- A 84-es ház 13. garázsa (z kb. 164) tiszafa mögött van, nem látszik: üres fal maradt.
- A 53-as ház délkeleti sarkánál álló sűrű örökzöld (49,2, 82) magassága (12 m) becslés, a teteje a képeken nem látszik.
- A dőlt törzsű fák (kőris, nyár, park) a játékban egyenesek.
- Nincs meg: jukka a déli torkolatnál (kb. 46, 171), talajtakaró ágyás z 160-168 keleten, motor a 4-es kapunál, klímák és redőnyök lakásonként, aszfaltfoltok és repedések, víznyelő (43,9, 146,1).
- A narancs bogyós bokor (53,6, 130,2) sárgás lombú, bogyó nélkül.
- A torkolat íves folyókája egyenes.
- Szintkülönbséget a fotókon nem találtam; szintet nem mértem.

## Szomszéd utcáknak
- Vízimolnár utca: a torkolatnál a folyóka z kb. 32,3-nál keresztben átfut az úton.
- Lőpormalom utca: a 44,6, 176,3-as platán lehet, hogy ugyanaz a fa, mint az itteni 45,6, 168,2-es; a fotókon a járdától északra áll. Nem nyúltam hozzá.
- Őrlő köz: a parkbeli út (27,8, 100,8) pontban csatlakozik; a [23,1, 104,5] lámpát a fotókon 25, 105,4 körül mértem.
- Tóga utca: a kőoszlopok helye a parkból nézve kb. 73,1, 111,7 és 75,8, 112,9, a játékban egy áll 89,6, 108,4-nél; ellenőrizendő.

## Ellenőrzés
`tools/street-check.sh`: fizikai hiba nincs (a munka előtt sem volt); kapuk 265, elzárva 1, út nélkül 121 (előtte is 1 és 121); bejárhatóság mind 1. Összevető pontszám (`tools/compare.py`) nem futott.
