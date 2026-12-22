// Photographic surfaces. All sources are CC0 (ambientCG, Poly Haven); see README.
import * as T from 'three';
const files = import.meta.glob('./photo/*.webp', { eager: true, query: '?url', import: 'default' });
export const photo = {};
export async function loadPhotos() {
  await Promise.all(Object.entries(files).map(async ([f, url]) => {
    const n = f.slice(8, -5); let t = await new T.TextureLoader().loadAsync(url); if (n.startsWith('leaf_')) t = bleed(t.image); const leaf = n.startsWith('leaf_'), sky = n.startsWith('sky_');
    if (!n.endsWith('_n')) t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.wrapT = leaf || sky ? T.ClampToEdgeWrapping : T.RepeatWrapping; if (leaf) t.wrapS = T.ClampToEdgeWrapping; if (n === 'leaf_ivy') t.wrapS = t.wrapT = T.RepeatWrapping;
    t.anisotropy = leaf || sky ? 2 : 8; if (sky) { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } photo[n] = t;
  }));
  photo.paving = behaton(photo.asphalt.image);
}
// Give the see-through texels the average leaf colour, so distant mipmaps do not turn garish.
function bleed(img) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.translate(0, S); g.scale(1, -1); g.drawImage(img, 0, 0, S, S); const d = new Uint8Array(g.getImageData(0, 0, S, S).data.buffer), m = [0, 0, 0, 0];
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 220) { m[0] += d[i]; m[1] += d[i + 1]; m[2] += d[i + 2]; m[3]++; }
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 128) for (let k = 0; k < 3; k++) d[i + k] = m[k] / m[3];
  const t = new T.DataTexture(d, S, S); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// The wavy interlocking blocks of Római tér, cut out of the asphalt photo's grain.
function behaton(img) {
  const S = 1024, M = 1.6, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.drawImage(img, 0, 0, S, S); const d = g.getImageData(0, 0, S, S), p = d.data;
  const tri = v => Math.abs(((v % 1) + 1) % 1 - .5) * 4 - 1, h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S * M, v = y / S * M, a = v / .1 + .13 * tri(u / .1), row = ((Math.floor(a) % 16) + 16) % 16, fa = a - Math.floor(a), b = u / .2 + (row % 2) * .5 + .05 * tri(v / .1), bk = ((Math.floor(b) % 8) + 8) % 8, fb = b - Math.floor(b);
    const e = Math.min(Math.min(fa, 1 - fa) * .1, Math.min(fb, 1 - fb) * .2), j = Math.min(1, Math.max(0, (e - .002) / .005)), q = h(row, bk), k = (.86 + q * .28) * (.34 + .66 * j) * 1.12, i = (y * S + x) * 4, pink = h(row + 3, bk + 9) * .55 + .45;
    p[i] *= k * (1 + .13 * pink); p[i + 1] *= k * (1 - .03 * pink); p[i + 2] *= k * (1 - .09 * pink);
  }
  g.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
