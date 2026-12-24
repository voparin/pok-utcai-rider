# Átadó jegyzet (2026-12-24)

Először ezt olvasd, utána: `CLAUDE.md`, `docs/visszajelzesek.md`, `docs/utca-agent.md`. A napló vége (`docs/naplo.md` 28–29.) az utolsó két kiadás.

## Így dolgozunk ezután (a felhasználó a kvóta miatt kérte a lassítást)
- **Egyszerre egy utca, egy agent, Sonnet modellel** (`model: "sonnet"`). Próba: Vízimalom sétány. Utána a felhasználó dönt, marad-e a Sonnet.
- Minden utca után állj meg, írd meg az eredményt, és várd meg a felhasználót.
- A fő munkamenet utcánként egyetlen képlapot néz meg (játék és fotó egymás mellett), nem ismétli meg az agent munkáját.
- Teljes kiadási ellenőrzés 2–3 utcánként.

## Állapot
- **Élő: `17f83dd`**, 12 utca: Lőpormalom, Malomkerék, Tóga, Városfal köz, Vízimolnár köz, Váci Mihály tér, Őrlő köz, Sulyok, Őrlő, Pákász, Csónakház, Varsa.
- **A helyi `main` előrébb jár, nincs kiadva:** Vitorla utca beolvasztva; a szabállyal kitett 119 kapuelőtető kivéve (75 kapuhoz volt fotó, egyen látszott: 158_11); a 148 déli falának nem látható földszintje üres. Fizikai hiba 0; kapu 296, elzárt 0, burkolt út nélkül 106. **A fotó-pontszám ezen még nem futott.**
- Mérce (`tools/baseline.json`): növényzet 71,5, épület 53,2, égbolt 49,0, talaj 75,7; legfeljebb 0,3-mal lehet alatta.

## Állapot 2026-12-24 délután
- A helyi `main` (`a8498a6`) már a Vitorla utcát, a Vízimalom sétányt és a Városfal utcát is tartalmazza, nincs kiadva. Fizikai hiba 0; kapu 299, elzárt 0, burkolt út nélkül 100.
- **A kiadási kapu megáll:** talaj 75,2 (alap 75,7; az utolsó kiadás, `17f83dd`, ugyanazzal a méréssel 75,5). Esés: Vitorla −0,26 (az agent szerint a sáv a házfalakhoz jó, a fotók GPS-helye téved 1–4 m), Vízimalom −0,13, Városfal −0,1, a többi telep kb. −0,1 (valószínűleg a véletlen alakok eltolódása). Döntés a felhasználónál: a mérés tűrje a fotók helyhibáját, vagy a Vitorla s 130–173 újramérése.
- Eszköz a cellánkénti talajváltozáshoz: egy rendereléspár `tools/groundwrong.py`-jal, vagy régi kiadás tiszta worktree-ben (a `git checkout <c> -- src` nem törli a később hozzáadott utcafájlokat!), a `tests/photo.mjs`-t a főmappából futtatva `PORT=` és kimeneti fájl megadásával.

## Félkész utcák (saját worktree és ág, `.claude/worktrees/agent-…`)
| Utca | Worktree | Állapot |
|---|---|---|
| Amfiteátrum utca (27) | `agent-a4edaf4d47d962a3d` | 1 commit (úttest, a 65-ös ház előtere, parkolók, autók); jelentés nincs |
| Kanóc utca (145, 147, 311, 33) | `agent-a1ca8b30052387914` | commit nincs; 4 módosított fájl és az új `src/streets/kanoc-utca.js`. A 110-es ház erkélyei túl bordók; az átírt kapuktól függő helyeket ellenőrizni kell |

Az `isolation: worktree` agent a régi kiadásról (`origin/main`) indul: első lépése a `git merge main` legyen. Folytatáskor az ágba először a friss `main`-t kell beolvasztani. Félbehagyott agent munkáját használat előtt nézd át.

## Hátravan
Vízimolnár utca (kb. 1565 m), Silvanus sétány (32, 37, 172), Arató Emil tér, Péter utca, Római tér, Római sétány, majd a szélső utcák (Nánási út, Kadosa, Sóvári, Palicsi, Ányos, Torma Károly): ezekhez előbb `tools/fetch-street.py`. A 90–91. út (gyalogút, x 323–461) gazdátlan. A hiánylista: `docs/hianyzik.md`.

## Amit az utolsó hullám tanított
- A csomópontok torkolata szélesebb a sávoknál (`asphalt` mező); keresés: `tools/groundwrong.py x0 z0 x1 z1`.
- Ha egy pontszám esik, `tools/scorediff.py régi.json új.json` mutatja, melyik utcában. Előbb nézd meg, valódi hiba-e. Ha a mérés szabálya változik, az előző kiadást is mérd meg vele.
- Szabállyal vagy véletlennel kitett elem gyanús: a borostyán és a kapuelőtető kitalált volt. **A klímák, parabolák, szárítókötelek és virágládák helye még mindig véletlen.**
- Nem látható falat tilos tükrözni: üresen marad, és felkerül a hiánylistára.
- `src/` módosítása után indítsd újra a szervert, különben a tesztek 0 kaput jeleznek.

## Eszközök
- `bash tools/dev.sh` (szerver, 5199), `bash tools/dev.sh stop`.
- Kiadás: `npm run build`, `bash tools/dev.sh`, majd háttérben `PY=<python> bash tools/ship.sh "<üzenet>"`.
- `PY`: Python numpy, scipy és OpenCV csomaggal. A mostani ideiglenes mappában van (helye a `docs/utca-agent.md`-ben); ha eltűnt, új környezet kell, és ott is át kell írni.
- A privát artifact frissítése kiadás után: `dist/index.html`.
