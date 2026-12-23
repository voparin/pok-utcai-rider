# Városfal köz

`src/streets/varosfal-koz.js`. s = méter a Városfal utcától északra (0-89), v = méter a térképi vonaltól keletre. Nyugati házfal (51-es tömb) v -16,6; keleti (49-es) v 3,8.
Forrás: függőlegesre állított 360 fokos fotók 2025-09 és 2026-10 között, a végén az újonnan letöltöttekkel is. Mérce: a két házfal. 1,8 m-es kameramagassággal 21,9 m jött ki közéjük a térképi 20,4 helyett, 1,68 m-rel mindkettő a helyén van. Pontosság, ahol más nincs írva: kb. 0,5 m, fáknál 1 m.

## Megépült
- **Úttest** (`roads`): 5,6 m széles, közepe v -1,5; s 82-től 3,4 m. Bizonyíték: talajra vetített fotók, a két házfalhoz igazítva.
- **Mellékág a 49-es déli falánál** (501-es út): a térképen túl rövid volt. 2,5 m széles, v 8,3-tól 4,6 m, v 19,5-ig; térkő szegély, mellette gyephézagos állás.
- **Nyugati oldal:** hat gyephézagos állás és hat aszfaltos kihajtó váltakozva (s 11-64), térkő folyóka, füves térkő a garázsok előtt, a fák alatt föld.
- **Keleti oldal:** térkő folyóka, betonjárda, emelt járda az 5-ös számnál, lapos beton a 3-as kapu előtt; keresztsávok s 10,4, 81,3 és 85,9-nél; foltok, varratok, víznyelők.
- **Homlokzat:** a 49-es és az 51-es utcai oldalának ablak-, erkély- és garázssora (`src/layouts.js`); 37 garázskapu színe és fajtája; esővízcsövek piros aljjal; előtető a zsalus ajtó fölött.
- **Kapuk:** sötét tető és felirat: 1., 3., 5. Városfal köz (`src/porches.js`). Az 1-es az új fotókon olvasható, a déli oldalon van.
- **Növények:** három nagy lombos fa a nyugati állások között, nyír, luc, világos lombú fa, sárga virágú fa az északi saroknál, két nyírt sövény, bokrok, kardlevelű növények. Új fotókból: két 6 m-es oszlopos növény az 51-es előtt (341,2; 193 és 341; 191,3), nagy örökzöld bokor (361,1; 166,5), boróka (350,2; 184,9).
- **Egyéb:** 14 autó a fotókon foglalt helyeken, lámpa s 55,8-nál, két kuka az 5-ös mellett.

## Hiányzik, mert nem elég a forrás
- Az 51-es tömb földszintjének utolsó 4,9 m-e északon (kb. 340,5; 187): az új képeken is fák takarják, a fal csupasz.
- Csak egy fotósorozaton látszik: fehér autó a nyugati padkán (s 79-84), kék autó a keleti szegélynél (s 34-41), kukák a 49-es fal 8. méterénél, s 7-nél és s 77-nél nyugaton.

## Bizonytalan
- A két oszlopos növény faja (tujaként állnak, lehet befuttatott törzs is), a helyük kb. 1,5 m-re jó.
- A kardlevelű növény faja; a bokrok magassága évről évre más.
- Klímák, redőnyök, autók színe és formája: a játék véletlenül osztja, nem a fotó szerint.
- A garázskapuk kb. 10%-kal nagyobbak a valódinál, mert el kell takarniuk a falra festett kaput.
- A felirat egy sorban áll („5. VÁROSFAL KÖZ”), a valóságban a szám a név fölött van.

## Mért szintkülönbség
- A játékban az utca 0,9 m-ről 0,0-ra lejt északra. A 49-es padlója 0,53 m-en, az 51-esé 0,37 m-en van, ezért a 49-es északi végén a garázsok kb. 0,35 m-rel a járda fölött ülnek. A fotókon végig egy szintben vannak. Nem javítottam.

## Közös fájlban lévő hibák (nem nyúltam hozzájuk)
- `src/traffic.js`: az összes autó egyetlen véletlensorból kap formát és elfordulást. Ha egy utcában változik az autók száma, máshol is minden átrendeződik. Emiatt lett 1 hiba: „auto a fuvon” 139,-71-nél, 200 m-re innen. Autónként a helyéből számolt véletlennel kipróbálva 0 hiba (autó 1855, kihagyott 79); a próbát visszavontam.
- `src/streetkit.js`, `overlay()`: ha v kicsitől nagy felé fut, ezen az úton a burkolat lefelé néz és sötét. Itt fordítva írt v értékekkel kerültem ki; más utcát is érinthet.
- `src/things.json`: elsőbbségadás tábla 346,2; 217,9-nél (egy kihajtó közepén) és parkolótábla 366,8; 231,3-nál: egyik sincs a fotókon.
- `src/buildings.js`: kétlépcsős lap a 3-as és az 5-ös kapu előtt; a fotókon a kapu a járdával egy szintben van.

## Szomszéd utcák
- Városfal utca: ferde térkősáv és sárga sraffozás a torkolatnál (s 0-9).
- Vízimolnár utca: a torkolat burkolata (s 65-75, nyugat). Silvanus sétány: sárga virágú fák.
