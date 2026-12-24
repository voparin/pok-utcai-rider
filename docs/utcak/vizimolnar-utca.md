# Vízimolnár utca (542., 543. és 2. út), 2026-12-24

s = méter az út térképi vonala mentén, v = tőle jobbra. 542: észak felé, 543: északnyugat felé, 2: nyugat, a végén dél felé. A kb. 1565 m-ből a fő vonal kb. 950 m-e készült el; a mellékágak nem.

## Mérés
- 2025–26-os 360°-os fotókból kiegyenesített talajsávok az út mentén, egymás alatt a játékkal.
- A GPS sorozatonként csúszik: a (34, 20) körüli sorozatnál a 53-as ház sarkaiból és kapujából visszamérve kb. 8 m-rel nyugatabbra és 3 m-rel délebbre volt a kamera. A s 125–180 közti autókat ennyivel javítottam.
- Pontosság: keresztben 1–1,5 m, hosszában 1–3 m. s 400–540 között a sorozat eltolását csak a házfalakhoz igazítottam, ott 2 m is lehet.

## Ami épült
- Úttest mért középvonallal: 2. út 5,4–5,8 m, 543. 4,5 m, 542. 5,6 m (eddig gépi 6–8 m).
- Kétsoros betonkő folyóka a szélén, néhány javítási folt.
- Merőleges parkolósávok mindkét oldalon, és 216 autó hely szerint (több fotó összesítése, nem egy pillanat).
- A parkolókon átfutó járdák (430., 431., 432. út) a parkolók mögé kerültek.
- Négy kiszélesedő aszfaltos torkolat, három előtér; a 72-es előtti aszfaltos udvar három fémkonténerrel; ferde parkoló a 74-es előtt öt autóval és járdával a kapuhoz.

## Nem készült el
- Mellékágak: 38. (81 m), 36. (73 m), 354. (75 m), 101. (117 m), 25. (128 m), 366. (125 m), 576. (13 m): gépi állapot maradt, nem néztem páros képen.
- 2. út s 182–262 (a 366. csatlakozása, a kanyar): nincs használható dőlésjavított fotó, az úttest és az autók a gépiek.
- A fő vonalon sem: fák egyenként, kerítés, sövény, lámpa, homlokzat, kapuk, szintek.

## Hiányzik (fotón látszik)
- Kék lakó-pihenő jellegű tábla az 542. út jobb oldalán, kb. 271, 250 (becsült).
- Zöld oszlop (tűzcsap?) a száraz füves szigeten a 2. útnál, kb. 120, 45 (becsült); maga a sziget s 45–58 között csak részben van meg.
- Sárga-fekete csíkos oszlopok az északi parkolónál, 2. út s 575, kb. -288, 80.
- Festett X jelek a parkolóhelyeken, 2. út s 600–632 déli oldal.
- A 76-os kapuja (-130, -28) burkolt út nélkül maradt: odáig nem látszik burkolat.

## Bizonytalan
- A 74-es ferde parkolójának autói (-227…-232, 14…29): a helyük 2–3 m-re pontos, a szögük becsült.
- A 72-es udvar határa és a konténerek helye kb. 2 m-re pontos.
- A -73…-67, -46…-36 és -169…-163, -18…-11 előtér a fotón autókkal burkolt; a határa becsült.
- s 130–165 (2. út) északi parkolója a javított sorozatból való, egy másik sorozattal nem igazoltam.

## Szintek
Nem mértem, a domborzathoz nem nyúltam.

## Szomszéd utcák
- Vízimalom sétány: a 72-es (-198, -8) és 74-es (-239, 24) kapu most burkolt úton elérhető.
- A 366. hurok mentén (-70, -40) autók állnak az aszfalton: oda előteret tettem, a hurok maga nincs feldolgozva.

## Talajjavítás a kiadási ellenőrzés után (2026-12-24)
- A (163…188, 44…62): a 2. út elején aszfaltos parkolótér, a játékban fű volt; megrajzolva, a 431. járda mögé került.
- B (-121…-99, -37…-10): a 76-os előtti udvar aszfaltos (a korábbi „döngölt föld” téves volt). A 2. út s 300–341 között kb. 3 m-t nyugatra került (rossz oldalra volt tolva).
- C (262…279, 253…270): az 542. út s 6–34 között kb. 2 m-rel keletre került, a torkolat kiaszfaltozva.
- Két kék tetejű gépi kuka az úttest mellett rossz helyen állt (`src/things.json`): a 53-as háznál a lépcső mellé került (23,8; 36,1, 1–2 m pontos), a -251,6; 52,6-os törölve (három fotósorozatból kettőn nincs ott).
- A talajegyezést (`tools/compare.py`) nem futtattam (tiltott). Páros kép: `tests/out/vizimolnar-talaj.jpg`.
