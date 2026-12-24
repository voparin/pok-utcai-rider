# Lőpormalom köz: a szervizút növényzete (174., 524. út)

Jelzés: „túl sok a zöld, a valóságban nem úgy néz ki”. Forrás: függőlegesre állított utcafotók méterhálóval, mindkét irányból.
Koordináta: s = méter a 174. út nyugati végétől (az 524. útra folytatva), v = méter a vonaltól dél felé. Pontosság 1-2 m, korona kb. 1 m.

## Ok
- A `src/plants.js` kézi fasora (29 fa) a fotóból illesztett fák közé került.
- A gépi bokrok a játékban 3-3,5 m magasak voltak, a fotókon itt fű, avar vagy 1-2 m-es cserje van.
- Az s 102-121 közti kézi sövény a fotókon nincs.

## Mi változott (`src/streets/lopormalom-koz.js`)
- Kézi fasorból 13 fa törölve, 13 maradt a helyén mért koronával, 3 átkerült a fotón látott helyre.
- Gépi fák: 4 látható törölve, a többi a sávban mért koronát kapott, több új helyre került (pl. a hárs s 164, a nyárfa s 84, a fűz s 130).
- Új: vérszilva (s 65, s 222), két nyír (s 98-100), két kis ezüstfenyő, két tuja, a tujafal (s 188-213, 6 db).
- 64 gépi bokor helyett 56, a fotó szerinti magassággal; 8 hely üres. Az s 102-121 sövény törölve.
- Az s 210-246 közti zöld alagút maradt: a fotókon is sűrű.

## Bizonytalan
- s 0-27 (nyugati vég) és a vonaltól 9 m-nél távolabbi fák nincsenek egyenként ellenőrizve.
- Több fa csak egy irányból látszik jól; a fehér kerítés mögötti rézsű fáinak törzse nem látszik, a méretük becslés.
- A tujafalban az egyes törzsek nem különíthetők el; a fal hossza és magassága mért, a tőtávolság nem.
- A s 130-as fűz lombfüggönye a fotón a földig ér, a játékban kisebb a hatása.

## Hiányzik (a játékban nincs, a fotón van)
- Reklámtábla a fehér kerítésen („gumiabroncsok, futómű”), s kb. 50, v +4.
- Alacsony, száraz nyírt sövény a fűz alatt, s 121-136, v -4 (most alacsony bokrok).
- Ferde fatörzsek (s 73 v +5, s 119 v +5,5): a játék törzse mindig egyenes.

## Megjegyzés a közös kódhoz
- A `src/nature.js` eldobja a mért fát, ha 3 m-en belül bármilyen kézi növény (akár bokor) áll. Itt 8 fát ezért `plants`-ként kellett beírni. Más utcákban is okozhat eltűnt fát.

## Ellenőrzés
- Fizikai hiba nincs; 317 kapu, elzárt 0, burkolt út nélkül 88; bejárhatóság mind 1.
- A „greenery low” és a többi kiadási pontszám nem futott. Képlap: `tests/out/lopormalom-koz.jpg`.
