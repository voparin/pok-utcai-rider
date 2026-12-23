# Vízimolnár köz (way 367 és 368), 2026-12-23

**Mérés.** Dőlésre javított 360 fokos fotók, a házfalakhoz mérve; a végén mind a 99, az utcától 6 m-en belüli panoráma megvolt helyben. A 367-esen a fotók és a házfalak kb. 1 m-en belül egyeznek. A 368-ason a fotók 1,3 m-rel túl északra állnak: az északi házsor fala 0,3-2 m-rel távolabb (6 fotó), a déli 1,1-1,9 m-rel közelebb (2 fotó, két sorozat) látszik. A 31 fotóból készült felülnézet ugyanezt mutatja. A leolvasásokat ezért 1,3 m-rel délre toltam; a házsor a mérce.
Pontosság: keresztben 0,3-0,5 m, hosszában kb. 1 m; a 368-as keleti végén (s > 66) 1-2 m.
s = méter az út mentén, v = méter jobbra (367: nyugat, 368: dél).

## Ami épült (fotóról, a játékban megnézve)
- Úttest mindkét úton: 367 4,4-4,8 m, 368 3,9-4,4 m a két térkősávval együtt (előtte 5-8 m). A szomszéd utcákkal közös végpontok a helyükön maradtak.
- Két sor világos betonkő a szélén, kb. 0,56 m; a két Tóga utcai sarok lekerekítve, fehér kövek a déli saroknál.
- Aszfaltos zsebek: 367 s 63-76 nyugat, s 18-30 kelet. Gyephézagos kő a 368-as déli oldalán négy szakaszon.
- 24 autó hely szerint, mind merőlegesen. Több fotó összesítése, nem egy pillanat.
- 48-as ház nyugati fala: három kapu (9, 7, 5), eddig kettő volt, a 9-es hiányzott. A 48-as déli falán az 1-es és 3-as kapu, a 47-esen a 6-os és a másik kapu a mért helyén.
- Kapunevek: 9, 6 és 12 fotóról olvasva (az 1, 3, 5, 7 már megvolt).
- Üvegezett, barna keretes garázskapuk: 52-es déli vége (3), 47-es déli vége (2), 48-as két széle (1-1). A 48-as és 52-es garázs- és erkélyszíne fotóról.
- Cserjés kert két ferde törzsű fával a 10-es kapu előtt délre; tűzcsap (206.3, 114.2); tuják a 12, 9, 7, 5 kapuútja mellett; négy felkopaszodott fenyőféle és egy tuja a 47-es északi kapujánál.
- Két lámpa a mért helyére, víznyelők, varratok, folt; üres utcatábla-keret (367 s 117), mert a felirata nem olvasható.
- Hat meglévő fa magassága vagy helye javítva.

## Bizonytalan
- 8-as és 10-es kapu: az oromzat száma egyetlen fotón sem olvasható, ezért üres. A sorrendből következne, de nem írtam ki.
- 12-es kapu: egy fotósorozat 4,6 m-rel délebbre mutatja. Ugyanez a sorozat a karót és a tujákat is ennyivel tolja el, ezért a kapu a helyén maradt.
- Fák magassága becsült (1-2 m); a fenyőfélék faja nem biztos. A kert bokrainak helye nem egyenként mért.
- A 48-as nyugati falának déli vége növény mögött van; ott a régi kiosztás maradt.

## Mért szintkülönbség
- Nem mértem olyat, amit jelenteni kellene; a lejtést külön nem ellenőriztem.

## Hiányzik
- Zöld kukák a Tóga utcai saroknál: 367 s 48-50, nyugat, kb. 197, 119.
- Piros-narancs lombú kis fa (ecetfaféle) a 6-os ház délkeleti sarkánál: kb. 189.5, 185.5; a játékban ott zöld fa áll.
- Fiatal, karózott fa a 368-as déli oldalán, s 64-65: kb. 259, 181.
- Átlós lécezésű erkélyek a 48-ason és részben az 52-esen: a közös kód (`src/buildings.js`) csak a 47-esnek rajzolja.
- Fehér, zárt garázskapu az 52-esen, a 12-es kaputól északra a harmadik nyílás körül.

## A szomszéd utcákra tartozik
- Lőpormalom utca felé: az út végén (191, 199) az összekötés és a 2-es, 4-es ajtó ép.
- Vízimolnár utca: egy ott mért autónak (212.2, 86.2) nem jut hely a játékban; fotón nem ellenőriztem.
- -340, 72 (nem ez az utca): egy kis fa véletlen mérete a közös véletlensortól függ (`src/nature.js`, `put`: `s = .8 + r() * .45`), ezért egy másik utcában hozzáadott növény is hibát okozhat ott.
