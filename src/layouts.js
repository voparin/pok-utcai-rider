// Real order of windows, balconies, garages and doors along walls, read off straightened street photos (tools/walls.py).
// Key = building_edge in map.json. Two rows, upper floors then ground floor, each read left to right as seen from outside.
// One letter per bay, optionally followed by its width in metres; bays without a width share what is left.
// Upper: W wide window, N narrow window, F french window, P pair, H stairwell glass, B balcony, _ bare wall
// Ground: o an open recess whose door stands inside (drawn in the street's own file), same capitals for flats, or g garage, d door, e door up a flight of steps with a bin shed beside it, w window, v ventilation door, s shop front, _ bare wall, n narrow window
const south = ['_1.4 W3 N2 F2.6 H2.8 F2.4 N2.6 W3 _', '_1.4 W3 N2 F2.6 d2.8 F2.4 N2.6 W3 _'], garden = ['B3.4 N2.6 W2.6 W2.7 N1.8 B3.6 N1.8 B4 W3.2 N2 W3 _.8 B3.6 N1.6 W3 _.6 B3.8 N1.6 W3 N2', 'w g g g g g g g g d g g g g g d g g'];
// Ten-storey towers: two panel modules, 27 m and 16 m, and their mirror images; gable ends have one window on each side of a glazed slit
const LONG = 'W3.2 N1.4 B3.4 W3.1 N1.7 B3.4 B3.4 N1.5 W', SHORT = 'W3.2 N1.8 B3.4 W3.6 N1.7 W', turn = q => q.split(' ').reverse().join(' '), END = '_2.7 W2.5 _.9 H1 _.9 W2.5 _', GG = 'g g d g g g';
// edges in the order long, short, gable, long, short, gable (m = mirrored), with the ground floor of each where a photo shows it
const tower = (i, e, m, g) => e.map((k, n) => [i + '_' + k, [n % 3 === 2 ? END : m ? turn(n % 3 ? SHORT : LONG) : n % 3 ? SHORT : LONG, g[n] || (n % 3 ? 'g g g' : GG)]]);
const TOWERS = Object.fromEntries([
  tower(73, [0, 2, 3, 4, 6, 7], 0, ['_', 'g g g g d', 'g g g', 0, '_', '_']), tower(77, [0, 2, 3, 4, 6, 7], 0, ['_', '_ v _ v d', 'v _ d v d', '_', '_', '_']), tower(80, [0, 2, 3, 4, 6, 7], 0, ['_', 0, 0, 0, '_', '_']) /* _: the shop fronts are in src/streets/kanoc-utca.js */,
  tower(72, [2, 0, 7, 6, 4, 3], 1, ['s s s s s s', 's s d', 's s s', 's s s s s s', 'd s s', 's s s']), tower(74, [2, 0, 7, 6, 4, 3], 1, [0, 0, 's s s', 's s s d w w', 0, 'g g g']), tower(76, [2, 0, 7, 6, 4, 3], 1, [0, 'g d w w', 'w w w', 'w g s d w w', 0, 'g g g']),
  // the two long ones are a plain and a mirrored tower joined by a middle part
  [['110_11', [LONG, 'g d s s g s']], ['110_9', [SHORT, '_']], ['110_10', [END, '_']], ['110_3', [turn(LONG), '_ _ _ d g g']], ['110_5', [turn(SHORT), '_']], ['110_4', [END, '_ d _']], ['143_6', [LONG, 'w s d s w w']], ['143_4', [SHORT, 's s s d']], ['143_5', [END, 's s s']], ['143_10', [turn(LONG), 'w w s s d w']], ['143_0', [turn(SHORT), 'w w w']], ['143_11', [END, 'w w w']],
    ...['110_1', '143_8'].map(k => [k, ['N2.9 N2 W2.9 B3.2 N1.8 W3 _ W3 N1.9 B3.2 W3.2 N2 N2', 's s s s s s s d']]), ['110_7', ['_1 W3.8 N1.4 B3.4 W3 N1.6 B3.3 B3.3 N2 W3 _ W3 N1.7 B3.3 B3.3 N2 W3.1 _1.2 B3.4 N1.5 W3.6 _1.6', '_']], ...[0, 1, 2, 12, 14, 15].map(e => ['111_' + e, ['_', '_']]), ...[3, 4, 5, 6, 7, 8, 9, 10, 11].map(e => ['111_' + e, ['_', '_']]) /* the nursery seen from walk 34: src/streets/arato-emil-ter.js draws it */, ...[4, 12].map(e => ['123_' + e, ['_', '_']]), ...['143_2'].map(k => [k, [turn(LONG).replace(/^W /, 'W3 ') + ' ' + LONG, 'w w s s d w w d s s w w']])],
].flat());
// Five-storey blocks: one panel system, a stair side with french windows over garages and a garden side with balconies
const ST = ['_.3 H2.6 _1.4 F2.2 F2.2 _.6 W3 W3 _', '_.2 e2.7 _1 g g g g'], ST1 = ['_.2 H2.7 W2.6 F2.4 F3 W2.6 _', '_.2 e2.7 _1 g g g g'], GA = ['N1.6 W3 B3.4 N1.8 _.6 B3.4 N1.8 _', '_.6 w w w _.6 w w'], G21 = ['_.2 B2.8 N2 _.6 B3.6 B3.8 N2 N1.8 B3.2 N1.8 _', 'w w d2.6 w w w w _.8'], G11 = ['_1 W3.2 N2 N2 W3', 'w w d2.4 w'];
const flip = q => q.map(turn), wide = (n, k) => Array(n).fill(k).join(' ');
const E1 = ['_1.2 W2.6 _', 'w3 _'], E2 = ['_4.4 W2.8 W2.6 _', '_4.4 w w _.4'], E3 = ['W2.4 _', 'w3 _'], E4 = ['_2.4 B3.6 _.4 N2 _', '_2 w w _'], T1 = ['_.8 F2.6 _.6 F2.6 W3 _', 'w w w d2.6 _'], T3 = ['_.8 W3 F2.6 _1.6 F2.6 W3 _.6', 's s w d2.6 w'], E6 = ['_ W2.6 _1.2', '_ w2.6 _1'], E9 = ['W3.2 _ W3', 'w _ w'];
const set = (b, m, t) => Object.entries(t).flatMap(([k, e]) => e.map(i => [b + '_' + i, m ? flip(KIND[k]) : KIND[k]])), KIND = { ST, ST1, GA, G21, G11, E1, E2, E3, E4, T1, T3, E6, E9 };
// long stair side: stairwells every 12.8 m with W F F W between them
const long = L => { const k = Math.max(1, Math.round((L - 13.5) / 12.8)); return ['_ W2.8 N2.2 ' + wide(k, 'H2.7 W2.5 F2.5 F2.9 W2.2') + ' H2.7 W2.6 W2.4 _', '_ w2.8 w2.2 ' + wide(k, 'e2.7 g2.5 g2.5 g2.9 g2.2') + ' e2.7 w2.6 w2.4 _']; };
// the 66 m side: four stairwells (OpenStreetMap has four house numbers), 13 m between the middle two, 19.5 m on either side
const L66 = ['_.2 W2.6 N2.4 H2.7 W2.6 N2.6 F2.9 F2.9 N2.6 W2.6 H2.7 W2.5 F2.6 F2.9 W2.5 H2.7 W2.6 N2.6 F2.9 F2.9 N2.6 W2.6 H2.7 N2.4 W2.6 _.2', '_.2 g2.5 g2.5 e2.7 w2.6 g2.9 g2.9 g2.9 g2.9 w2.6 e2.7 g2.5 g2.6 g2.9 g2.5 e2.7 w2.6 g2.9 g2.9 g2.9 g2.9 w2.6 e2.7 g2.5 g2.5 _.2'];
const D31 = ['_5 W2.8 H2.7 W2.7 F2.5 F2.5 N2.4 W2.8 H2.7 N2.4 F2.6 W2.8 _', '_1.8 w2.6 w2.6 w e2.7 w w w w w e2.7 w2.4 w2.4 w2.4 _']; // two stairwells, workshops instead of garages
const L50 = ['_1 W2.8 H2.7 W2.7 N2.6 F2.9 F2.9 F2.9 N2.6 W2.7 H2.7 W2.6 F2.6 F2.6 N2.4 W2.6 H2.7 W2.6 _', '_1 g2.6 e2.7 w2.4 g g g g g w2.4 e2.7 g2.6 g2.6 g2.6 g2.6 w2.4 e2.7 w2.4 _'];
const S49 = ['_.8 W2.8 W2.8 _.6 H2.6 N2.4 F2.6 F3 N2 W2.8 H2.8 W2.9 F3 F3 N2.2 W2.8 H2.6 W2.9 W2.6 _', '_.8 w2.8 w2.8 _.6 e2.6 g2.5 g2.5 g2.5 g2.5 w2.8 e2.8 w2.9 g2.8 g2.8 g2.8 g2.6 e2.6 w2.9 w2.6 _'], G49 = ['_1.6 W2.8 W3 B3.4 B3.4 N2 W3 N2 _.6 B3.4 N2 W3 N2 W3 B3.4 N2 W3 W3 _', 'w w w w w d w w w w w w w w'];
// red-garage blocks round Silvanus sétány: three floors over garages, stairwell with a red porch, single balcony stacks
const R57 = ['_4.6 N2.2 W2.8 _.8 B3.6 _.6 W2.8 W2.8 N2.4 W2.8 H2.8 W2.8 N2.8 W2.6 W2.8 _1.2 B3.8 _.4 W2.8 N2 W2.8 _', 'w2.6 w2.6 g g d2.6 w2 g g g w d3 w2.5 g g g g g d2 w g g g'], R38 = ['_.4 W2.8 N2.2 _.4 W2.8 H2.8 W2.8 N2.8 W2.6 W2.8 _.4 B3.8 _.6 W2.8 N2 _', 'w2.8 g2.6 g2.6 d3.2 w2.4 g g g w d2.4 g g g w'], R51 = ['_2.2 W2.8 _.4 W2.8 _.6 N2.4 F2.6 _1.4 W2.8 N2.8 _.8 W2.8 H3 W2.8 _.4 N2.4 W2.8 N2.4 F2.4 W2.8 W2.8 _', 'g g g g g g w g g d3 w g g g g g g'], R54 = ['_.6 N2 W3 _1.4 B3.8 W2.8 W2.6 N2.2 W2.8 H2.6 W2.6 N2.4 W2.6 B3.8 W2.8 W2.4 N2.2 B3.8 _', 'g g g g w g g g d2.8 g g g g g g g g g'];
// Varsa utca, read off single wall pictures from lean-corrected photos of 2026 (each opening counted, stairwells over their doors)
const V149 = ['W W H2.7 W2.3 N F F N W2.3 H2.7 W F F N W2.3 H2.7 W W', 'g g e2.7 w2.3 g g g g w2.3 e2.7 g g g g w2.3 e2.7 g g'], V145 = ['W W H2.7 W2.3 N F F W H2.7 W2.3 N F F N W2.3 H2.7 W W', 'g g e2.7 w2.3 g g g g e2.7 w2.3 g g g g w2.3 e2.7 g g'];
const V140 = ['_5.6 N2.1 W2.8 N2 B3.7 _.3 W2.8 W2.8 N2.4 W2.5 H2.8 W2.7 N2.6 W2.6 W2.7 B3.7 _.4 N2.2 W2.6 N2.4 _.6 B3.7 _', 'g g g g o2.7 g g g g g e3 g g g g g o2.7 g g g g'], V141 = ['B3.6 N2 N2.4 W2.7 N2 B3.7 W2.7 W2.7 N2.2 W2.6 H2.8 W2.7 N2.3 W2.7 _.4 B3.6 N1.8 W2.7 W2.7 N2.2 B3.4', 'g g g g o2.7 g g g g g e3 g g g g g g o2.7 g g'], VS = ['B3.4 N2 W2.65 W2.65 N2 B3.4 N2 B3.4 W2.65 N2 W3 B3.4 N2 B3.4 N2 W2.65 W2.65 N2 B3.4', 'g g g g g g g g g o2.7 g g g g g g g g g'];
const BLOCKS = Object.fromEntries([
  [66, 67, 68, 69, 70, 71].flatMap(b => set(b, 0, { ST: [30, 32], GA: [10, 12, 37], G21: [23], G11: [14], E1: [42].filter(() => b !== 71), E2: [20], E3: [26], E4: [41], T1: [1], T3: [3], E6: [6], E9: [34] })),
  set(65, 0, { ST: [28, 30], GA: [8, 10], G21: [21], G11: [12], E1: [38], E2: [18], E3: [24], E4: [37], T3: [1], E6: [4], E9: [32] }), set(64, 1, { ST: [18, 20, 22], GA: [8, 10, 12], T3: [29], T1: [31], E3: [15, 26], E6: [6], E4: [35], E2: [34] }),
  set(115, 0, { ST: [28], GA: [10], G21: [21], E2: [18], G11: [12] }), set(135, 0, { ST: [26], GA: [6, 8, 35, 1], G21: [15], E6: [4], E2: [12], E1: [18], E3: [32], E4: [38] }),
  set(118, 0, { ST1: [19], E1: [16, 38] }), [['135_26', [ST[0], '_.2 e2.7 _']], ['135_28', [ST[0], '_.2 _2.7 _1 g g g g']], ['118_24', flip(ST1)], ['118_32', ['_2.6 N1.8 B3.2 N2.2 N1.6 _', '_ w d2.6 w _']], ['118_28', ['_2.6 N1.8 B3.2 N2.2 _', '_ w w w _']], ['118_37', ['_4.8 W2.8 W2.8 _', '_4.8 d2.8 g2.8 g2.8 _']], ['118_34', L66], ['118_31', D31], ['118_0', G49], ['115_24', flip(E2)], ['115_3', ['_3.8 F2.4 W3 _', '_ w w _ w']]],
  ['112', '113'].flatMap(b => [[b + '_4', long(41)], [b + '_10', L66], [b + '_7', S49], [b + '_14', ['_.6 N2 N2.4 _1.4 B3.6 _', '_ w w w _']], [b + '_1', ['_.6 N2 B3.4 _2.6 W3 _', 'w w w w _2']], [b + '_12', E3], [b + '_6', E1]]), [['114_5', L50], ['114_8', flip(D31)], ['114_27', G49], ['114_7', ['_1.6 W2.8 _.4 W2.8 _', '_']], ['114_11', ['B3.4 _.6 N1.8 N2.4 _', 'w w w _']]],
  [['145_11', V145], ['145_8', ['_3.6 W2.6 W2.4 N2.2 B3.4 _.2 B3.6 N2.1 W2.5 W2.6 N2 B3.6 _.4 B3.6 N1.8 W2.4 W2.6 N2.2 B3.4 _', '_3.6 w2.6 d2.4 w2.2 w3.4 _.2 w3.6 w2.1 d2.5 w2.6 w2 w3.6 _.4 w3.6 w1.8 w2.4 d2.6 w2.2 w3.4 _']], ['146_11', ['_.3 N1.6 B3.4 _.1 W2.4 W2.5 N2 B3.4 N2 B3.4 W2.4 W2.5 N2 B3.4 _.3 B3.4 N2 W2.5 W2.5 _', '_.3 w1.6 w3.4 _.1 w2.4 d2.5 w2 w3.4 w2 w3.4 w2.4 d2.5 w2 w3.4 _.3 w3.4 w2 w2.5 d2.5 _']], ['146_13', ['_.6 W2.6 N2.4 _1 B3.6 _', 'w w w w']], ['146_14', long(32)], ['145_13', ['_.4 B3.4 _1.2 W2.8 N1.8 _', 'w w w _']], ['145_1', flip(G49)], ['149_18', V149], ['149_15', ['_4.8 W2.7 W2.7 _', '_4.8 n2.7 _']], ['145_14', ['_6 W2.6 W2.6 _', '_6 w2.6 w2.6 _']], ['149_14', ['B2.4 N2 W2.8 _', 'w w w _']], ['149_24', ['_2.6 W2.4 W2.4 _', '_ w w _']], ['149_20', ['_.6 N2 _.6 W2 B3.6 _', 'w w w _']], ['148_18', G49], ['148_19', long(35)], ['148_14', ['_1.6 W2.8 W3 _', '_1.4 g g _']], ['149_21', ['B3.4 _.1 N2.4 N2.4 B3.4 W2.6 W2.6 N2 B3.4 _.3 B3.4 N2 W2.5 W2.6 _3.7 W2.6 _', 'w3.4 _.1 d2.4 w2.4 w3.4 w2.6 w2.6 w2 w3.4 _.3 w3.4 w2 w2.5 d2.6 _']], ['148_9', ['_3.7 W2.5 W2.5 N2.1 _.1 B3.5 _.4 B3.5 N2 _.3 W2.6 W2.6 _1 B3.5 _.4 B3.5 N2 W2.5 W2.5 _', '_3.7 w2.5 o2.5 w2.1 _.1 w3.5 _.4 w3.5 w2 _.3 w2.6 _' /* ground floor of the east half: no photo, left bare */]]],
  [['122_5', ['_.6 W2.4 N2.4 W2.8 N2.2 _.3 W2.8 H2.7 W2.8 N2.6 W2.6 W3 N2.4 W3 H2.7 W2.8 N3 _.6 W2.8 N2.8 H2.8 _', 'g2.8 g2.8 g2.8 g2.8 w2.4 d2.8 g2.7 g2.8 g2.8 g2.8 g2.8 g2.6 d2.8 g2.9 g2.9 g2.9 g2.9 d2.8 _']], ['122_1', ['B3.7 N2.4 N2.4 W2.7 N2.1 B3.2 W2.6 N2 B3.2 W3 N2.1 W3.5 B3.2 N2.2 N1.4 B3.2 W3.3 N1.8 W2.8 _1.4 B3.2 N2.2 N1.4 B3.2 N2 W3.2 N2.2 _3.2 _', '_.487 ' + [4, 5, 6, 5, 4].map(n => wide(n, '_2.687')).join(' o2.687 ') + ' _.317']], ['122_2', ['_1.2 N1.8 _1.2 W2.8 W2.8 _', '_ w3 w3 w2 _']], ['122_3', ['_8 W2.6 _', 'g g g _']], ['122_7', ['_', 'g g g g']], ['122_0', ['B2.6 N2 W2.8 _2 B3.6 _', 'w w w w w']], ['78_6', ['_2.6 W2.8 _', 'g g g']],
    ['156_8', ['_.5 N2 W2.8 N2 W2.8 W2.4 B3.6 _.6 W2.8 N2.4 _', 'g g g d2.8 g g g g g']], ['156_6', ['_.5 N2 W2.8 N2 W2.8 W2.4 B3.6 _.6 W2.8 N2.4 _', 'g g g g d2.8 g g g g']], ['161_23', ['W2.25 W2.2 W2.35 N2.45 W2.6 H2.5 W2.7 N2.55 W2.45 W2.55 N2.6 W2.75 H2.25 _5.7', '_4.6 s4.6 d2.65 _2.5 g2.6 g2.6 g2.6 g2.55 g2.6 g2.65 _7.95']], ['161_26', ['_5.6 W2.2 N2.3 W3.7 H2.5 W2.5 N2.3 W2.2 W2.3 N2.4 W2.7 H2.4 W2.3 W2.5', '_7.8 g2.6 d2.4 _2.8 g2.5 g2.5 g2.5 g2.5 g2.5 g2.5 _2.5 d2.4 s2.4']], ['135_10', ['B3.6 _', '_']], ['135_12', ['_.4 W3 N2 N2.4 N2.2 _', '_']], ['158_11', ['_6.4 N2.2 W2.8 W2.8 _', 'g w g g d2.8 g']], ['158_2', ['_5.8 N2.2 N2.4 W2.6 B3.6 _.6 N2 W2.8 _1 W2.8 _', 'd4 g g g g g g g']], ['158_1', ['_6.4 W2.8 W2.8 N2.4 W2.8 _.4 W2.8 _', 'w g g g g g d2.4']], ['158_0', ['_2.2 H2.6 N2.6 _.4 N1.8 _.4 B3.6 _.4 N2 W2.8 _.6 W2.8 _', '_2 d3 g g g g g g']], ['158_8', ['_.6 W2.8 N2 _.6 B3.6 N2 W2.8 _ W2.8 N2 _', 'g g g g g g g g']]],
  [['140_8', R38], ['141_8', R38], ['140_7', VS], ['141_7', R51], ['140_6', V140], ['141_6', V141]], [['139_0', flip(R38)], ['139_1', flip(R51)], ['142_2', R51], ['142_9', ['N1.8 W2.8 _.4 N2 _1 B4 W2.8 _.6 N2 W2.8 _.6 W2.8 N2 _', 'd3 w g g g g g g g g']], ['140_5', ['_4.8 W2.8 W2.8 N2.4 _', 'w g g g g']], ['141_5', ['_5.6 N1.6 _.4 W2.6 _.4 N2 B3.8 W2.2 _', 'g g g g g g']]],
  [['136_13', ['_4.2 W2.6 F2.2 F3 W2.4 _', '_ d2.6 g g g']], ['136_8', ['_1.3 W2.6 F2.2 F3 W2.4 _.8 H2.7 _.2', 'g g g g _1 e2.7 _.2']], ['136_6', ['_.8 F2.4 _.8 F2.6 W2.6 W2.6 _', 'g g g w d2.6 _']], ['136_4', ['_.3 N1.6 _1 F2.4 W2.6 H2.8 _', 'g g g e2.8 _']], ['136_2', ['W2.4 H2.8 _', 'g d2.8 _']], ['136_15', ['W2.4 _2 F2.6 _1 F2.6 W2.6 _', 'g g g g g']], ['136_20', ST], ...[42, 33, 46, 26].map(i => ['136_' + i, G21]), ['136_44', ['_1 W2.8 N2 _', '_.6 w w _']], ['136_48', ['_3 W3 N1.8 _', 's s _1']], ['136_29', ['_2.6 W2.8 W2.8 _', '_ w w _']], ['136_35', ['_1 W2.8 N2 _1 N2 B3.4 _', 'w w w w w']]],
  ...[162, 163, 164].map(b => [...[19, 23].map(i => [b + '_' + i, ['H2.2 W2.8 W3 _1.4 F2.6 F2.6 _', 'd2.4 _ n2 n2 w2.4 w2.4 _']]), [b + '_21', ['H2.2 _1 W2.8 _.4 W2.8 F2.6 _1.2 F2.6 _', 'd2.4 _ w2.4 w2.4 n2 _']], ...[2, 9, 11, 13].map(i => [b + '_' + i, GA]), [b + '_28', ['_ W2.8 N2 W2.8 H2.4 _', '_ w w w d2.6 _']], ...[0, 5, 16].map(i => [b + '_' + i, E3]), [b + '_15', ['_1.6 N2 B3.4 N2 _', 'w w w _']], [b + '_31', ['_2.4 N2 F2.4 F2.2 _', '_ w w _']]]),
].flat().filter(q => q[1]));
// Vízimalom sétány 6-12 (71): the street side with four stairwells in the inner corners; read off 360-degree photos of 2025-26 set against the house corners
const VIZI = {
  '71_1': ['_1.4 W2.8 F2.4 _1.8 F2.5 W2.7 _', '_1.4 w2.4 _.5 w2.4 _.5 w2.4 _.4 s2.2 _.2 w2.2 _.2 w2.2 _'], '71_3': ['_3 W2.7 F2.6 _.8 F2.4 W2.2 H2.2 _.2', '_.4 w2.4 _1.4 w2.2 _.6 w2.2 _.4 w2.2 _ e2.4 _.2'],
  '71_59': ['_.2 H2.2 W2.6 F2.6 _1.2 F2.6 W2.7 _', '_.2 e2.4 _.3 w2.3 w2.3 w2.3 _.6 s2.4 w2.2 _'], '71_57': ['_.2 H2.2 _.4 W2.4 W2.3 _', '_.2 e2.4 _1.2 w2.6 _'],
  '71_5': ['_5.3 H2.2 _.2', '_5.1 e2.4 _.2'], '71_6': ['_.7 W2.6 _.8 N1.6 _.5 W2.4 _.2 W2.4 _', '_1.2 w2.2 _.4 w2 _.7 s2 _.3 s2.5 _'], '71_0': ['_.2 W2.3 _', '_'], '71_2': ['_.3 W2.4 _', '_'], '71_4': ['_.3 W2.4 _', '_'],
  '71_10': [GA[0], '_.6 w2.6 w2.6 w2.5 d2.2 w2.4 _'],
  // the gable ends of the tall houses on the walk: shop fronts between pillars, measured on 360-degree photos
  '72_7': [END, '_.4 s2.2 _.6 s3 _.5 v1.2 _.4 s3 _.5 s2.5 _'], '74_7': [END, '_.5 s1.6 _.6 s3 _.8 v1.3 _.4 s2.6 _.3 s1.2 _.5 s1.9 _'], '76_7': [END, '_.5 s1.7 _.7 s2.9 _.8 v1.6 _.7 s2.7 _.5 s2.4 _'], '143_5': [END, '_.7 s2.6 _.8 s3 _.6 v1.2 _.6 s2.9 _.4 s1.7 _'],
};
// what the map calls five storeys is four in these: garages and three floors
const FOUR = new Set([66, 68, 69, 139, 140, 141, 142, 158]), PANEL = new Set(Object.keys(BLOCKS).map(k => +k.split('_')[0]));
// Pitched-roof blocks: one plan (47, 48, 50, 51, 52, 54) and its mirror image (49, 53, 84)
const gate = 'w g g g g g g d g g g g g d g g g g', YARD = [garden[0], gate]; // two street-level doors on the yard side, measured on 360-degree photos of 48, 50, 52, 53, 54
const P6 = ['_5.4 W2.8 W2.6 N1.8 W2.6 _.2 W2.6 N1.8 W2.8 H2.8 W2.8 N1.8 W2.6 _.3 W2.8 N2 W2.8 _.2 W2.8 _', '_2.4 g g g g g g g g e2.8 g g g g g g g g _.8'], P5 = ['B3.4 N2.2 W2.8 N2 B3.8 N2 _.8 W2.6 _.5 B3.8 N2 W2.8 N2 _.4 B3.4 _', 'g g g d2.6 g g g g g d2.6 g g g'], P8 = ['_.6 B3.6 _.4 N2 W2.8 N2 _.4 B3.6 _', 'g g g d2.4 g g _'], BARE = ['_', '_'];
// Őrlő utca 1-17 (75, 82, 79): one plan, garages and four floors; read off straightened photos of 2025-26. w on the west side: glazed doors of store rooms, no drive leads to them
const ORLO = b => [
  [b + '_4', ['_.5 N1.7 W2.8 N1.3 B3.6 W3.3 N1.9 B4 W2.5 N2.1 W3.2 _1.6 B3.4 N1.6 W3.3 N2.3 H2.4', 'w2.4 w2.4 g2.5 g2.7 d2 g3 g2.8 g2.8 g2.8 g2.8 d2.2 g2.9 g3 g3.2 g3.1 g3 e2.4']],
  [b + '_0', ['_.7 B3.6 _1.4 W2.8 W2.4 N1.6 B3 W2.6 _.6 W2.8 _1 N1.9 _1.6 W2.8 _.2 H2.9 W2.8 N2.4 W2.4 W2.1 N1.7 H1.95', '_.4 w2.6 w2.6 w2.6 w2.6 d2.2 w2.4 w2.6 _.3 w2.8 ' + (b === 79 ? 'w2.6 g2.6 g2.6 e2.9 g2.6 w2.6 w2.6 w2.6' : b === 82 ? 'g2.6 g2.6 g2.6 e2.9 w2.6 w2.6 w2.6 w2.6' : 'g2.6 g2.6 g2.6 e2.9 g2.6 g2.6 g2.6 g2.6') + ' _1.1 e1.95']],
  [b + '_1', ['_.6 W2.6 N2.2 W3.2 W2.9 _', 'g g g g g w']], [b + '_2', ['_.5 B3.6 _.6 W2.8 N2 _', '_']], [b + '_3', ['_', '_3 w2.4 _.7']],
  [b + '_5', ['_.4 B3.4 N1.9 W2.8 W2.8 N1.9 B3.4 _', 'g g g g g w']], [b + '_6', ['_', '_']], [b + '_7', ['_.6 N2 W2.6 _', '_ w2.4 _']]];
