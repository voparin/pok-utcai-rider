# Pók utcai lakótelep

Play: https://voparin.github.io/pok-utcai-rider/ (updated on every push to `main`)

Explore the Pók utcai lakótelep (Budapest III.) in the browser, in first person: on foot, with a pram, or by bike, scooter, motorbike or car. Pick on the start screen or in the pause menu, or press 1–6.

Each mode's speed, handling and size are in `src/modes.js`; what you see of yourself is in `src/rides.js` (the bike is in `src/bike.js`).

    npm install
    npm run dev      # local development
    npm run build    # writes one self-contained file: dist/index.html
    npm run map      # rebuilds src/map.json from data/osm-raw.json (delete that file to download fresh data)

To publish, upload `dist/` to any static host (e.g. drag it onto Netlify).

- Streets, footprints, storeys, shops, stops: OpenStreetMap contributors, ODbL. Keep the on-screen credit.
- Paint, balconies and garages of each block follow 2025-26 Mapillary photos (CC BY-SA, mostly by grozsa11; looked at, none included; see src/looks.js, keyed by building index in map.json). Stairs, roofs and the HÉV livery follow published photos of the estate (looked at, not copied); lawns follow an aerial photo.
- Surfaces are real photographs, all CC0: asphalt, grass, worn ground, roof tiles, bark and leaves from ambientCG (Asphalt031, Grass004, Ground037, RoofingTiles014B, Bark001, LeafSet014/019/022/023/024/029); pebble-dash (gravel_embedded_concrete) and skies (kloofendal_48d_partly_cloudy_puresky, kloppenheim_06_puresky) from Poly Haven. They were not taken on the estate.
- Made up: which window sits where on each wall, most individual trees, parked cars, shopfront details, deliveries.
- `src/geo.js` map and collision, `src/buildings.js` + `src/textures.js` facades, `src/game.js` texts, places and deliveries.
- Add `#debug` to the URL to get `window.__ride` in the console.

## Real positions and heights

- `src/things.json`: lamps, poles, benches, bins, hydrants, cable cabinets, manholes, mailboxes, bike racks and traffic signs; benches, bins, cabinets, hydrants, mailboxes and racks were checked one by one on photos (`tools/checked.json`), lamps, poles and bollards are located from several photos each (`tools/posts.py`), signs are Mapillary's own detections seen since 2023 (CC BY-SA, [Mapillary](https://www.mapillary.com) contributors), merged with OpenStreetMap. Rebuild: `node tools/fetch-features.mjs && node tools/fetch-terrain.mjs && node tools/build-things.mjs`.
- Ground height: public AWS Terrain Tiles, with roofs and tree tops filtered out by a low percentile and smoothed. It gives the gentle fall of the land, not kerbs, steps or the railway bank.
- Still made up: which car stands where, most tree positions, exact window and balcony order, posters, playground equipment details.

## Real facades and places

- `tools/fetch-pool.mjs` lists every Mapillary photo of the estate, `tools/fetch-sfm.mjs` gets the 3D point clouds made from them.
- `tools/align.py` and `tools/align2.py` move those clouds onto the OpenStreetMap outlines; `tools/facades.py` and `tools/walls.py` then project panoramas onto the walls. They need Python with numpy, scipy and opencv.
- What was read off the pictures is in `src/layouts.js` (walls), `src/places.js` (playgrounds, school forecourt) and `src/plants.js` (known trees and hedges).
- `src/hand.json`: the rider's hands are the rigged `generic-hand` model from the npm package `@webxr-input-profiles/assets` 1.0.20 (MIT, © 2019 Amazon; notice in `docs/licenses/webxr-input-profiles.md`), closed round bars of the right thickness by `python3 -I tools/hand.py <right.glb> src/hand.json`. Clothes, shoes and all six vehicles are drawn by `src/body.js` and `src/rides.js`; the pictures in the mirrors are painted, not real reflections.
- `src/photo/mural.webp` is made from four Mapillary photos, so it is CC BY-SA 4.0, © Mapillary contributors.
- `docs/naplo.md` is the work log (Hungarian).
- `tools/fetch-all.py` and `fetch-poles.py` get the outlines of everything recognised in all 18,448 usable panoramas; `tools/place.py` fits the photos to the map. `tools/species.py` holds the tree kinds read off photos, sheet by sheet (`treesheets.py`).
- `tools/fetch-canopy.py`, `fetch-masks.py`, `carve.py`, `contacts.py`, `trees.py` and `plant.py` make `src/trees.json`; `tools/parked.py` makes `src/parked.json`. Tree canopy heights: Meta and World Resources Institute, High Resolution Canopy Height Maps, CC BY 4.0. Everything else in them is derived from Mapillary photos (CC BY-SA 4.0).

## Keeping it real

`CLAUDE.md` holds the working rules. `tools/release-check.sh` runs before every release: `tests/physical.mjs` counts things that cannot be true (a shrub over a pavement, a car on lawn), and `tests/photo.mjs` with `tools/compare.py` compares the game with 1956 street photos from the same spots. `docs/hianyzik.md` lists what photos show and the game still lacks. `tools/surface.py` and `tools/ground.py` read pavements and parking places off the photos, `tools/topview.py` draws the ground from above, `tools/side.py` puts a photo beside the game.
