# Silvánus sétány: az autómentes sétány a parkon át (355. út)

`src/streets/silvanus-park.js`. A 32. út két ága között, átlósan a parkon. A felhasználó két hibát jelzett: „az utak nem csatlakoznak rendesen” és „a forgalom elől elzárt szakaszon hiányoznak a korlátok: mindkét oldalon van korlát, ami mellett biciklivel el lehet menni, autóval nem”.

## Mérés
- 2025–2026-os 360 fokos képek (nyári és egy őszi sorozat). A képek GPS-helye itt akár 15 m-rel téves (pl. 1086868750405792 a megadott (229; -48) helyett (237; -36)), ezért a kamerákat a 112., 113. és 122. ház sarkai, kapui és garázsai alapján visszaszámoltam (maradék hiba legfeljebb 0,5°).
- Pontosság: a sétány mentén kb. 0,3 m egymáshoz képest, kb. 1 m abszolút; a játszótér túlsó oldala és a belseje 1,5–3 m; fatörzsek 1–2 m, koronaméretek becsültek.
- **A valódi sétány a térképi vonaltól délnyugatra van:** nyugaton kb. 4,5, középen 2,5, keleten 0,8 m-rel. Egyenes, iránya 133°, szélessége kb. 3 m (a térkép 2,2 m-e alapérték volt).
- **A játszótér az északkeleti, a padsor a délnyugati oldalon van.**

## Ami épült
- **Út és torkolatok:** 3 m széles aszfalt; mindkét vége a 32. útig ér, saját torkolati burkolattal. A keleti torkolatban a 32. út folyókasora megszakad.
- **3 fehér-fekete csőkorlát** (kb. 0,78 m magas): nyugaton egy a sétány közepén (229,2; -42,3; 1,53 m), keleten kettő egymás mellett (274,2; -2,6 és 272,3; -0,4; 1,6 és 1,5 m; köztük 1,4 m). Autó a burkolaton nem jut át, bicikli igen (`tests/closed.mjs`).
- **Játszótér:** zöld drótkerítés a mért vonalon (a térképi körvonal 4 m-rel eltolt, annak gépi kerítése kikapcsolva), kétszárnyú acélkapu táblákkal, 4 pad, sárga rugós kacsa, kék homokozótál.
- **A sétány mellett:** 5 festett pad saját színekkel, 2 kuka, ivókút, „pórázhasználat kötelező” tábla állványon, 2 alacsony fakorlát, 7 terméskő, betonlapsor, 4 karózott csemete karói.
- **Festés:** ugróiskola, színes körcikkes kör, 4 pötty, fehér sáv.
- **Lámpák:** 4 (nyugati torkolat, játszótér, északkeleti gyep, keleti korlát mellett, az utóbbin fehér tábla).
- **Fák egyenként:** 3 fenyő a nyugati saroknál, 2 oszlopos juhar, a játszótér nagy fája, 2 kis fa, cédrus, ezüstfa a keleti végen, kékfenyő, 6 fiatal fa; a háromszög-sziget nagy bokra.
- **Gépi tárgyak eltávolítva:** 5 pad, 5 kuka (`tools/things-hand.json`), 8 lámpa, a sétány menti gépi fák és bokrok.

## Eltér a képektől / bizonytalan
- A padok ívelt lécezése helyett egyenes deszkák; a festett minták egyszerűsítve.
- Az ezüstfa (olajfűz) fűzként van bent, ezüstös színnel: télen kopasz, nyáron ezüstös; ősszel sárgul, a 2026. októberi fotón viszont még ezüstös. A törzse magasabb a valódinál.
- A lámpafej a valóságban lapos korong.
- A játszótéri hinták, csúszda, mászóka a korábbi helyükön maradtak (nem mértem újra).
- A nyugati torkolatnál a 32. út sarka 1–2 m-rel eltérhet.

## Hiányzik
Lásd `docs/hianyzik.md`.
