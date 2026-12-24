# Fák a parkolón és hiányzó utcabútor (2026-12-25)

Fotós döntés. tN, kN, pN, hN: a listák sorszáma. Képlap: `tests/out/targyak.jpg`.

## A) 127 fa a rajzolt parkolón: 74 maradt, 4 átkerült, 11 törölve, 38 kétes

Átkerült (több fotóról metszve): t0 → 369,-114 (csemete a zöld házikónál); t21 → 134.6,-19.1 (hárs a kihajtók közt); t51 → -20.4,-17.1 (juhar a Minicards mellett); t114 → -131.8,207.3 (tuja).
Törölve (aszfalton, térkövön nincs törzs): t20 (19 m-es fa, a helyén cserje; a mellette álló luc most megjelenik), t27, t30, t32 (a fenyő hátrébb áll, a játék nyárfája pótolja), t41, t55, t72, t87, t98, t101, t105.
Kétes, maradt (nem dönthető el): t1, t10, t12, t14, t17, t18, t28, t35, t37, t50, t52, t58, t60, t67, t68, t71, t73, t93, t96, t97, t111, t112, t123.
Kétes, maradt (a lomb megvan, a törzset autó vagy sűrű zöld takarja): t42, t59, t61, t65, t69, t70, t76, t81, t82, t83, t91, t102, t103, t104, t122.
Maradt: a többi 74.
A parkoló rajzolt széle a hibás (a fa vagy tuja valódi, a beálló ér túl rajta): t3–t8 (-110…-96, 208…216), t115–t121 (197…212, 89…149), t2, t45, t63, t100.

## B) Utcabútor

A lista nagy része már korábban szemre kiszűrt vagy az utcaügynökök által törölt volt; ezeket nem hoztam vissza.

| Fajta | Lista | Megnézve | Új | Áthelyezve | Már megvolt | Téves | Ürítésnapi | Kétes | Nincs fotó |
|---|---|---|---|---|---|---|---|---|---|
| kuka | 129 | 86 | 10 | 0 | 2 | 45 | 10 | 11 | 8 |
| tűzcsap | 30 | 15 | 1 | 2 | 1 (+1 ismétlés) | 6 | - | 0 | 4 |
| villanyoszlop | 115 | 54 | 10 | 0 | 4 | 8 | - | 20 | 12 |
| pad | 55 | 6 | 0 | 0 | 2 (pingpongasztal) | 1 | - | 0 | 3 |
| szekrény | 24 | 3 | 0 | 0 | 0 | 0 | - | 0 | 3 |
| postaláda | 22 | 0 | - | - | - | - | - | - | - |

Új kuka: 378,-248; -287,-182; -353,-181; 187,-119 (2); 283,-93 (2); 254,-39; -75,-28; -132,97; 293,135; -232,227.
Tűzcsap: új -404,-332; áthelyezve -82.6,-173.2 (volt -84.1,-168.5) és 304.4,-26.2 (volt 303.1,-22.1, négy nézetből mérve).
Új oszlop: 305,-246; 117,-277; 205,-261; -55,233; -10,-273; -19,279; 374,-234; -43,274; 131,-403; -486,-120.
Oszlop kétes: a játék lámpájától 6 m-en belül áll, vékony rúd, vagy csak egy gyenge nézet.
Ürítésnapi: az egyik fotón kint áll a kuka az úton, a másikon üres a hely; nem került be.

## Korlátok

- A legtöbb tárgyról egy-két kis nézet alapján döntöttem; a helyük a Mapillary mérése (1-3 m).
- A játék `settle` szabálya a lépcső és az úttest mellől eltolja a tárgyat (kuka -287,-182: 2,9 m; 293,135: 2,2 m).
- Néhány új oszlop a sűrű lomb miatt a játékban alig látszik; a fa oszlopok is betonoszlopként jelennek meg.
- `node tools/build-things.mjs` nem futott: a `src/things.json`-t közvetlenül egészítettem ki, mert az újraépítés visszahozta volna az utcaügynökök törölte 6 kukát és 1 szekrényt. A szkript mostantól megtartja a `hills` és `mounds` mezőt.