const PITCHED = Object.fromEntries([
  ...[75, 79, 82].flatMap(ORLO),
  // Városfal köz, both sides, off straightened photos of 2025-26; the last 4.9 m of 51_7 are hidden by trees. Its garages are written w, not g: no pavement is laid by rule before them, trees and earth are there; the doors come from src/streets/varosfal-koz.js
  ['49_6', ['_.6 N1.5 B2.9 _1.2 N1.8 W2.8 N1.6 B2.8 W2.9 N2.3 B2.9 _.7 W2.8 N1.9 W3.1 _.9 B2.9 N2.2 _.7 B2.8 N2 W2.9 W2.9 _5.9', '_2.5 g2.5 _.5 g2.6 g2.6 _.4 d2.1 g2.25 g2.75 g2.95 g2.75 g2.9 d2.4 g3.05 g2.85 g2.7 g2.95 g2.75 g2.8 g2.8 g2.95 g2.95']],
  ['51_7', ['_5.9 W2.9 W2.9 N2 B2.8 _.7 N2.2 B2.9 _.9 W3.1 N1.9 W2.8 _.7 B2.9 N2.3 W2.9 B2.8 N1.6 W2.8 N1.8 _.9 N1.8 B2.9', 'w2.95 w2.95 w2.8 w2.8 w2.75 w2.95 w2.7 w2.85 w3.05 d2.4 w2.9 w2.75 w2.95 w2.75 w2.25 d2.2 _.3 w2.6 w2.6 _4.9']],
  ...[48, 50, 52, 54].map(b => [b + '_7', YARD]), ['84_6', flip(YARD)], ...[51, 54].map(b => [b + '_6', P6]), ...[47, 50, 52, 54].map(b => [b + '_5', P5]), ['53_6', flip(YARD)], ...[49, 53].map(b => [b + '_7', flip(P6)]), ...[49, 53, 84].flatMap(b => [[b + '_8', flip(P5)], [b + '_5', P8]]), ['51_8', P8],
  ['51_5', ['_.4 N2 W2.8 N2 W2.8 _.6 B3.8 W2.8 N2 W2.8 _.6 W2.8 B3.8 N2 W2.8 B3.8 _.6 N2 W2.8 N2 _.6 B3.8 _', 'g g g g g g d2.6 g g g g g d2.6 g g g g']], ...[47, 48, 49, 50, 51, 52, 53, 54, 84].flatMap(b => [[b + '_4', BARE], [b + '_9', BARE]]),
  // blue four-storey blocks: flats down to the ground, wide loggias
  ...[185, 186, 187].flatMap(b => [[b + '_2', ['_.6 W2.8 N1.8 _.4 B5 _.4 W2.8 _.6 H2.8 _.6 W2.8 _.4 B5 _.4 N1.8 W2.8 _', '_.6 W2.8 N1.8 _.4 B5 _.4 W2.8 _.6 d2.8 _.6 W2.8 _.4 B5 _.4 N1.8 W2.8 _']], [b + '_0', Array(2).fill('_.6 W2.8 _.5 N1.8 W2.8 B5 N1.8 W2.8 _ W2.8 N1.8 B5 W2.8 N1.8 _.5 W2.8 _.6')], [b + '_1', BARE], [b + '_3', BARE]]),
]);
// backs of the houses south of Lőpormalom utca, stepping out towards the lane
const BACK = { 7: ['W2.6 B3.4', 'g g'], 5: ['W3 N1.6 W', 'g g'], 3: ['B3.4 _', 'g g'], 1: ['W2.6', 'g'], 9: BARE, 0: ['_ W2.6 _1', BARE[0]], 8: ['_ N1.8 _', BARE[0]], 10: ['_ W2.6 _', BARE[0]], 2: BARE, 4: BARE, 6: BARE };
export const WALLS = {
  ...Object.fromEntries([55, 57, 58, 59, 61, 62, 63, 56, 60].flatMap(b => Object.entries(BACK).map(([k, w]) => [b + '_' + k, w]))),
  ...PITCHED,
  ...TOWERS, ...BLOCKS, ...VIZI,
  ...Object.fromEntries([66, 68, 69].map(b => [b + '_21', ['_.7 N1.7 W2.9 _', b === 68 ? '_.6 w w _.4' : '_']])), // short south walls on Őrlő utca
  ...Object.fromEntries([66, 68].map(b => [b + '_23', [G21[0], 'w w w w w d2.6 w _.8']])), // Őrlő utca side: the door is before the last balcony column (photos -94,120; -88,113; -150,139)
  // Lőpormalom utca, north side
  '50_6': ['_1.2 N2.3 W3.1 W3 B3.9 N2 B4.2 _1.4 W3 N2 W3.2 B4 N2.2 B4 N1.6 W3.2 W2.8 N2 B2.6', 'g g g g g g g g d g g g g g g g g w'],
  '47_6': ['_1.2 N2.3 W3.1 W3 B3.9 N2 B4.2 _1.4 W3 N2 W3.2 B4 N2.2 B4 N1.6 W3.2 W2.8 N2 B2.6', 'g g g g g g g g d g g g g g g g g w'],
  '84_7': ['B3.5 N2 W2.8 W3.2 N2 B4 N1.6 B4 W3.2 N2 W3 _1.4 B4.2 N2 B3.9 W3 W3.1 N2.3 _1.2', 'w g g g g g g g g d g g g g g g g g'], '47_7': YARD,
  // Sulyok utca, read off straightened photos of 2025-26: 14 equal bays; _ on the ground = the glazed garage doors drawn in src/streets/sulyok-utca.js
  '53_8': ['N B3.4 W2.7 N P3 B3.4 N W2.7 B3.4 N W2.7 N N B3.4', 'g g g d g g g g g d g g _ _'], '54_5': ['B3.4 N N W2.7 N B3.4 W2.7 N B3.4 W2.7 N P3 B3.4 N', '_ _ g g d g g g g g d g g g'],
  '50_5': ['_ _ N W2.7 N B3.4 W2.7 N B3.4 W2.7 N P3 B3.4 N', '_ _ g g d g g g g g d g g g'], '84_8': ['N B3.4 W2.7 N P3 B3.4 N W2.7 B3.4 N W2.7 N _ _', 'g g g d g g g g g d g g _ _'],
  // Pákász utca, read off straightened photos of 2025-26: 139 and 141 have 14 equal bays, one door up steps and one at street level; the bay marked _ on 141_8 is hidden by a shrub, the doors marked o and the red frames are drawn in src/streets/pakasz-utca.js
  '141_8': ['W N W H W N N W W B N W N W', 'g g _ e w g g g g w o g g g'], '139_0': ['W N W N B W W N N W H W N W', 'g g g o w g g g g g e w g g'], '139_9': ['_', '_'], '146_15': ['_', '_'],
  '145_5': ['_5.7 W2.7 H2.7 W2.6 F2.5 _.7 F2.5 N2.2 W2.95 H2.7 W2.3 W2.5 _', '_.3 g2.6 _.2 g2.5 _2.8 e2.7 g2.75 g2.6 g2.7 g2.9 w2.55 e2.7 g2.3 g2.4 _'],
  '146_14': ['_.5 W2.8 W2.8 H2.7 W2.9 N2.2 F2.6 _.7 F2.5 W2.7 H2.7 W2.7 _', '_.6 g2.6 g2.9 e2.7 w2.9 g2.8 g2.7 g2.7 g2.5 e2.7 w2.7 _'],
  '52_6': [garden[0], 'w g g g g g g d g g g g g g g g g w'],
  // school: rows of wide windows, blank end walls
  ...Object.fromEntries(['121_1', '121_6', '121_19'].map((k, i) => [k, i ? Array(2).fill('_.4' + ' W2.6 W2.6 N1.3 N1.3 W2.6'.repeat(4)) : ['_.6 W2.5 W2.6 W2.6 N1.3 N1.3 W2.6 W2.6 W2.6', '_.6 N1.3 N1.3 W2.6 W2.6 N1.3 N1.3 N1.3 N1.3 W2.6 W2.6']])), '121_5': ['_', '_'], '121_26': ['_', '_'],
  ...Object.fromEntries([48, 52, 54].map(b => [b + '_8', ['W3 N2 W2.6 W2.1 N1.9 _', 'g2.5 g2.3 d2 g2.3 g2.3 w2.3 _']])),
  '47_8': ['_3.8 W3 N2 W2.6 W2.1 N1.9 _', '_3.8 g2.5 g2.3 d2 g2.3 g2.3 w2.3 _'],
  // Vízimolnár köz, read off wall pictures from 7-11 lean-corrected photos each: three doors on the west side of 48 (9, 7, 5); the glazed garage doors are drawn in src/streets/vizimolnar-koz.js, w where no drive leads to them
  '48_7': ['W2.7 _.6 N2 _.5 B3.8 N1.8 W3 N1.6 B3.8 W2.3 N2.3 W2.2 B2.4 B3.9 N1.3 W3 B3 N2 W3 N2 _', '_.2 g2.4 g2.8 d3.3 g2.7 g2.7 g2.9 g2.8 g2.1 d3.3 g1.9 g2.4 g2.5 g2.4 g2.4 g2.4 d3.3 g2.6 g2.9 g2.7 w2.3 _'],
  '48_6': ['B1.7 N1.9 W2.6 W2.6 N1.5 B3.6 N1.4 B3.4 W2.9 N1.6 W1.9 B3.7 N1.7 _1.3 W2.9 B4.1 N1.9 W3.1 N2 _.4 B4 _1.5', '_1 g2.5 g2.6 g2.5 g2.5 g2.6 g2.8 g1.9 g2.9 d3.3 g3.2 g3.2 g3.2 g3.4 d3.3 g3 g3.1 g3 _1.7'],
  // Őrlő köz, read off wall pictures from lean-corrected photos; the garage doors come from src/streets/orlo-koz.js, so they are written w here: no paving is laid by rule before them
  '50_7': ['B3 N1.9 W2.9 W2.7 N1.7 B3.5 N2.4 B3.3 W2.3 N2.1 W2.7 B3.5 N2.2 W3.4 B3.4 N2 W3 N2 _6.3', '_.2 w2.6 w2.6 w2.6 w2.65 w2.65 w2.65 w2.65 w2.65 w2.7 d2.5 w2.8 w2.8 w2.8 w2.8 w2.8 d2.5 w2.8 w2.8 w2.8 w2.8 _.35'],
  '50_8': ['W2.8 N2.3 W3 W2.5 N2.4 _6.6', 'w2.9 w2.6 d2.7 w2.5 w2.85 w2.9 w3.05 _.1'],
  '53_5': ['N1.2 B3.4 _.6 N2.4 W2.6 N2.2 B3.6 W2.5 _.2', '_1.5 w3 w3.1 w2.8 d2.4 w3 w2.6 _.3'],
  '79_4': ['_6.5 N2.2 W2.8 _.4 B3.9 W3.2 N2.3 B3.6 W2.5 N2 W2.9 _.8 B4 _.6 W2.8 N2.2 _.2 H2.6 _.5', '_.5 w2.75 w2.7 w2.7 w2.7 d2.4 w2.75 w2.75 w2.75 w2.75 w2.75 d2.3 w2.75 w2.75 w2.75 w2.75 w2.75 e2.4'],
  '79_3': ['_', '_1.6 w2.6 _'], '79_2': ['_.4 B3.4 N1.8 W2.4 _', '_'],
  '47_5': ['_5.3 N2.3 W3.2 N1.9 B4 W3.6 N1.2 B3.7 N2 W3 N2 _.7 B3.6 _1.8', 'w3 w2.7 g2.5 g2.5 d3.3 g3 g3.3 g2.1 g2.9 g2.1 g2.85 d3.3 g2.4 g2.35'],
  '52_5': [P5[0], 'w w w d3.3 g g g g g d3.3 g g g'], '60_10': ['_', '_.9 g2 g2 _.9'],
  // Csónakház utca, bay by bay off lean-corrected wall pictures of 2025-26; three doors stand in recesses drawn in src/streets/csonakhaz-utca.js
  '146_8': ['W2.9 W2.72 H2.56 W2.72 _.6 N1.88 F2.37 _1 F2.5 N2.05 _.6 W2.77 H2.68 W2.77 F2.43 _.9 F2.38 N1.87 _.5 W2.72 H2.63 _.25 W2.65 W2.65 _.14', '_.25 g2.5 _.2 g2.5 e2.8 w2.45 _.35 g2.5 _.2 g2.5 _.3 g2.5 _.3 g2.5 _.35 w2.4 e2.75 g2.6 _.3 g2.5 _.3 g2.5 _.2 g2.5 _.25 w2.38 e2.67 _.5 g2.5 g2.5 _.19'],
  '148_12': ['W2.65 W2.53 H2.49 W2.73 _.5 N1.88 F2.37 _.9 F2.5 W2.83 H2.67 W2.85 _.4 N2 F2.55 _.9 F2.5 N2.05 _.8 W2.73 H2.62 W2.9 W2.75 _.13', 'g2.65 _.2 g2.35 e2.55 w2.45 _.45 g2.5 _.3 g2.5 _.4 g2.5 g2.55 e2.65 w2.55 _.25 g2.5 _.3 g2.5 _.3 g2.5 _.3 g2.5 _.45 w2.4 e2.85 g2.6 _.3 g2.5 _.38'],
  '139_2': ['B3.62 N1.98 _.5 W2.7 W2.55 N1.58 B3.25 W2.62 _.2 N2 _.3 W2.67 _2.55 W2.78 _.5 N2 W2.8 W2.8 B3.52 N1.68 W2.65 N1.95 _.7 N1.98 B3.67 _1.01', 'g2.55 _.2 g2.5 _.3 g2.5 g2.6 g2.6 _.3 g2.5 _.2 g2.5 _.2 g2.5 g2.45 e2.65 _2.55 g2.65 _.2 g2.5 _.4 g2.5 _.25 _2.4 _.3 o2.2 g2.55 _.2 g2.5 _.2 g2.5 _.2 g2.5 _1.41'],
  '142_1': ['B3.85 N2.15 _.6 N1.95 W2.55 N1.58 B3.47 _.25 W2.75 W2.7 N1.95 _.5 W2.72 _2.56 W2.72 _.4 N1.95 W2.75 B3.58 N1.57 W2.55 W2.7 N2 _.35 B3.7 _.33', '_.65 g2.5 _.3 g2.5 _.2 g2.5 g2.47 o2.08 _.45 g2.5 _.5 g2.5 _.2 g2.5 g2.6 g2.5 e2.7 _2.45 g2.65 g2.5 _.5 g2.5 g2.6 g2.6 g2.5 g2.5 g2.5 _1.23'],
  '139_3': ['W2.6 B3.4 N1.8 W2.7 N2 _6.63', 'g2.65 _.45 _2.4 o2.2 _.25 g2.5 g2.6 _.2 g2.5 _.3 g2.5 _.58'],
  '142_0': ['_5.4 N1.95 W2.65 N1.9 _.25 B3.52 W2.63 _.12', 'g2.55 g2.4 g2.45 g2.45 _.15 o2.2 _2.5 _.95 g2.5 _.27'],
  '146_5': ['_5.5 W2.8 W2.8 _6.22', '_5.9 w2.4 o2.3 _6.72'],
  '148_15': ['_5.1 W2.75 W2.75 _5.31', '_5.4 o2.2 _.4 w2.4 _5.51'],
  '146_6': ['W2.6 N2 _.2 B3.8 _', '_'],
  // Amfiteátrum utca, house 65: the short stair wall, the corner beside it and the two street-level doors of the south wall, photos of 2023-24
  '65_26': ['_.2 H2.6 _1.1 F2 F2.2 _.7', '_.1 e2.7 _.6 g2.4 _.3 g2.4 _.3'], '65_24': ['_.7 W2.6 _.5 W2.6 _', '_.7 d2 _1 w2.6 _'], '65_21': ['_.2 B2.8 N2 _.6 B3.6 B3.8 N2 N1.8 B3.2 N1.8 _', '_.5 w2.8 d2.4 w w w w d2.4 _2.2'],
  // south side: a row of identical houses on a raised ground floor
  ...Object.fromEntries([55, 57, 58, 59, 61, 62, 63, 56, 60].map(i => [i + '_11', south])),
};
// Storeys including the garage floor, where the map only counts flats
export const storeys = (b, i) => FOUR.has(i) ? 4 : [75, 79, 82].includes(i) ? 5 /* Őrlő utca 1-17, counted on photos */ : b.k === 'apartments' && b.r === 'hipped' && b.l === 3 ? 4 : b.l;
export const FLATS = new Set(Object.keys(WALLS).map(k => +k.split('_')[0]).filter(i => ![111, 121, 123, 185, 186, 187].includes(i))); // blocks of flats, even where the map does not say so
// Side of the shed for each door, in the order of growing distance along the wall: R right of the steps as you face them, L left, - hidden on every photo
export const SIDE = { '71_3': 'L', '71_5': 'L', '71_57': 'R', '71_59': 'R', '139_2': '-', '142_1': '-', '112_4': 'RRL', '113_4': 'RRL', '112_10': 'LRLR', '113_10': 'LRLR', '118_34': 'LRLR', '112_7': 'LLL', '113_7': 'RLL', '114_5': '-LR', '114_8': 'RR', '118_31': 'LL', '118_24': 'L', '148_12': 'LRR', '146_8': 'LLR', '148_19': 'RLR', '145_11': 'LRR', '149_18': 'LLR', '146_14': 'RR', '145_5': 'LL', '141_8': '-', '139_0': '-', '64_18': 'L', '64_20': 'L', '64_22': 'L', '136_4': 'L', '136_8': 'L', '135_26': '-', '140_6': '-', '141_6': '-' };
const cache = {};
export function bays(key, len) { // [[from, to, letter] ...] along the edge direction, or null; [upper, ground]
  const w = WALLS[key] || (len < 8.9 && PANEL.has(+key.split('_')[0]) ? ['_', len > 4.4 ? '_ w2.6 _' : '_'] : null); if (!w) return null;   // short corner pieces are bare if (cache[key]) return cache[key];
  return cache[key] = w.map(row => { const t = row.match(/[A-Za-z_][\d.]*/g).map(q => [q[0], +q.slice(1) || 0]), fixed = t.reduce((s, q) => s + q[1], 0), free = t.filter(q => !q[1]).length, k = free ? Math.min(1, (len - free * .8) / Math.max(fixed, .1)) : len / fixed, each = free ? (len - fixed * k) / free : 0; let x = len; return t.map(([c, m]) => { const v = m ? m * k : each; x -= v; return [Math.max(0, x), x + v, c]; }); });
}
