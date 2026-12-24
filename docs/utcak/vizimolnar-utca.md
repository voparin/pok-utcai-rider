# Vízimolnár utca (542., 543., 2. út és mellékutak), 2026-12-24

s = méter az út térképi vonala mentén, v = tőle jobbra. 542: észak felé, 543: északnyugat, 2: nyugat, a végén dél. 38: kelet, 36: észak, 354: dél, 101: észak, 25: nyugat, majd észak, 366: hurok (észak, kelet, dél).

## Mérés
- 2025–26-os 360°-os fotókból kiegyenesített talajsávok és hálós képek, egymás mellett a játékkal.
- A GPS sorozatonként csúszik: a fő vonalon (34, 20) körül 8 m-t, a 36. úton két sorozat 2–3 m-rel tér el (a középértéket vettem).
- Pontosság: keresztben 1–1,5 m, hosszában 1–3 m; a 2. út s 400–540 és a mellékutak autói 2 m.

## Ami épült, fő vonal
- Úttest mért középvonallal (2. út 5,4–5,8 m, 543. 4,5 m, 542. 5,6 m), kétsoros folyóka, javítási foltok.
- Merőleges parkolósávok, 216 autó (több fotó összesítése); a 430–432. járda a parkolók mögött.
- Kiszélesedő torkolatok, előterek; a 72-es udvara három konténerrel; ferde parkoló a 74-es előtt.
- Talajjavítás: parkolótér a 2. út elején (163…188, 44…62), a 76-os udvara, az 542. torkolata.

## Ami épült, mellékutak
- 38., 36., 354.: a folyókákkal együtt kb. 4,1–4,7 m burkolat (eddig 6 m; a 38. aszfaltja 3,7 m), a csatlakozások lekerekítve, folyóka, gyephézagos előterek, autók hely szerint.
- 38.: északi ferde parkoló három autóval, két járda észak felé, nyírt sövény s 23–35.
- 36.: forduló a füves sziget körül, aszfaltos behajtók a nyugati háznál.
- 101.: a hiányzó nyugati párhuzamos autósor (s 62–93), rönkkorlát s 20–43, zöld hirdetőoszlop (-271, 13). Az úttest a gépi mérés szerint jó, nem változott.
- 366.: a keleti szakasz (s 29–79) nem autóút, hanem 2,2 m-es gyalogút bokrok között, két rövid leágazással; eddig 3–8 m-es úttest volt.
- 366. utólagos mérés: a gyalogút aszfalt, 1,7–2,0 m (szegélykővel kb. 2,2 m), mellette bokrok és lombos föld, nem fű; a közepe a fotók szerint v ≈ -0,4 (eddig -1), a lekerekített aszfaltos sarok (-76…-66, -62…-52) pótolva.
- 25.: nem változott; az úttest és a két párhuzamos autósor két nézetben egyezik a fotókkal.

## Nem készült el
- 2. út s 182–262: egyetlen dőlésjavított fotó sincs s 187 után, az úttest és az autók a gépiek.
- 25. út s 0–48 (parkoló a végénél) és a 366. s 0–29, 80–125: gépi állapot, csak szúrópróba.
- Fák egyenként, lámpák, homlokzat, kapuk, cégtáblák, szintek: sehol nincs végignézve.

## Hiányzik (fotón látszik)
- Kék tábla (271, 250); zöld oszlop a füves szigeten (120, 45); sárga-fekete oszlopok (-288, 80); festett X jelek (2. út s 600–632 dél).
- A 76-os kapujához vezető út (-130, -28). Egy parkoló autó a 366. sarkánál (s kb. 37, kb. -69, -56; három fotósorozaton).
- Autók, amelyeknek a helyén a játék kapuhoz vezető utat rajzol: (289, 121), (208, 15), (210, 0). Vagy az út, vagy az autó helye pontatlan.
- Guruló kukák a 38. s 72 (348, 170) és a 354. s 40–44 (211, 38) mellett; egy kiszáradt fenyő a 366. gyalogútnál (-62, -61).
- 36. út s 46 körül a két oldalon beton előtér; a játékban részben gyephézagos kő és száraz fű.

## Bizonytalan
- A 74-es ferde parkolójának és udvarának helye 2–3 m; a -73…-67, -46…-36, -169…-163 előterek határa becsült.
- A 2. út s 130–165 északi parkolója egy sorozatból való.
- A 366. bokrainak magassága és helye becsült (két-három fotó); a 101. oszlopa egy fotóból mért.
- A 354. nyugati oldalán s 40–54 párhuzamosan álló autók félig a sávon: a fotón is ott állnak, a pontos hely 1–2 m.

## Szintek
Nem mértem, a domborzathoz nem nyúltam.

## Szomszéd utcák
- Vízimalom sétány: a 72-es (-198, -8) és 74-es (-239, 24) kapu burkolt úton elérhető.
- A 38. keleti vége (s 65–81) a Városfal közé, a 36. nyugati oldala s 40–55 a Tóga utcáé: nem nyúltam hozzá.

## Ellenőrzés
- `tools/street-check.sh`: fizikai hiba 0, kapu 313, elzárt 0, burkolt út nélkül 88, kimaradt autó 44 (mind változatlan).
- A növényzet- és talajegyezést (`tools/compare.py`) nem futtattam (tiltott).
- Páros képek: `tests/out/vizimolnar-mellek.jpg`, `tests/out/vizimolnar-talaj.jpg`.
