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
2. Fák, bokrok, parkoló autók az egész telepen; a hét tízemeletes homlokzata.

## Fák és autók: honnan vannak
- 3792 jól illesztett 360°-os kép (minden évből) növény- és autókörvonalai, 610 pontfelhő, és a Meta/WRI 1 m-es lombkorona-térképe (CC BY 4.0).
- Az utcák mentén a fák, bokrok, autósorok helye mért (1-3 m). Az udvarok belsejében a lombkorona-térkép csúcsai adják: ott a folt valódi, az egyes törzsek helye közelítés.
- A fafaj mindenhol becslés magasság és koronaszélesség alapján. A lombkorona-térkép néhány éves felvételen alapul, azóta kivágott fák szerepelhetnek, ha az utcáról nem látszik a helyük.
- Az autók színe és típusa véletlen, csak a helyük és az állásuk valódi. Fotóval nem fedett utcában a régi szabály rakja le őket.
- Tornyok: két panelmodul és tükörképeik; a fával takart oldalakat (74, 76, 80 egy része, 110 és 143 hosszú oldala) ebből egészítettem ki.

3. Szinte minden panelház és tetős ház homlokzata: ablakok, franciaablakok, erkélyek, lépcsőházak, garázsok, emelt bejáratok a kukatárolóval.

## Homlokzatok: honnan vannak
- Fotóról olvasva a típusfalak; az azonos alaprajzú házak azonos oldalai ugyanazt kapták (ahol több fotó is volt, egyezett).
- A 139-142. és 158. ház a térkép szerint ötszintes, a fotón garázs + három emelet: négy szint lett.
- A zárt udvarok belső falairól nincs fotó, ott a régi, szabály szerinti kiosztás maradt.
4. A Lőpormalom utca mögötti szervizút: valódi szélesség, gyephézagos beállók, betonfalas fehér kerítés, hátsó garázsok; avaros föld a fák alatt az egész telepen.
- A szervizút fáit és cserjéit kézzel, fotó alapján ültettem (ott nincs jól illesztett kép), a helyük 3-5 m pontosságú. A házak hátsó oldalának kiosztása két fotóból általánosítva.
5. Aszfaltos kihajtó a garázsok előtt, alacsonyabb szegélykő, melegebb aszfaltszín, szárazabb gyep, avar a fák alatt, aljnövényzet (401 bokor) ott, ahol a fotókon térdtől koronáig zöld látszik.
- A kihajtók alakja számított (garázsajtótól a legközelebbi útig, legfeljebb 11 m), nem fotóról mért. Az aljnövényzet egyes bokrainak helye véletlen a sűrű sávon belül.
6. Burkolt kihajtó minden garázssorhoz, amely előtt út (15 m-en belül) vagy járda (11 m-en belül) van; a nyeregtetős házaknál gyephézagos beton. Két fotó (Lőpormalom utca kelet, 47-es és 51-es épület) alapján általánosítva a többi házra.
7. Egyedi színű garázsajtók a paneles házakon, a 113-as ház olajzöld garázsai piros erkélyrácsokkal; keskeny, fűzfás-sövényes összekötő út a szervizúthoz.
- Hogy pontosan melyik garázsajtó milyen színű, az véletlen (a színek és az arány fotóról valók, a sorrend nem). A garázsok előtti füves betoncsíkok még hiányoznak, helyettük aszfalt van.
