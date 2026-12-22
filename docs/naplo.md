# Munkanapló

## Terv (2026-12-23 éjszaka)
1. Iskola (falfestmény), Lőpormalom utca és a mögötte lévő szervizút, három játszótér.
2. Fák és sövények az egész telepen, mért helyekkel.
3. A többi utca házról házra: garázsok, bejáratok, erkélyek, parkolás.

Szabályok: minden évjárat számít (2015-2026), ellentmondásnál a frissebb nyer. Minden kész rész külön commit.
Feltöltés csak hibátlan tesztek után. Fizetős vagy regisztrációhoz kötött forrás nincs. Bizonytalan dolgok ide kerülnek.

## Források
- Mapillary: 134 830 fotó, 1483 sorozat a telepen és szegélyén (`tools/fetch-pool.mjs`).
- Mapillary 3D pontfelhők sorozatonként (`tools/fetch-sfm.mjs`), képenkénti felismerések.
- BP Fatár (budapesti fakataszter): letölthető adatot egyelőre nem találtam.

## Döntések és bizonytalanságok
- A 360°-os fotók rávetíthetők a falakra (`tools/facades.py`): szemből látható, torzításmentes homlokzatképek. Az ablakok, erkélyek, garázsok sorrendjét ezekről olvasom le.
- A Mapillary kamerahelyei sorozatonként akár 8-9 m-rel elcsúsznak, ezért minden pontfelhőt az OSM-házak alaprajzához igazítok (`tools/align.py`).
- A cseréptetős lakóházak valójában négyszintesek (garázs + 3 lakószint); az OSM csak a lakószinteket számolja. Javítva.
- Lőpormalom utca: az 50, 84, 47 számú (map.json szerinti) ház homlokzata fotóról leolvasva; a 48-as a 47-es mintáját kapta, mert a fotóin fák takarják. A déli oldal egyforma házait három ház fotójából raktam össze.
- Falfestmény: négy fotóból kiegyenesítve; az árnyalat közelítő.
- Játszóterek: a játékok típusa, színe és nagyjából a helye fotóról való (2-4 m pontosság); a hátsó, takart részeken a sorrend becslés.
- Iskola: előtér, virágágy, támfal, sorompó, lépcsőház fotóról; az aula kétszintes, a játékban még háromszintes.
- Tesztelésnél mindig friss fejlesztői szerver kell, különben a falellenőrzés üres térképet lát.

## Kész részek
1. Iskola, Lőpormalom utca, három játszótér.
