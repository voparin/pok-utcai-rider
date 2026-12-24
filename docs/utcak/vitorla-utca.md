# Vitorla utca (175., 22., 200. út)

s = méter a 22. út térképi vonala mentén nyugatról keletre, v = jobbra (dél). A fotók helye 1–6 m-t téved, a sávot a házfalakhoz és az emeletek 2,8 m-es illesztéseihez igazítottam: hosszában kb. 1–2 m, keresztben 0,5–1 m. s 235-től keletre és a 175. úton nincs ilyen igazítás, ott 1–2 m a hiba.

## Mi épült meg
- Úttest: a 22. út a játékban 6–8 m széles volt, a fotókon egyetlen 3 m-es sáv. Most 3,0–3,5 m, kétsoros betonkő folyókával, burkolatfoltokkal, két víznyelővel, piros térkő sávval (s 222–226) és térkő csíkkal a nyugati torkolatban.
- Parkolók: gyephézagos kő s 19–55, 86–144, 156–162 és 267–315, kocsisor a Varsa utcai kereszteződésnél (s 58). A 149-es háztól nyugatra barna térköves parkoló, az Arató Emil térnél térköves átkelő, kiemelt szegély.
- Kapuk: kilenc utcaszinti kapu a déli homlokzatokon (149: 2, 145: 3, 146: 3, 148: 1) üvegezett ajtóval és burkolt úttal; egy út a 145-ös keleti beugrójához is.
- Homlokzatok: a 149_21, 145_8, 146_11, 148_9 fal ablak- és erkélysora a fotók szerint. Erkélyoldal: 149 rozsdanarancs, 145 okker; korlát: 149 zöld, 145, 146 és 148 piros.
- Hét tároló, négy teraszüvegezés, deszka-, drót- és léckerítések, nyírt sövények, borostyán a 146-os nyugati beugróján, óriásnád s 157, mezei kövek, négy aknafedő, két szellőzőoszlop, tűzcsap s 236, sárga gyerekes tábla.
- Utcanévtáblák: Vitorla utca / Váci Mihály tér (Nánási út), Váci Mihály tér 4-1, Csónakház utca 14-1.
- Lámpák: három új a mért helyén, hét téves gépi oszlop törölve. Két fa törlése a sávból (295.5,-71.5 és 351.5,-64.5), egy az úttorkolatból (381.5,-60.5); három törzs a parkolóból a kocsik mögé került.

## Torkolatok (aszfalt sokszög, x,z)
A `src/streets/vitorla-utca.js` `asphalt` mezőjében vannak, a játékban mind az ötöt megnéztem.
- Varsa u.: 182.8,-88.2 185.8,-92.4 195.7,-91.2 196.8,-87.6 200.1,-85.4 199.7,-82.5 196.0,-81.9 193.9,-79.3 192.4,-72.5 183.5,-73.6 184.5,-83.1 182.4,-85.0
- Pákász u.: 267.0,-77.1 270.5,-79.5 271.8,-83.8 278.9,-82.9 279.4,-78.5 282.0,-75.5 281.7,-73.5 266.8,-75.4
- Váci M. tér: 299.7,-72.4 312.6,-70.8 312.4,-68.9 309.1,-65.8 308.1,-61.3 302.2,-62.0 302.3,-66.6 299.5,-70.5
- Óvoda melletti út: 326.5,-69.1 339.4,-67.5 339.2,-65.6 335.8,-62.3 335.0,-57.0 329.0,-57.7 328.7,-63.2 326.3,-67.2
- Csónakház u.: 351.5,-67.4 359.1,-67.9 361.5,-72.9 365.9,-72.3 366.7,-67.6 370.0,-66.4 369.6,-62.8 351.2,-65.1

## Hiányzik
- 377,-59: háromszögű tábla, a fotókon csak a hátoldala látszik, a fajtája nem ismert.
- 455,-57: piros reklámtábla nyíllal, a felirata nem olvasható.
- 131,-94: zöld kapu a sövényben két megállni tilos táblával.
- 196,-92: fehér keretes utcanévtábla a Varsa utca sarkán, a feliratát nem olvastam le.
- A 145, 146, 148 utcaszinti kapui fölött a játék piros előtetőt rajzol, a fotókon nincs. A `src/buildings.js` házanként kezeli, falanként nem lehet kikapcsolni.
- Az óvoda falán hajós festés (sárga-kék vitorlások) van, a játékban fehér a fal.
- 175. út jobb oldala: 110,-158 körül fehér táblakeret, a felirata nem látszik; mellette a tűzcsap megvan.

## Bizonytalan
- s 270–308 között alig van helyi fotó: a 148-as homlokzat keleti fele tükrözéssel készült, a földszint ott ablaksor. s 272-nél a fotón zsalus tároló áll, mellette valószínűleg második kapu van (s 276); az ajtó nem látszik, ezért mindkettő kimaradt.
- 149_21 keleti 10 m-ét fák takarják, ott egy ablaksor látszott.
- A teraszok és tárolók méretét becsültem, a kocsik helye a gépi mérésből való, a sávba igazítva.
- Az óvodához vezető járda vége (s 244) nem látszik.

## Szintek
Nem mértem magasságot, a terephez nem nyúltam.

## Szomszédoknak
- 146 és 148 színe közös a Csónakház utcával: a korlátot barnáról pirosra vettem, az oldalfal az övék maradt. A Csónakház utcai oldalon ezt nem néztem meg.
- Csónakház utca: a kövek és a névtábla a valódinál 3 m-rel nyugatabbra állnak, mert ott a játék útja húzódik.

## Talaj-javítás: „úttest a fotón, fű a játékban”
- **A 22. út sávja nem mozdult.** A hiba a fotók GPS-helye. Mérés: merőlegesen az északi házfalra nézve, az emeletek 2,8 m-es osztásából (149: v −12,7; 145: −10,3; 146: −11,8; 148: −11,4), pontosság kb. ±1 m. A fotó valódi helye a GPS-hez képest: s 7–8: 2–4 m-rel északabbra; s 19–23: 1,5–2,5 m-rel északabbra; s 98: kb. 2 m-rel délebbre; s 180–205: sorozattól függően 1–3 m bármelyik irányba; s 262: 1–2 m-rel délebbre.
- Sáv a házfalhoz mérve: szélessége 3,0–3,3 m (a játékban 3,0–3,3). Közepe a játékéhoz képest: s 19–23 kb. 0,6 m-rel északabbra, s 98 0,8 m délre, s 192 1,4 m észak, s 196 0,3 m észak, s 262 1,4 m dél. Nincs egyirányú eltérés, ezért nem igazítottam.
- **Valódi hiány volt a Malomkerék utcai sarok** (s 3–15, a sávtól délre kb. v 8-ig): a fotókon burkolt, a játékban fű. Aszfalt sokszög került oda; a s 10–13 déli folyókát töröltem, mert keresztben feküdt az aszfalton. A sarok határa kb. ±1,5 m.
- Nem ellenőrzött: s 130–173 között nincs házfal a méréshez.
