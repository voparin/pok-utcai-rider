// Shop boards drawn from the 360 photos (2025-26): words, letters, colours, sizes in metres. A shop whose board no photo shows gets none (docs/hianyzik.md).
// [background, width, height, [text, font, letter height, colour, y 0..1, x 0..1]..., options]
const SERIF = 'Georgia, "Times New Roman", serif', SCRIPT = '"Brush Script MT", "Segoe Script", "Snell Roundhand", cursive', SANS = 'Barlow, sans-serif', COND = '"Barlow Condensed", sans-serif', BLOCK = 'Impact, "Arial Narrow", sans-serif';
const S = (bg, w, h, ...t) => ({ bg, w, h, t }), dohany = S('#241a17', 2.3, .55, ['18', SANS, .2, '#f2eee6', .5, .13], ['NEMZETI', SERIF, .19, '#f2eee6', .3, .6], ['DOHÁNYBOLT', SERIF, .19, '#f2eee6', .72, .6]); dohany.ring = 1;
export const SIGNS = {
  'Blackhair Professional Aquincum': Object.assign(S('#a9bfae', 2.9, .95, ['BLACK HAIR', SANS, .2, '#2f4a45', .22], ['PROFESSIONAL', SANS, .2, '#2f4a45', .52], ['FODRÁSZAT', SANS, .2, '#2f4a45', .81]), { aw: '#d6cbc6' }),
  'Real pékség és pizzeria': S('#2b3038', 9, .95, ['Real', SCRIPT, .75, '#f4f2ec', .5, .13], ['PÉKSÉG', SANS, .55, '#f4f2ec', .55, .45], ['& pizzéria', SANS, .34, '#f4f2ec', .6, .8]),
  'Óbudai Varázsműhely – Kreatív Fejlesztőház': S('#e9e5e4', 3.9, .85, ['VARÁZSMŰHELY ÓBUDA', SANS, .25, '#5a5560', .3, .58], ['Kreatív Fejlesztőház', SANS, .25, '#5a5560', .72, .58]),
  'Zöldséges': S('#c9c6bb', 2.9, .85, ['ZÖLDSÉG', SERIF, .24, '#2b2a28', .28], ['VEGYESKERESKEDÉS', SERIF, .24, '#2b2a28', .72]),
  'Allegretto Étterem': S('#3a2621', 7, .9, ['Ristorante Allegretto', SCRIPT, .7, '#efe9dc', .52]), 'Rund': S('#4b4f4c', 1.8, .6, ['RUND', BLOCK, .45, '#e8e6df', .52]),
  'Príma': S('#26211f', 6.4, .62, ['Élelmiszer szupermarket', SANS, .36, '#f3f1ec', .5]),
  'Lagúna cukrászda': S('#eceaea', 2.1, 1.1, ['Szalon', SCRIPT, .55, '#a8574f', .5]), 'Nemzeti Dohánybolt': dohany,
  'Happy Ice Cream': S('#8fd0ea', 2.6, 1.05, ['Happy Cream', SCRIPT, .5, '#23407a', .55]), 'Happy ABC': S('#d8432b', 3.6, 1.05, ['Happy', SCRIPT, .3, '#ffd94a', .17, .32], ['ABC', BLOCK, .42, '#ffffff', .53, .32], ['beer · wine · coffee · dessert', SANS, .15, '#ffffff', .88, .4], ['OPEN', SANS, .26, '#ffffff', .22, .82], ['08–22', SANS, .22, '#ffffff', .5, .82]),
  'Lipóti Pékség': S('#2a2c2e', 9.5, .62, ['Lipóti Pékség és Kávézó', SERIF, .38, '#efece4', .5, .26], ['Lipóti Pékség és Kávézó', SERIF, .38, '#efece4', .5, .76]),
  'Padamed Optika': S('#e6cfa0', 2.6, .8, ['OPTIKA', SANS, .42, '#3b2417', .45]), 'Római Fagyizó Cukrászda': Object.assign(S('#d9d6cc', 3.4, .62, ['FRIENDS FAGYIZÓ', COND, .46, '#3a3632', .52]), { up: 1.5 }),
  'Don Bosco Cukrászda': S(null, 2.4, .5, ['CUKRÁSZDA', SANS, .38, '#c8231c', .5]), 'Szajuri 2011 Abc Kft.': S('#7ec23a', 1.9, .5, ['Lottózó', SANS, .36, '#c3261d', .5]),
  'Reál': Object.assign(S('#0f9a4c', 4.4, .72, ['Reál', SANS, .17, '#ffffff', .22, .15], ['PONT', BLOCK, .3, '#ffffff', .62, .15], ['Élelmiszerbolt', SANS, .38, '#ffffff', .52, .64]), { aw: '#5a3524' }), 'Wegabox': S('#4aa83c', 5.2, .95, ['Mister Wega', SANS, .7, '#ffd92e', .52]),
  'Haspók Büfé': Object.assign(S('#3a2420', 1.2, .8, ['HASPÓK', SANS, .2, '#e9b8a8', .27], ['BÜFÉ', SERIF, .32, '#f0c2b0', .68]), { side: 1 }), "Frankie's": S('#23201e', 6.6, .75, ['BURGER & PUB', COND, .46, '#d9b06a', .52, .3], ["FRANKIE'S", COND, .46, '#d9b06a', .52, .78]),
  'Bagoly Pub': S('#1b1a18', 2.8, .85, ['BAGOLY', SANS, .34, '#d79b3c', .34], ['PUB', SANS, .24, '#e8e2d2', .76]), 'Római téri Ételbár': S('#4a463f', 2.6, .75, ['ROMA', SERIF, .5, '#cfc7b4', .52]),
  'Hairline': S('#3fb56b', 2.7, .62, ['Hair Line', SERIF, .42, '#eef3e8', .52]), 'Krisztina divatáru': S('#b5321f', 2.9, 1.1, ['Krisztina Divatáru', SERIF, .3, '#efc98a', .2], ['ALSÓ-FELSŐ RUHÁZAT', SERIF, .2, '#efc98a', .52], ['S mérettől - XXXXL-ig', SERIF, .2, '#efc98a', .82]),
  'Selshape & Beauty': S('#dfe1e2', 3.4, .62, ['SOLAROVA', SERIF, .24, '#8a7a5c', .36], ['beauty', SCRIPT, .24, '#8a7a5c', .75, .62]), 'Nívó ABC': S('#d9e4ea', 3.2, .7, ['NÍVÓ ABC', SERIF, .5, '#24508a', .52]),
  'Római téri gyógyszertár': S(null, 5.4, .5, ['RÓMAI TÉRI GYÓGYSZERTÁR', SERIF, .3, '#3d2416', .5]), 'Római téri szépségszalon': S('#dcd9d6', 2.3, .5, ['SZÉPSÉGSZALON', SERIF, .24, '#4a4446', .52]), 'Római téri férfi fodrászat': S('#e59aa2', 2.4, .55, ['FÉRFI FODRÁSZAT', SERIF, .24, '#6b2f36', .52]),
  'Zöldség-Gyümölcs': S('#a8442c', 3.8, .55, ['ZÖLDSÉG-GYÜMÖLCS', SANS, .36, '#f2efe6', .52]), 'Római szépségszalon': Object.assign(S('#6d3b2a', 2.9, .85, ['Római', SCRIPT, .26, '#f0dfb4', .2], ['Szépségszalon', SCRIPT, .42, '#f3ead6', .66]), { up: 1.5 }),
  'Buda Döner Kebab': S('#1f1c1a', 3, .62, ['Buda', SERIF, .3, '#efe9dc', .32], ['Döner Kebab', SERIF, .17, '#efe9dc', .74]), 'Római Madonna Szépségszalon': S('#1d3566', 2.1, .75, ['SZÉPSÉGSZALON', SANS, .24, '#eef1f6', .36], ['Római Madonna', SANS, .17, '#d9574c', .74]),
  'Csónakház Élelmiszer Üzlet': S('#a5261f', 3.2, .5, ['ÉLELMISZER ÜZLET', SERIF, .3, '#f0e2cc', .52]), 'BarberFox & Foxy': S('#5a5d5c', 4, .45, ['BARBERFOX & FOXY', BLOCK, .32, '#1e1f20', .52]),
};
export const NONE = [[308.6, -52.2], [-56.3, -5.2], [-443.5, 16.7], [458, -323.4]];   // same name as another shop, but no such board on the photos (at the second one hangs ginkgo biobolt)
export const EXTRA = [ // boards on the photos that the map does not know; places good to a few metres
  { n: 'Fitness', p: [-331, 66.5], sign: S('#e8ebee', 5.6, .85, ['FITNESS', SANS, .42, '#1c1d20', .33, .33], ['&', SANS, .42, '#c4252b', .33, .58], ['GYM', SANS, .42, '#1c1d20', .33, .74], ['ÓRÁK   SZEMÉLYI EDZÉS', SANS, .19, '#1c1d20', .79]) },
  { n: 'Ötvös', p: [-307, 32], sign: S('#3d4f86', 4.6, .7, ['ÖTVÖS', SERIF, .3, '#dfe3ee', .32], ['ÉKSZERÜZLET', SERIF, .24, '#dfe3ee', .75]) },
  { n: 'Szolárium', p: [-379, -264], sign: S('#241f1d', 3.8, .75, ['Szolárium', SCRIPT, .58, '#f1ede4', .52]) },
  { n: 'Kozmetika', p: [-404.2, -187.8], sign: S('#ece9e2', 3, .7, ['Kozmetika & Makeup', SERIF, .28, '#3a3634', .52]) },
  { n: 'Ügyvédek', p: [-403.6, -182.6], sign: S('#ece9e2', 1.9, .45, ['ÜGYVÉDEK', SERIF, .3, '#3a3634', .52]) },
  { n: 'Heg-Men', p: [-411.2, -177], sign: S('#eef0ea', 2.2, .6, ['HEG-MEN', SERIF, .38, '#1f7a5a', .52]) },
  { n: 'Diszkont', p: [-464, -66.5], sign: S('#1f3f7a', 5.4, .6, ['SZUPER DISZKONT', SERIF, .34, '#d8362c', .52, .3]) },
  { n: 'Élelmiszer', p: [-129, -147], sign: Object.assign(S('#d9e4ea', 4.4, .7, ['ÉLELMISZER', SERIF, .5, '#24508a', .52]), { up: 1.5 }) },
  { n: 'Ginkgo', p: [-443.6, 16.6], sign: S('#2b3a34', 2.6, .55, ['ginkgo biobolt', SERIF, .3, '#5d7468', .52]) },
  { n: 'Totó', p: [-437.4, 13], sign: Object.assign(S('#e3c93a', 1.3, .85, ['TOTÓ', SANS, .32, '#1f5a3a', .28], ['LOTTÓ', SANS, .32, '#1f5a3a', .72]), { side: 1, up: .95 }) },
  // Kanóc utca: boards on the tall ground floors of houses 80, 73, 77 and 110
  { n: 'Vegyiáru', p: [-120.1, -146.1], sign: Object.assign(S('#d9e4ea', 4, .7, ['VEGYIÁRU', SERIF, .46, '#24508a', .52]), { up: 1.5 }) },
  { n: 'ABC', p: [-116.4, -147.9], sign: Object.assign(S('#d3dde1', 2.4, .8, ['ABC', SERIF, .62, '#2f66ae', .52]), { up: 1.5 }) },
  { n: 'Beauty Garden', p: [-169.9, -127.4], sign: Object.assign(S('#1d1d1f', 4.2, .7, ['Beauty Garden', SCRIPT, .5, '#f1efe9', .52]), { up: 1.5 }) },
  { n: 'Papír-írószer', p: [-215.4, -110.5], sign: Object.assign(S('#d5d6d3', 3.3, .55, ['PAPÍR-ÍRÓSZER', SANS, .28, '#2a5aa6', .52]), { up: 1.4 }) },
  { n: 'Automata szolárium', p: [-60.4, -182.5], sign: Object.assign(S('#e08a2c', 2.3, .75, ['automata', SCRIPT, .2, '#ffffff', .24], ['SZOLÁRIUM', SANS, .3, '#ffffff', .66]), { up: 1.5 }) },
  { n: 'Kapszula Gardrób', p: [-49, -210.4], sign: Object.assign(S('#efece6', 1.5, .8, ['KAPSZULA', SANS, .2, '#3a3436', .34], ['GARDRÓB', SANS, .2, '#3a3436', .7]), { up: 1.5 }) },
];
export const lettersClash = s => { const g = document.createElement('canvas').getContext('2d'), R = s.t.map(([t, f, h, , y, x = .5]) => { g.font = `600 ${h * 135}px ${f}`; const w = Math.min(g.measureText(t).width / 100, Math.min(x, 1 - x) * 2 * s.w * .94); return [x * s.w - w / 2, x * s.w + w / 2, y * s.h - h / 2, y * s.h + h / 2]; }); return R.some((a, i) => R.some((b, j) => j > i && a[0] < b[1] && b[0] < a[1] && a[2] < b[3] - .01 && b[2] < a[3] - .01)); };
export function paint(g, s, x, y, k) { // k = pixels per metre
  const W = s.w * k, H = s.h * k; g.save(); g.translate(x, y); if (s.bg) { g.fillStyle = s.bg; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(1, 1, W - 2, H - 2); }
  if (s.ring) { g.strokeStyle = '#c33227'; g.lineWidth = 5; g.beginPath(); g.arc(W * .13, H * .5, H * .34, 0, 7); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [t, f, h, c, yy, xx = .5] of s.t) { g.font = `600 ${h * k * 1.35}px ${f}`; g.fillStyle = c; const w = g.measureText(t).width, room = Math.min(xx, 1 - xx) * 2 * W * .94, q = Math.min(1, room / w); g.save(); g.translate(xx * W, yy * H); g.scale(q, 1); g.fillText(t, 0, 0); g.restore(); } g.restore();
}
