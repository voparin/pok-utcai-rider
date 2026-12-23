// Textures painted on canvases at start-up; photographic ones are in photos.js.
import * as T from 'three';
import { rng } from './geo.js';
export const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
export function tex(c, { srgb = true, repeat = false, aniso = 8 } = {}) {
  const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = aniso; return t;
}
// Tileable noise: R fine speckle, G medium blotches, B large clouds, A cracks.
export function noiseTex() {
  const n = 512, d = new Uint8Array(n * n * 4), r = rng(7);
  const layer = f => { const g = Float32Array.from({ length: f * f }, r); return (x, y) => { const u = x / n * f, v = y / n * f, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const G = (i, j) => g[(j % f) * f + i % f]; return (G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b; }; };
  const l = [8, 16, 32, 64, 128, 256].map(layer), c1 = layer(6), c2 = layer(14), c3 = layer(50);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = (y * n + x) * 4, L = l.map(f => f(x, y));
    d[k] = 255 * (r() * .55 + L[5] * .45);
    d[k + 1] = 255 * (L[2] * .4 + L[3] * .3 + L[4] * .3);
    d[k + 2] = 255 * (L[0] * .5 + L[1] * .3 + L[2] * .2);
    const w = c1(x, y) * .6 + c2(x, y) * .3 + c3(x, y) * .1; d[k + 3] = 255 * Math.min(1, Math.abs(w - .5) * 75);
  }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

// ---- Facade atlas -------------------------------------------------------------------------
export const CELL = { blank: 0, wide: 1, narrow: 2, pair: 3, balcony: 4, gblank: 5, gwin: 6, garage: 7, door: 8, shop: 9, wide2: 10, wide3: 11, narrow2: 12, house: 13, stain: 14, gvent: 15 };
export function facadeAtlas({ wall, base, accent, shutter = '#8c4a34', seams = true, grain = 1, grid = false, key = false, seed = 1, S = 384 }) {
  const [c, g] = canvas(S * 4), [m, gm] = canvas(S * 4), [e, ge] = canvas(S * 4), r = rng(seed);
  gm.fillStyle = '#00e800'; gm.fillRect(0, 0, S * 4, S * 4); ge.fillStyle = '#000'; ge.fillRect(0, 0, S * 4, S * 4);
  const u = S / 100, at = i => [(i % 4) * S, (i >> 2) * S];
  const glass = (x, y, w, h, o = {}) => { // one window opening, percent coordinates inside the current cell
    const X = x * u, Y = y * u, W = w * u, H = h * u;
    g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(X - 1.6 * u, Y - 1.8 * u, W + 3.2 * u, H + 3.2 * u);
    g.fillStyle = o.frame || '#eceae4'; g.fillRect(X - .9 * u, Y - .7 * u, W + 1.8 * u, H + 1.6 * u);
    const n = o.n || 1, f = (o.bar || 1.5) * u;
    for (let i = 0; i < n; i++) for (let j = 0; j < (o.m || 1); j++) {
      const gw = W / n, gh = H / (o.m || 1), px = X + i * gw + f * .6, py = Y + j * gh + f * .6, pw = gw - f * 1.2, ph = gh - f * 1.2;
      const q = g.createLinearGradient(0, py, 0, py + ph); q.addColorStop(0, '#2b3338'); q.addColorStop(1, '#465058'); g.fillStyle = q; g.fillRect(px, py, pw, ph);
      if (o.curtain) {
        g.fillStyle = o.curtain; const open = o.open ?? .3, cw = pw * (1 - open), left = n === 1 || i < n / 2, x0 = left ? px : px + pw - cw; g.fillRect(x0, py, cw, ph);
        g.fillStyle = 'rgba(60,50,40,.16)'; for (let k = 0; k < cw; k += 2.2 * u) g.fillRect(x0 + k, py, .8 * u, ph);
      }
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(px, py, pw, 1.4 * u);
      gm.fillStyle = '#002a10'; gm.fillRect(cx + px, cy + py, pw, ph);
      const w2 = ge.createLinearGradient(0, cy + py, 0, cy + py + ph); w2.addColorStop(0, o.tv ? '#8fb4ff' : '#ffc67a'); w2.addColorStop(1, o.tv ? '#33508c' : '#b8752e'); ge.fillStyle = w2; ge.fillRect(cx + px, cy + py, pw, ph);
    }
    if (o.box) { g.fillStyle = o.box; g.fillRect(X - 1 * u, Y - 5 * u, W + 2 * u, 5 * u); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(X - 1 * u, Y - .6 * u, W + 2 * u, .8 * u); }
    if (o.blind) { g.fillStyle = '#e6e2d8'; g.fillRect(X, Y, W, H * o.blind); g.fillStyle = 'rgba(0,0,0,.13)'; for (let k = 0; k < H * o.blind; k += 1.7 * u) g.fillRect(X, Y + k, W, .5 * u); gm.fillStyle = '#00b000'; gm.fillRect(cx + X, cy + Y, W, H * o.blind); ge.fillStyle = '#120c05'; ge.fillRect(cx + X, cy + Y, W, H * o.blind); }
    if (o.sill !== false) { g.fillStyle = '#c9c6bd'; g.fillRect(X - 2 * u, Y + H + .8 * u, W + 4 * u, 1.5 * u); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(X - 1.6 * u, Y + H + 2.3 * u, W + 3.2 * u, 1.6 * u); g.fillStyle = 'rgba(30,25,20,.07)'; g.fillRect(X - 1 * u, Y + H + 4 * u, 2 * u, 14 * u); g.fillRect(X + W - 1 * u, Y + H + 4 * u, 2 * u, 18 * u); }
  };
  let cx = 0, cy = 0;
  const cell = (i, ground, fn) => {
    [cx, cy] = at(i); g.save(); g.beginPath(); g.rect(cx, cy, S, S); g.clip(); g.translate(cx, cy);
    g.fillStyle = ground ? base : wall; g.fillRect(0, 0, S, S);
    g.globalAlpha = ground ? .45 : .8; const n = 9000 * grain;                      // exposed aggregate
    for (let k = 0; k < n; k++) { const v = r(); g.fillStyle = v < .45 ? 'rgba(40,30,22,.30)' : v < .8 ? 'rgba(255,244,224,.26)' : 'rgba(120,84,56,.4)'; const q = (.25 + r() * .5) * u; g.fillRect(r() * S, r() * S, q, q); }
    g.globalAlpha = 1;
    if (seams && !ground) { const pale = shutter === '#5b3a28'; g.fillStyle = pale ? 'rgba(236,231,220,.95)' : 'rgba(214,203,180,.85)'; g.fillRect(0, 0, S, (pale ? 2.4 : 1.5) * u); g.fillRect(0, 0, (pale ? 2 : 1.1) * u, S); /* white joints on the pitched-roof blocks: photos 165,194; 229,190 */ g.fillStyle = pale ? 'rgba(60,50,40,.35)' : 'rgba(60,50,40,.14)'; g.fillRect(0, 1.5 * u, S, .4 * u); g.fillStyle = 'rgba(40,34,28,.05)'; g.fillRect(0, 0, S, 9 * u); }
    fn && fn(); g.restore();
  };
  const C = CELL, white = '#e9e4d8'; if (key) accent = '#ff00ff'; const slab = key && seams && shutter !== '#5b3a28';
  cell(C.blank); cell(C.stain, 0, () => { for (let i = 0; i < 9; i++) { const x = r() * S, q = g.createLinearGradient(0, 0, 0, S * (.3 + r() * .6)); q.addColorStop(0, 'rgba(50,44,38,.2)'); q.addColorStop(1, 'rgba(50,44,38,0)'); g.fillStyle = q; g.fillRect(x, 0, (1 + r() * 5) * u, S); } });
  cell(C.wide, 0, () => glass(22, 24, 56, 48, { n: 2, curtain: white, open: .35 }));
  cell(C.wide2, 0, () => glass(22, 24, 56, 48, { n: 2, curtain: '#d8b98a', open: .7, box: shutter }));
  cell(C.wide3, 0, () => glass(22, 24, 56, 48, { n: 2, blind: .62, box: shutter }));
  cell(C.narrow, 0, () => glass(36, 24, 27, 48, { m: 1, curtain: white, open: .55 }));
  cell(C.narrow2, 0, () => { if (!slab) return glass(36, 24, 27, 48, { m: 2, tv: 1 }); glass(36, 22, 27, 68, { curtain: white, open: .45, sill: false }); g.fillStyle = accent; g.fillRect(32 * u, 60 * u, 35 * u, 2.4 * u); g.fillRect(32 * u, 90 * u, 35 * u, 2.4 * u); for (let i = 0; i < 9; i++) g.fillRect((32 + i * 4.2) * u, 60 * u, 1.2 * u, 31 * u); });
  cell(C.pair, 0, () => { glass(12, 24, 24, 48, { curtain: white }); glass(56, 24, 32, 48, { n: 1, blind: .3 }); });
  cell(C.balcony, 0, () => { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 0, S, S); glass(12, 16, 26, 82, { sill: false, curtain: white, open: .5 }); glass(44, 22, 44, 46, { n: 2, curtain: '#e6d8c0', open: .4 }); });
  const dirt = () => { const q = g.createLinearGradient(0, S * .72, 0, S); q.addColorStop(0, 'rgba(70,58,44,0)'); q.addColorStop(1, 'rgba(70,58,44,.45)'); g.fillStyle = q; g.fillRect(0, S * .7, S, S * .3); };
  cell(C.gblank, 1, dirt);
  cell(C.gvent, 1, () => { g.fillStyle = accent; g.fillRect(34 * u, 26 * u, 32 * u, 74 * u); g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 15; i++) g.fillRect(36 * u, (29 + i * 4.6) * u, 28 * u, 1.6 * u); dirt(); });
  cell(C.gwin, 1, () => { if (slab) glass(22, 16, 56, 82, { n: 2, m: 5, bar: 4, frame: accent, sill: false }); /* painted white in buildings.js: glazed double doors of the workshops and stores beside the stairs */ else glass(18, 22, 64, 56, { n: 4, m: 4, frame: slab ? '#e9e7e0' : accent }); dirt(); });
  cell(C.garage, 1, () => { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(8 * u, 14 * u, 84 * u, 86 * u); g.fillStyle = accent; g.fillRect(10 * u, 17 * u, 80 * u, 83 * u); if (shutter === '#5b3a28') { for (let y = 17; y < 100; y += 4.2) { g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(10 * u, y * u, 80 * u, 1.1 * u); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(10 * u, (y + 1.1) * u, 80 * u, .8 * u); } dirt(); return; } /* the pitched-roof houses have doors of level boards */ for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.07)'; g.fillRect((10 + i * 4) * u, 17 * u, 2 * u, 83 * u); } g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(49.6 * u, 17 * u, .8 * u, 83 * u); g.fillStyle = '#ddd'; g.fillRect(52 * u, 58 * u, 3 * u, 1.4 * u); dirt(); });
  cell(C.door, 1, () => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(16 * u, 10 * u, 68 * u, 90 * u); glass(19, 13, 62, 16, { n: 3, frame: accent, sill: false }); glass(19, 31, 40, 68, { n: 2, frame: accent, sill: false }); g.fillStyle = accent; g.fillRect(61 * u, 30 * u, 21 * u, 70 * u); g.fillStyle = '#b9bcbd'; g.fillRect(65 * u, 44 * u, 13 * u, 24 * u); g.fillStyle = '#333'; for (let i = 0; i < 12; i++) g.fillRect((67 + (i % 2) * 5) * u, (46 + (i >> 1) * 3.4) * u, 3.4 * u, 1.5 * u); g.fillStyle = '#ddd'; g.fillRect(37.6 * u, 58 * u, 1.2 * u, 14 * u); });
  const goods = (x, y, w, h) => { for (let k = 0; k < 3; k++) for (let i = 0; i < w; i += 3.2) if (r() < .5) { g.fillStyle = `hsla(${15 + r() * 40},${10 + r() * 25}%,${24 + r() * 30}%,.6)`; const q = 2 + r() * 6; g.fillRect((x + i) * u, (y + h * (k + 1) / 3 - q) * u, 2.7 * u, q * u); } g.fillStyle = 'rgba(255,240,210,.16)'; for (let i = 0; i < 3; i++) g.fillRect((x + 4 + i * w / 3) * u, (y + 2) * u, w / 5 * u, 1.4 * u); };
  cell(C.shop, 1, () => { if (grid) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(4 * u, 8 * u, 92 * u, 92 * u); g.fillStyle = accent; g.fillRect(5 * u, 10 * u, 90 * u, 90 * u); glass(7, 13, 86, 62, { n: 5, m: 3, frame: accent, sill: false }); goods(9, 34, 82, 38); return; } glass(5, 26, 58, 66, { n: 2, frame: accent, sill: false, curtain: '#f1d9a8', open: .92 }); goods(8, 44, 52, 46); glass(68, 26, 26, 73, { frame: accent, sill: false }); });
  cell(C.house, 0, () => { if (slab) return glass(18, 12, 64, 74, { m: 5, frame: '#e4e2da' }); glass(30, 26, 40, 48, { n: 2, frame: '#6b4a30', curtain: white, open: .3 }); });
  if (key) { // turn the key colour into a mask (red channel of the roughness map) so every building can have its own paint
    const W = S * 4, d = g.getImageData(0, 0, W, W), q = gm.getImageData(0, 0, W, W), p = d.data; for (let i = 0; i < p.length; i += 4) { const hi = Math.max(p[i], p[i + 2]), m2 = Math.min(p[i], p[i + 2]) - p[i + 1]; if (m2 > 24) { const k = Math.min(1, m2 / hi * 1.15); q.data[i] = 255 * k; const v = hi * k + p[i + 1] * (1 - k); p[i] = p[i] * (1 - k) + v * k; p[i + 1] = p[i + 1] * (1 - k) + v * k; p[i + 2] = p[i + 2] * (1 - k) + v * k; } } g.putImageData(d, 0, 0); gm.putImageData(q, 0, 0);
  }
  return { map: tex(c), rough: tex(m, { srgb: false }), emis: tex(e) };
}
// ---- Foliage ------------------------------------------------------------------------------
export function barkTex(birch) {
  const [c, g] = canvas(256), r = rng(3); g.fillStyle = birch ? '#dcd8cc' : '#6d5c4a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < (birch ? 70 : 500); i++) { g.fillStyle = birch ? 'rgba(30,28,26,.75)' : r() < .6 ? 'rgba(38,28,20,.35)' : 'rgba(170,150,125,.25)'; birch ? g.fillRect(r() * 256, r() * 256, 8 + r() * 40, 1 + r() * 4) : g.fillRect(r() * 256, r() * 256, 1 + r() * 4, 20 + r() * 60); }
  return tex(c, { repeat: true });
}
