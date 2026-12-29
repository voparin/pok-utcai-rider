// Readings off the photos of the Romai part (photos/part, winter 2026-12): what stands on each map outline. Heights in metres above the ground there, good to about 0.3 m
// (read off walls rectified onto the outline, tools/partwalls.py; camera height taken as 1.8 m). s runs along a wall from its left end as seen from outside.
// id: OpenStreetMap way; h: eave; roof: flat | gable | hip (top: ridge height) | canvas (cream cloth) | open roof on posts; d: flat rectangles [edge, s0, s1, y0, y1, colour];
// p: other flat shapes [edge, [[s, y], ...], colour]; sign: [edge, s centre, y bottom, width, height, lines, ground, letters]. What is not listed here was not read and is not built.
const SH = '#dedcd4', WHITE = '#dad8d1', DOOR = '#4b2f22';
const shutters = (e, list, y0 = 1.05, y1 = 2.75) => list.flatMap(([a, b]) => [[e, a - .06, b + .06, y0 - .08, y1 + .1, '#c9c6bc'], [e, a, b, y0, y1, SH]]);
// an arched door as a flat shape: straight to the spring of the arch, a half circle above
const arch = (e, a, b, y, colour) => { const r = (b - a) / 2, m = (a + b) / 2; return [e, [[a, 0], ...Array.from({ length: 9 }, (_, k) => [m - r * Math.cos(Math.PI * k / 8), y - r + r * Math.sin(Math.PI * k / 8)]), [b, 0]], colour]; };
export const HOUSES = [
  // behind the bank, west of the walk (A6): map outlines that a photo shows from the walk; height and colour read off it to about 1 m, windows not read
  { id: 333248207, h: 12.5, roof: 'flat', wall: '#9a5640', rc: '#6a5a50' },                  // the brick block, four floors by the map (seen from 766,-608)
  { id: 354700441, h: 5.5, roof: 'flat', wall: '#4a362a', rc: '#3a2f28' },                   // lodges behind the green fence (seen from 767,-617)
  { id: 354700505, h: 4.5, roof: 'flat', wall: '#4a362a', rc: '#3a2f28' },
  { id: 340892448, h: 2.8, roof: 'flat', wall: '#2f3a33', rc: '#2a2c2a' },                   // (666,-278)
  { id: 340892450, h: 3.1, roof: 'gable', top: 4.8, wall: '#e4e2dc', rc: '#45474c' },        // white house with a dark roof by the yacht yard (689,-79)
  ...[1050991154, 1050991155].map(id => ({ id, h: 3, roof: 'gable', top: 4.6, wall: '#c9c4b4', rc: '#dcd8c8' })),   // white boathouses (693,-379)
  // the MOLO block's east end (its face 5, 17427549 and 16966722): red-brown brick below with two grey garage doors and the name on its south part, glazing, glass rails and timber above
  ...[333248200, 333248215, 253131442].map(id => ({ id, h: 12, roof: 'flat', wall: '#dcd9d0', rc: '#6e6a64',
    ...(id === 333248200 ? { balcony: [[5, 3.5], [5, 6.5], [5, 9.5]], sign: [[5, 1.6, 2.3, 2.2, .7, ['MOLO'], '#5a3424', '#f4f0e8']] } : {}),
    d: Array.from({ length: 24 }, (_, e) => [[e, 0, 100, 0, 3.4, '#8a5a3c'], [e, 0, 100, 6.2, 6.5, '#8a5a3c'], [e, 0, 100, 9.1, 9.4, '#8a5a3c']]).flat()
      .concat(id === 333248200 ? [[5, 3.4, 6.2, 0, 2.7, '#9a9c9c'], [5, 7.6, 10.4, 0, 2.7, '#9a9c9c'], ...[3.4, 6.4, 9.4].flatMap(y => [[5, .6, 11.2, y + .5, y + 2.4, '#2f3438'], [5, 4.2, 6.4, y + .1, y + 2.6, '#8a5a3c'], [5, .2, 11.7, y + .1, y + .2, '#55585a'], [5, .2, 11.7, y + 1.05, y + 1.12, '#55585a']])] : []) })),
  { id: 340892429, move: { 5: [756.8, -561.5], 6: [754, -561.5], 7: [752, -561.5], 8: [750, -561.5], 9: [748, -561.5], 10: [746.4, -561.5] }, /* the open terrace at the south-east corner (top view, photo 754,-546): the map outline covers it */ h: 3.05, roof: 'flat', wall: WHITE, rc: '#6e6a64', // Hekkmester (photos 758,-554; 760,-538): white kiosks under a red fascia; "Romai Gelato" at the south end
    d: [// the kiosk wall north of the stair (photos from 763,-566 and 763,-579): stone base, arched timber doors, LANGOS and GIPSY KITCHEN hatches
      [0, 0, 3.6, 0, 1, '#b0946c'], [0, 3.6, 7.1, 0, 1, '#d9b96a'], [0, .6, 3.3, 1.1, 2.4, '#59585a'], [0, 3.9, 6.7, 1.1, 2.4, '#6a6a6c'],
            [4, .4, 1.5, .4, 2.5, '#f0ede6'], [4, .5, 1.4, 1.9, 2.4, '#b03028'], [2, .15, 1.4, 0, 2.6, '#b0946c'],
      [10, 0, 8, 2.7, 3.05, '#b03028'], [11, 0, 9.1, 2.8, 3.1, WHITE], ...shutters(10, [[1, 3.4], [4, 6.4]], 1.1, 2.4), ...shutters(5, [[.4, 2.4]], 1.1, 2.4), ...shutters(6, [[.2, 1.8]], 1.1, 2.4), ...shutters(7, [[.2, 1.8]], 1.1, 2.4)],
    pf: [[2, 1.8, 3.2], [4, 2.2, 3.5], [4, 4, 5.5]].flatMap(([e, a, b]) => [arch(e, a, b, 2.55, '#3e241c'), arch(e, a + .15, (a + b) / 2 - .05, 2.35, '#59483f'), arch(e, (a + b) / 2 + .05, b - .15, 2.35, '#59483f')]),
    sign: [[0, 1.9, 2.45, 2.6, .5, ['LÁNGOS'], '#f2f0ea', '#b8261f'], [0, 5.3, 2.45, 2.9, .45, ['GIPSY KITCHEN'], '#1c1c1e', '#e05a2a'], [11, 4.4, 2.75, 3.2, .55, ['Római Gelato'], '#ecebe6', '#2f3b36']] },
  { id: 340892437, move: { 0: [766.6, -571.5], 1: [765.6, -563.4] }, /* its front stands 2 m east of the map outline: feet of the steps and posts on the photo from 763,-566 */ floor: [764.6, -567], h: 2.8, roof: 'open', // its deck stands level with the walk, on stilts over the bank
    wall: '#6a4426', rc: '#8a7a5c' }, // YU grill: timber, reed roof (photo 762,-563)
                  // dark timber terrace on the river side (photo 764,-589)
  { id: 340892433, h: 2.55, roof: 'flat', wall: '#1d2220', rc: '#6a4a30' },                  // shed hung with black netting (747,-520)
  { id: 333385417, h: 3.05, roof: 'hip', top: 4.9, wall: '#1f6676', rc: '#8a4b37',           // teal gluten-free kiosk (746,-502; 747,-520)
    d: [[2, 0, 8.5, 0, .9, '#24505e'], [2, .4, 7.8, 2.55, 2.95, '#d99a2c'], ...shutters(2, [[1.2, 3], [3.6, 5.4]], 1.05, 2.5)], sign: [[2, 4, 3.55, 3.2, .85, ['Party Sörkert free'], '#2b7f90', '#f4f2ea'], [2, 3, .3, 4, .45, ['GLUTÉN és LAKTÓZMENTESEN'], '#24505e', '#eef0ee']] },
  { id: 354700461, h: 2.6, roof: 'canvas', top: 3.1, wall: '#e8e6e0', rc: '#d9d0b4', sign: [[1, 8, 1.9, 2.4, .65, ['ÜDVÖZLÜNK A', 'TERASZUNKON'], '#2f7f93', '#f2f4f2']] },  // white frame and cream cloth (746,-502)
  { id: 340892444, h: 3.1, roof: 'hip', top: 4.7, wall: '#62a9c4', rc: '#7d4634',            // Leander Terasz (746,-502)
    d: [[1, 0, 9, 2.72, 3.12, '#17191c'], ...shutters(1, [[1.3, 3.9], [4.6, 8.2]], 1.15, 2.7), [1, 3.95, 4.55, .9, 2.7, '#bfe0ea'], [1, 0, 1.2, 1, 2.6, '#dfeef2']],
    sign: [[1, 3, 2.74, 4.4, .36, ['LEANDER TERASZ'], '#17191c', '#f4f4f0'], [1, 3.4, 3.7, 4.6, 1.1, ['LEANDER  TERASZ', 'Ahol a part és az ízek találkoznak'], '#b9d3e6', '#1d3a5c']] },
  { id: 340892441, h: 2.7, roof: 'hip', top: 4.4, wall: '#9b8266', rc: '#8a4b37',            // Party Sörkert's counter (744,-485; 745,-493): tan stone, shutters, a cream banner on posts
    d: [[1, 0, 10, 0, 1.1, '#8d735a'], ...shutters(1, [[2.6, 4.6], [5.2, 7.2], [7.8, 9.4]], 1.15, 2.35)].map(q => q[5] === SH ? [...q.slice(0, 5), '#a79276'] : q),
    sign: [] }, // its lettering is on the canopy before it (terraces() of src/part.js)
  { id: 354700531, h: 2.6, roof: 'canvas', top: 3.3, wall: '#4a3324', rc: '#d6cca9', sign: [[2, 4, 2.45, 3, .45, ['PARTY SÖRKERT'], '#d6cca9', '#3a332a']] },  // covered tables behind (745,-493)
  { id: 354700548, h: 2.45, roof: 'canvas', top: 3.25, wall: '#e4e2da', rc: '#ded5b4', sign: [[0, 6.5, 2.2, 3.4, .5, ['PARTY SÖRKERT'], '#ded5b4', '#2a2620'], [0, 1.9, 2.1, 3, .34, ['Ízletes Party ételek'], '#ded5b4', '#2a2620'], [3, 4, 2.1, 3.6, .34, ['Hekk evők paradicsoma'], '#ded5b4', '#2a2620']] }, /* white posts; green fences in terraces() */ // cream tents, green railing (744,-476; 743,-467)
  { id: 331333844, h: 5.35, roof: 'flat', wall: '#cfccc3', rc: '#8b877d',                     // Lido squash hall (743,-448): pale render, an ochre zigzag; the north end rises to 7.6 m
    d: [[5, 5.6, 17, 5.35, 7.6, '#cfccc3'], [5, 5.6, 17, 7.1, 7.6, '#b7924f'], [5, 0, 7, 4.85, 5.35, '#8e7a4e'], [5, .1, 1.6, 0, 2.9, '#23282a']],
    pf: [[5, [[5.6, 7.6], [6.8, 7.6], [9.4, 5.35], [8.2, 4.85], [7, 4.85], [8, 5.35]], '#b7924f'], [5, [[1.6, 4.85], [3, 4.85], [5.6, 0], [4.4, 0]], '#b7924f']] },
  { id: 340482628, h: 3.6, roof: 'flat', wall: '#d8cda4', rc: '#77736a',                      // cream pavilion with arched coloured windows (746,-406)
    d: [0, 1, 2, 3].flatMap(i => [[6, .5 + i * 1.45, 1.6 + i * 1.45, 1.1, 2.6, ['#5b5f9a', '#8a4358'][i % 2]], [6, .42 + i * 1.45, 1.68 + i * 1.45, 2.6, 2.75, '#3d8f8a']]) },
  { id: 333248211, h: 4.3, roof: 'flat', wall: '#8b8e91', rc: '#3a3b3d' },                  // Csillag boathouse (744,-358): the ground floor; its front and upper storey are boathouse() in src/part.js
  { id: 333248205, h: 3, roof: 'gable', top: 5.3, wall: '#43302a', rc: '#5a544c' },          // timber boathouse, a terrace (739,-310); its lettered front is csonakhaz() in src/part.js
  { id: 333248220, h: 3.3, roof: 'flat', wall: '#33241c', rc: '#2c2622',                      // Orange Garden bar (727,-256)
    sign: [[1, 6, 1.5, 7.5, 1.3, ['ORANGE GARDEN', 'BAR'], '#33241c', '#d9602a']] },
  { id: 340892445, h: 2.7, roof: 'flat', wall: '#34241b', rc: '#2a2420', sign: [[1, 3.6, 1.75, 4.2, .55, ['ORANGE  BAR'], '#34241b', '#d6562e']] },
  ...[[333248244], [1051016888, 1]].map(([id, south]) => ({ id, h: 3.3, roof: 'gable', top: 5.7, wall: WHITE, rc: '#77767a', gable: '#35241c', // the two BIBIC boathouses (712,-230)
    d: [[1, 1, 2.9, 0, 2.3, DOOR], [1, 4.7, 6.8, 0, 2.5, DOOR], [1, 8.6, 10.2, 0, 2.3, DOOR], [1, 1.93, 1.97, 0, 2.3, '#2c1b13'], [1, 5.73, 5.77, 0, 2.5, '#2c1b13'], [1, 9.38, 9.42, 0, 2.3, '#2c1b13']],
    sign: south ? [] : [[1, 5.5, 3.4, 2.8, 1.25, ['BIBIC Csónakház', '1031 Budapest, Római part 26.'], '#e9e7e0', '#22262b']] })),
  ...[340892435, 340892430].map(id => ({ id, h: 2.85, roof: 'flat', wall: WHITE, rc: '#4b4642', d: [0, 1, 2, 3].flatMap(e => [[e, 0, 9.2, 0, .45, '#a8342c'], [e, 1.2, 2.3, 0, 2.2, '#a8342c'], [e, 5.6, 6.7, 0, 2.2, '#a8342c']]) })), // white kiosks, red doors and plinth (723,-240)
  { id: 333248209, h: 2.7, roof: 'gable', top: 4.3, wall: '#3a261d', rc: '#3b332f' },          // dark timber huts by the water (712,-230; 707,-198)
  { id: 333248206, h: 2.6, roof: 'gable', top: 4.1, wall: '#3a261d', rc: '#46342c' },
  { id: 265940290, h: 6.2, roof: 'gable', top: 8.8, wall: '#d6d4cc', rc: '#6d6a66', gable: '#7d7a75', // BIBIC I boathouse (709,-186): white with teal timber balconies
    d: [[3, 0, 19, 2.9, 3.25, '#3d8a80'], [3, 0, 19, 4.0, 4.12, '#3d8a80'], ...Array.from({ length: 6 }, (_, i) => [3, 1 + i * 3, 2.6 + i * 3, 3.25, 5.4, '#2d3a3e']), ...Array.from({ length: 7 }, (_, i) => [3, .15 + i * 3, .35 + i * 3, 3.25, 6.2, '#3d8a80']), ...Array.from({ length: 5 }, (_, i) => [3, 1 + i * 3.7, 2.4 + i * 3.7, .6, 2.2, '#4a4f52'])] },
  ...[[265940289, 15.6], [265940288, 16.6]].map(([id]) => ({ id, h: 12.2, roof: 'flat', wall: '#dedcd6', rc: '#6a6a68', // the white blocks behind (709,-148): dark brick ground floor, three floors with glass balconies
    d: [6, 7, 8].flatMap(e => [[e, 0, 30, 0, 3, '#4b362c'], ...[3, 6, 9].flatMap(y => [[e, .6, 3.6, y + .2, y + 2.4, '#3d4750'], [e, 4.6, 6, y + .2, y + 2.4, '#3d4750'], [e, 0, 30, y - .12, y + .08, '#b9b6ae']])]), balcony: [[6, 3], [6, 6], [6, 9], [7, 3], [7, 6], [7, 9]] })),
  { id: 340892431, h: 2.75, roof: 'gable', top: 3.9, wall: '#d9d2c2', rc: '#3f4347', d: [[1, 1, 4.4, 0, 2.3, '#2c2a28'], [1, 1.1, 4.3, 0, 2.2, SH], [1, 5.4, 7, 1.2, 2.4, '#2c2a28'], [1, 5.5, 6.9, 1.3, 2.3, SH]] }, // cream house with shutters (706,-87)
  { id: 340892449, h: 4.4, roof: 'flat', wall: '#cfd0cc', rc: '#8a8a86' },                    // the white site cabin behind the wall (705,-77)
  { id: 340892432, h: 2.5, roof: 'gable', top: 3.7, wall: '#3c2418', rc: '#33221c', d: [[1, .8, 3.8, 1, 2, '#1c1512']], sign: [[1, 2.4, 2.05, 2.8, .32, ['PALACSINTA · LÁNGOS'], '#2c1c12', '#d8b866']] }, // wooden stall (694,-5)
  { id: 333248222, h: 6.2, roof: 'hip', top: 7.4, wall: '#dbd9d2', rc: '#2d2e30', eave: '#242527', // white house with black eaves and a balcony (685,86)
    d: [[1, 2, 3.2, 3.3, 5.6, '#2f3438'], [1, 4.2, 5.4, 3.3, 5.6, '#2f3438'], [1, 7.5, 9, 3.3, 5.6, '#2f3438'], [1, 1.6, 3, 0, 2.4, '#8d9294'], [1, 1.8, 2.8, .9, 2.1, '#4d5a60'], [1, 6.7, 8.2, 0, 2.4, '#8d9294'], [1, 6.95, 7.95, .9, 2.1, '#4d5a60'], [1, 3.4, 6.3, .7, 2.2, '#56656d'], [1, 4.82, 4.9, .7, 2.2, '#dbd9d2']], balcony: [[1, 3.2]] },
  // the four-storey house (11587660, 20540013, 40682936, 22132822, 47580724, 22018272): white plaster; the south half of the east end and the long south side hung with reddish-brown timber
  // screens and open loggias, two garage doors below; it was one dark brown block. The north side is seen on no picture: its window rows are as they were
  { id: 333248213, h: 12, roof: 'flat', wall: '#dcd9d0', rc: '#47423e', d: [13].flatMap(e => [3, 6, 9].flatMap(y => Array.from({ length: 7 }, (_, i) => [e, 1 + i * 4, 3 + i * 4, y + .3, y + 2.3, '#2f3840'])))
    // long south side: screens module by module
    .concat([0, 2, 4, 6].flatMap(e => [3, 6, 9].flatMap(y => Array.from({ length: 7 }, (_, i) => [[e, i * 3.3 + .1, i * 3.3 + 2.3, y, y + 2.75, '#8a523a'], [e, i * 3.3 + 2.4, i * 3.3 + 3.25, y + .7, y + 2.6, '#2e2a28'], [e, i * 3.3, i * 3.3 + .1, y, y + 3, '#453a33']]).flat().concat([[e, 0, 30, y - .08, y + .12, '#4a423c'], [e, 0, 30, y + 1.0, y + 1.06, '#8f8f8a']]))))
    // east end, s from the south corner: screens and loggias
    .concat([3, 6].flatMap(y => [[7, .1, 6.6, y, y + 2.9, '#8a523a'], [7, .9, 3.0, y + .8, y + 2.6, '#2e2a28'], [7, 3.8, 5.9, y + .8, y + 2.6, '#2e2a28'], [7, 0, 6.7, y - .08, y + .12, '#4a423c'], [7, .1, 6.6, y + 1.0, y + 1.06, '#9a9a96'],
      [7, 8.0, 9.0, y + 1.0, y + 2.3, '#2c333a'], [7, 9.0, 10.2, y + 1.0, y + 2.3, '#8a523a'], [7, 10.2, 11.2, y + 1.0, y + 2.3, '#2c333a'], [7, 7.8, 11.4, y + 2.4, y + 2.55, '#b9b6ae']]))
    .concat([[7, .1, 4.5, 9.1, 11.6, '#3c3836'], [7, 4.5, 6.6, 9.1, 11.4, '#5a6870'], [7, 0, 6.7, 8.92, 9.12, '#4a423c'], [7, 9.2, 12.2, 9.2, 11.1, '#5a6870'], [7, .1, .22, 3, 11.8, '#453a33'], [7, 3.35, 3.47, 3, 11.8, '#453a33'], [7, 6.55, 6.67, 3, 11.8, '#453a33'],
      [7, 1.3, 4.2, 0, 2.7, '#7a4528'], [7, 7.5, 10.6, 0, 2.7, '#7a4528'], [7, 1.1, 4.4, 2.75, 2.9, '#b9b6ae'], [7, 7.3, 10.8, 2.75, 2.9, '#b9b6ae']]) },
  { id: 333248212, h: 9.4, roof: 'flat', wall: '#cdbd8f', rc: '#8a867c', d: [0, 1, 2].flatMap(e => [3, 6].map(y => [e, .6, 9, y + .15, y + 2.4, '#55606a'])).concat([[1, 2.7, 3.7, 0, 2.3, '#5a2f28'], [1, 5.4, 8.6, .5, 2.3, '#67767e']]), balcony: [[1, 3], [1, 6], [1, 9], [2, 3], [2, 6], [2, 9]] }, // yellow block with glass balconies (665,200)
  { id: 333248229, h: 2.5, roof: 'hip', top: 3.6, wall: '#4a3428', rc: '#4e3a2e' },           // brown pavilion (657,223)
  // added when all the photos had arrived (298 panoramas)
  ...[576903942, 576903941].map(id => ({ id, h: 15, roof: 'flat', wall: '#d6d5d0', rc: '#6a6a68', // Romai Terrasse, the white apartment blocks behind the north kiosks (748,-529): five floors, glass balconies
    d: Array.from({ length: 16 }, (_, e) => [1, 4, 7, 10, 13].flatMap(y => [[e, .9, 2.9, y - .2, y + 1.9, '#414c55'], [e, 4.3, 6.3, y - .2, y + 1.9, '#414c55'], [e, 7.7, 9.7, y - .2, y + 1.9, '#414c55'], [e, 0, 40, y - .35, y - .2, '#a9a7a0']])).flat() })),
  { id: 1051016886, h: 3, roof: 'gable', top: 5, wall: '#2e211a', rc: '#4a342c', d: [0, 1, 2, 3].flatMap(e => [[e, 6, 7.3, 1.4, 2.4, '#d9d8d2'], [e, 7.6, 8.9, 1.4, 2.4, '#d9d8d2'], [e, 9.4, 11, 1.4, 2.4, '#d9d8d2']]) }, // dark timber house by the water (727,-179)
];
// The ways along the bank as measured on the photos laid flat (tools/partview.py top) and seen on a view every 24 m, closer where the surface changes: [z, left edge x, right edge x].
// Edges good to about 0.5 m, the z where one surface takes over from the next to about 5 m. kind: gravel (pale crushed stone), earth (worn, compacted, leaves trodden in),
// blocks (grey concrete pavers), asphalt. kerb: raised concrete kerbs on both sides. side: a second track or a widening, not part of the promenade line.
export const WAYS = [
  // the terraces' gravel and the concrete slabs before the squash hall (panoramas 747,-520 to 742,-438)
  { kind: 'gravel', side: 1, s: [[-515, 746.8, 756], [-505, 745.2, 750], [-490, 744.6, 747.6], [-478, 743.4, 746.4], [-470, 743, 749]] },
  { kind: 'gravel', side: 1, s: [[-520, 741.8, 744.4], [-505, 741.6, 743], [-494, 740.2, 742.6], [-482, 740, 741.5], [-470, 737, 741.2], [-456, 735, 740.3], [-446, 730, 740]] },
  { kind: 'blocks', side: 1, s: [[-453, 726.5, 736], [-446, 726.5, 740], [-432, 728, 739.5]] },
  { kind: 'blocks', side: 1, s: [[-571, 757.6, 761], [-567, 756.8, 761], [-561.6, 756.9, 760.6], [-556, 758.2, 760.4]] }, // brick paving along the kiosk's east wall (photos 763,-566; 764,-571)
  { kind: 'gravel', side: 1, s: [[-563, 758, 764.4], [-556, 757, 764.4], [-550, 754, 762.5], [-544, 752, 760], [-538, 750, 756]] }, // the paved ground in front of the landing, the waffle kiosk and the Coca-Cola cooler (photos 756,-551; 761,-558)
  { kind: 'gravel', side: 1, s: [[-550.8, 741, 753], [-546, 739, 754], [-540, 742, 752], [-536, 744, 750]] }, // open gravel where the side street meets the walk, under the bicycle racks (photo 753,-542)
  { kind: 'blocks', side: 1, s: [[-599, 742.8, 747], [-596, 750, 757], [-592.5, 757, 764]] }, // concrete slabs from the walk to the green gate (photos from 764,-589)
  { kind: 'earth', s: [[-630, 764.8, 768.8], [-600, 764.4, 767.6], [-590, 761, 764.5], [-575, 760.4, 764.3]] },
  { kind: 'gravel', s: [[-575, 760.4, 764.3], [-556, 757.5, 763], [-545, 749, 757], [-530, 746, 751], [-515, 744.3, 749], [-500, 742.7, 747], [-480, 741.3, 746], [-450, 740, 744.8], [-420, 743.5, 747], [-400, 744.8, 748], [-375, 743.2, 746.6], [-350, 741.8, 745.4], [-325, 738.5, 742.5], [-300, 735.8, 739.8], [-290, 729.6, 734.2], [-270, 728, 733], [-250, 725.6, 730.8], [-232, 723.3, 729.2]] },
  { kind: 'earth', s: [[-232, 723.3, 729.2], [-210, 721, 728], [-195, 712, 718], [-183, 708, 712]] },
  { kind: 'blocks', kerb: 1, s: [[-183, 708, 711.2], [-150, 707.2, 710.3], [-105, 706.7, 709.9], [-88, 704, 707.3]] },
  { kind: 'gravel', s: [[-88, 704, 707.3], [-68, 697, 706], [-50, 694, 706], [-35, 692.5, 702], [-20, 694.5, 699], [0, 691, 695.4], [25, 688.2, 692.5], [50, 686, 690], [75, 683.5, 687.5], [100, 679, 683], [125, 677.5, 681.5], [150, 670.8, 675], [175, 666.8, 671], [200, 663.8, 668.6], [225, 658.5, 662.6], [240, 655.8, 659.2]] },
  { kind: 'blocks', s: [[240, 655.8, 659.2], [254, 653.6, 656.8], [262, 652, 655.2], [270, 649.8, 653], [280, 647.8, 651], [290, 647.2, 650.4], [300, 646.8, 650], [312, 646.2, 648.2]] },
  { kind: 'asphalt', s: [[312, 646.2, 648.2], [325, 644.6, 646.4], [340, 642.6, 644.4], [350, 640.3, 642.1], [365, 637.6, 639.4], [375, 635.6, 637.4], [385, 632.6, 634.4]] },
  { kind: 'blocks', side: 1, s: [[296, 646, 648], [301, 640, 648], [306, 638, 647.6], [312, 640, 647]] }, // where Nanasi koz meets the walk (top view)
  { kind: 'earth', side: 1, s: [[316, 649.4, 650.6], [328, 649.1, 650.3], [338, 648.5, 649.7], [349, 648.4, 649.6], [359, 646, 647.2], [370, 645, 646.2]] }, // the trodden track on the crest beside the asphalt
];
// slipways of the map (leisure=slipway): [OpenStreetMap way, width as the photos show it, rails]
export const SLIPS = [[569431020, 3.5, 0], [947051611, 11, 0], [1050991156, 3, 1], [1426575362, 3, 1]];
// fences of the map that no panorama mark covers, drawn as wire on posts (their make was not read)
export const FENCES = [340892420, 340892427, 569431015, 569431016, 569431017, 569442706, 1028919354, 1028919355];
