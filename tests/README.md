# Checks

They drive the installed Google Chrome (GPU flags are for macOS). Screenshots go to `tests/out/`.

These need `npm run build` first and read `dist/index.html`:
`prod` (starts, no errors, no outside requests), `st` (every jump target is clear), `intro` (start screen).

These need `npx vite --port 5199 --strictPort` running:
`play` (ride, walls, deliveries, map), `modes` (all six modes), `phmodes` and `phone` (phone layout), `reach` (a car can get to every stop), `extra` (traffic).

`cmp2 <photo name | x,z,yaw>` renders views to compare with `photos/`; `sheet2 <dir> <regex> <out.png> [width]` joins pictures into one sheet.

They print results rather than failing: read the output.

    node tests/play.mjs
