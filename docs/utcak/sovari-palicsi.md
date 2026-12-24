# Sóvári utca és Palicsi utca (szélső utcák)

`src/streets/sovari-utca.js`, `src/streets/palicsi-utca.js`. s = méter a térképi vonalon északról (Monostori út) dél felé; v = tőle jobbra, vagyis nyugatra.
Forrás: 360°-os fotók hálós, kiegyenesített és oldalnézeti képei. Keresztben 1-2 m, hosszában 2-4 m (a GPS ennyit téved). Záró képlap: `tests/out/sovari-palicsi.jpg` (8 pár; a repóban nincs).
Ellenőrzés: fizikai hiba nincs, kapu 313, elzárt 0, burkolt út nélkül 88, kimaradt autó 44 (mind a kiinduló szám).

## Palicsi utca (29. vonal)
- Úttest s 58-118: 6 m, a gépi mérés 2-3 m-rel nyugatabbra tette.
- Nyugaton térkövezett járda s 58-134, a szegélytől a kerítésekig (hiánylista „-123,-379”), folyókasor, kavicsos előtér a léckerítés előtt.
- Parkoló sor keleten s 59-122, két autó a nyugati kavicson (s 60, 67); a keleti járda (535) a sor mögé került.
- Fehér falak és két szürke léces kapu (s 104-126), téglafal nyílással (-143,8, -328…-314; egy fotóállásból, ±2 m).
- Ezüstfenyők (s 56, 61, 87), fiatal fenyő a térkőben (s 83; egyszerű kúp).
- A 200-as és 216-os villa fehér fal, vöröses tető.

## Sóvári utca (530. és 30. vonal)
- Terméskő folyókasor a keleti szélen, hosszanti varratok, betonlapos árok (lapos, nem mélyített) a kerítések előtt.
- Kerítések keleten s 2-118 (sötét lécek és rácsok terméskő oszlopokkal, drótkerítés), sövények, kapubehajtók, ferde beálló s 7-20.
- Magas tujasövény a sarkon (530, s 5-33).
- Nyugati parkoló sor s 13-108 (az s 52-58 rés üres), sövény a járda mögött s 86-110.
- Allegretto: sötétvörös fal, előtető oszlopokon, burkolt előtér; a felirat a meglévő `src/signs.js` tábla.
- Mellékutca (163): kavicsos előtér a boltok mögött, négy guruló kuka.
- A 250-es ház sötét palatetője.

## Kivéve
- Gépi autók a Palicsi s 48-126 (v -9…9), a Sóvári 30. vonal s 2-117 és az 530. s 8-42 sávjában; helyettük a fotókról sorolt autók állnak. Kihajtón nem hagytam autót.
- Gépi bokrok (`lowclear`) az árok, a térkő és a tujasövény sávjában, és egy a fotóállásnál (3, -390). Fát nem vettem ki.

## Más fájlhoz nyúltam
`src/looks.js`, `OWN`: 196, 200, 216, 250.

## Hiányzik
- Palicsi s 0-50 (-107,-470 … -116,-420) és a keleti ág (162): nincs használható fotó, gépi állapot. Az s 135-173 szakaszt csak egy-két álló fotó mutatja: a keleti járda és sövény helye nem egyezik (s 154).
- Palicsi: íves előtető (-129,-397), kék oromfalak és tetőablakok, erkélyek, narancs lépcsők (-133,-376); a „Magánterület” tábla a fűben (s 148); a graffiti a téglafalon; egyirányú tábla (-118,-412); faoszlopok nagy része.
- Sóvári: az Allegretto piros „Allegretto” cégére (6, -428); fa léces kerítés-doboz a boltnál (5, -418); terméskő kapuoszlopok és zöld kapuk egyenként (s 37, 47, 80); korlát az átereszen (14, -455); táblák (megállni tilos s 36, elsőbbségadás s 116); zöld kuka (9, -379).
- Mindkét utca: házak ablakrendje, ajtói, homlokzatai (a családi házak egyforma dobozok); a fák egyenként nincsenek átnézve; útfoltok, víznyelők.

## Bizonytalan
- A fotók oldalirányban 1-4 m-t csúsznak: a Sóvári úttest (6,6 m, közép v ≈ +1,2) és a kerítések v -5,4 helye ennyire pontos.
- A léc-, rács- és falkerítések fajtája a játék meglévő mintái közül a legközelebbi.

## Szintek
Magasságot nem mértem, a terephez nem nyúltam.

## Szomszéd utcák
- A 163-as sarkán a Kadosa utca felőli vég (s 116-129) gépi állapot.
