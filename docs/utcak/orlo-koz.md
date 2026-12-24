# Őrlő köz (18-as és 41-es út)

Forrás: 360 fokos utcaképek 2025–26-ból, a kamera dőlésére javítva, a házsarkokhoz mérve. `s` a térképi vonal mentén, `v` tőle jobbra, méterben. A 18-as délről északra megy (v>0 kelet), a 41-es keletről nyugatra (v>0 észak).

## Megépült
- Úttest a 18-ason: a térképi vonal kb. 2,7 m-rel keletebbre van a valóságnál; szélek s 8–45 között v −5,6 és +0,3, északabbra fokozatosan −4,5 és +0,9 (±0,3 m).
- Kétsoros betonkő szegély nyugaton végig, keleten a gyeprácsok előtt, a 41-es torkolatában és mindkét oldalán. Kiemelt szegély a füves részeknél.
- Világos keresztcsík s 75,2–76,6, sötét foltok s 47,4–48,4 és s 67,6–75, hosszanti varrat, két víznyelő (s 16,5 és 74,5).
- Nyugati parkoló: 23 autó, az 1. és 2. áthúzott kör (s 26,7 és 41,7) és a sávozott mező (s 43) szabad. Kelet: 6 autó gyeprácson, 4 az út szélén. A 41-esen egy autó a ház sarkánál.
- Gyeprács az 50-es, 53-as és 79-es (térképi sorszám) ház garázsai előtt, köztük járdák a kapukhoz; keskeny járda az 50-es ház északi falánál az 5. kapuig.
- Falak: 50_7, 50_8, 53_5, 79_2, 79_3, 79_4 ablak-, erkély-, kapu- és garázskiosztása; 44 garázskapu színnel és fajtával.
- Kapufeliratok: 1., 3., 5. Őrlő köz (fényképről olvasva).
- Fák: ezüstfenyő (−20,4; 161), oszlopos tuja (−19,1; 144,9), lombos fák (−17,1; 126,5), (−14,6; 107,2), (−23,5; 94,8), erdeifenyő (−12,9; 88,3), nagy örökzöld (−38,5; 148,9), boróka (−36,2; 132,9), két lucfenyő (−41; 159 és 162), két tuja az 5. kapunál. Hely ±1 m, a két luc ±2 m.
- Sövények, cserjék, nyírt sövény az északkeleti saroknál, alacsony rozsdás korlát, irányítótábla és zöld kuka (−14,5; 103,5), két lámpa helye javítva.

## Hiányzik
- 79-es ház két utcai kapuja fölött cseréptetős kis oromzat van, a játékban lapos előtető (`GATED` a `src/buildings.js`-ben; közös fájl, nem nyúltam hozzá).
- 79-es ház erkélyein ferde lécezés van, a játékban vízszintes (ugyanott, `diag`).
- 53-as ház kapuja mellett 2 m-es bokor (2,9; 90,6): a kód burkolat miatt kihagyja.
- Esőcsatornák vörösbarna alsó szakasza, klímák fénykép szerinti helye.
- A rozsdás korlát déli oldala (kb. z 163): a térképi járdára esne, a helye nem biztos, csak az északi és keleti oldal épült meg.
- Téglaszínű alacsony elem (−13; 99,5) és sötét fa láda vagy pad (−13,4; 100,8): nem ismertem fel.

## Bizonytalan
- A fényképsorozatok helye egymáshoz képest 2–4 m-t csúszik; a házsarkokhoz illeszkedő sorozatot vettem alapul.
- A nyárfa (11,6; 102,1) fajtája. A 79-es és az 53-as ház kapuszáma nem olvasható.
- Az autók napról napra változnak, a sorok helye és iránya biztos.

## Mért szintkülönbség (a terepet nem módosítottam)
- Az 50-es ház nyugati lábánál a talaj kb. 0,3 m-rel magasabb az útnál, 5 m-en belül.

## Más utcákhoz, közös hibák
- `src/things.json`: két kerekes kuka (−22; 97,3) a parkolósor északi végén áll, fényképen nincs ott. A sárga fedelű (−24,9; 159,7) valós: a fényképen egy kék és egy sárga áll ott, a játékban csak egy.
- `src/plants.js`: a régi ezüstfenyő-bejegyzés (−22,5; 163,5) fölösleges, a saját fájlom kiveszi.
