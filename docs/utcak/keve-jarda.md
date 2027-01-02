# Sétaút a Vitorla utca keleti oldalán (317. út), s 0–150

Fájl: `src/streets/keve-jarda.js`. Források: 2025–26-os 360°-os fotók, szinte mind a Vitorla utcáról (a sétaúttól 5–14 m-re nyugatra).
A helyek pontossága hosszában kb. 2,5 m, keresztben kb. 1 m; a fotósorozatok közt néhol 4 m az eltérés.
s = méter a térképi vonal elejétől (130,-92). Az s 150 utáni rész a korábbi (gépi) vonal és 2,5 m szélesség; a félkész anyag a `wip-317` ágon van.

## A vonal
- s 0–75: a Vitorla utca szegélye mögött, kb. 2 m széles aszfalt. A térképi vonaltól 1–4 m-re nyugatra.
- s 78–83: kelet felé fordul (a 425. úthoz), majd a merőleges parkolóhelyek mögött megy észak felé.
- s 83–115: önálló járda, 1,4 m, a parkoló és a fűsáv közt; kb. z -197-től a parkoló aszfaltjába olvad.
- s 115–150: nincs külön járda, a parkoló aszfaltja ér a fűig.

## Tárgylista

| hely (x, z) | fotó | mi | állapot |
|---|---|---|---|
| s 0–10 | 1738552610750914, 1427910902487290 | nyírt sövény a sarkon | a helye javítva: a járda mellé, kb. 2,5 m-rel közelebb (`vitorla-utca.js`; 1738552610750914, 908696144847958) |
| 131,-94 | 908696144847958, 1551095943341507 | „zöld kapu a sövényben” | nem látszik, nem épült |
| 125,-82 | 1427910902487290 | könyvtári irányjelző fa kerettel, kővel; a túloldalon áll, nem 122,-100-nál | hiányzik (más utca tárgya) |
| 120,-99 | 1886331559390210 | nádfonatos tábla a sövény végén | hiányzik |
| 117,-112 | 1886331559390210, 1433788442276883 | rozsdabarna bokor | megépült |
| 120,-117 | 1433788442276883, 1756948535631808 | piros-fehér tűzcsap | megépült (hely a térképről) |
| z -110 | 1433788442276883 | kerti út | megépült |
| z -127 | 2209756993283781 | kerti út a kapuhoz | megépült (áthelyezve z -122-ről) |
| z -134 | 1092429273138992 | kerti út | megépült |
| 114,-135 | 966477859864357 | kék kuka sárga fedéllel | megépült (hely ±4 m) |
| 111,-156 | 1651871843175555, 1139729645371006 | betonoszlop | megvolt (gépi lámpa) |
| 113,-157 | 1440711960721792, 1596110735645854 | fehér csőkeretes tábla: KEVE UTCA | megépült (a félkész VITORLA UTCA felirata téves volt) |
| 113,-159 | 1440711960721792, 1139729645371006 | piros tűzcsap | megépült |
| z -164…-177 | 1013098297972740, 2645335572589854 | 3–4 merőleges autó a járdától nyugatra | megépült, 4 autó |
| 120,-189 | 2235470534056956, 1111799011445939 | betonoszlop a járda szélén | megépült (lámpaként) |
| 117,-187 | 1111799011445939 | 3 kuka (1 kék, 2 sárga fedelű) | gépi, 2 kék fedelű látszik a játékban |
| z -190…-232 | 1420437496904307, 2134517490484291 | merőleges parkolás a garázsokig | gépi parkoló és autók, megtartva |
| 125,-190 | 2235470534056956 | cégtábla a 140-es falán | hiányzik (a ház tárgya) |

Lámpák, fák, padok: a sáv gépi tárgyai maradtak; korlát, sorompó, lépcső, pad a járdán egy fotón sem látszik.

## Nem ellenőrzött / bizonytalan
- A fák egyenként nincsenek leolvasva (faj, magasság); a játék lombja a fotóknál zöldebb, az őszi színek hiányoznak.
- A házak ajtaihoz vezető utak vége (x 123–125) a fotón takart; a z -127-es út a falnál ér véget.
- Az s 150 körüli részről fotó csak az úttestről van.
