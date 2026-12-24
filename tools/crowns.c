// Fits every tree crown (radius, top, bottom) to the greenery outlines of the 360 photos. Called by crowns.py.
// Photo = 360 azimuths x NR rows of 1 degree, from E0 degrees below the horizon up to 42 above (below the horizon the photo shows the ground where no crown hangs low). A crown is an upright ellipsoid; a house hides what is behind it.
#include <math.h>
#include <stdlib.h>
#include <string.h>
#ifndef E0
#define E0 0
#endif
#define NR (42 + E0)
#define MID(e) ((TANR[e] + TANR[(e) + 1]) / 2)
#define RAD 0.017453292519943295
typedef unsigned char u8;
static float TANR[NR + 1];
static void init(void) { if (!TANR[NR]) for (int i = 0; i <= NR; i++) TANR[i] = tanf((i - E0) * RAD); }
// distance to the nearest house in every pixel; walls: x0 z0 x1 z1 top(above sea)
void depth(int np, const float *cam, int nw, const float *w, float *out) {
  init();
  for (int p = 0; p < np; p++) { const float *c = cam + p * 4; float *o = out + (long)p * 360 * NR; for (int i = 0; i < 360 * NR; i++) o[i] = 1e9f;
    for (int k = 0; k < nw; k++) { const float *s = w + k * 5; float ax = s[0] - c[0], az = s[1] - c[1], bx = s[2] - c[0], bz = s[3] - c[1]; float mx = (ax + bx) / 2, mz = (az + bz) / 2, hl = hypotf(ax - bx, az - bz) / 2; if (hypotf(mx, mz) - hl > 160) continue;
      float a = atan2f(ax, -az) - c[3], b = atan2f(bx, -bz) - c[3], d = b - a; while (d > M_PI) d -= 2 * M_PI; while (d < -M_PI) d += 2 * M_PI; if (d < 0) { a = b; d = -d; }
      int i0 = (int)ceilf(a / RAD - .5f), i1 = (int)floorf((a + d) / RAD - .5f); float ex = bx - ax, ez = bz - az;
      for (int i = i0; i <= i1; i++) { float t = (i + .5f) * RAD + c[3], dx = sinf(t), dz = -cosf(t), den = dx * ez - dz * ex; if (fabsf(den) < 1e-6f) continue; float r = (ax * ez - az * ex) / den; if (r < .3f) continue; float m = (s[4] - c[2]) / r; int j = ((i % 360) + 360) % 360; for (int e = 0; e < NR && MID(e) < m; e++) if (!(MID(e) < 0 && 1.8f / -MID(e) < r) && r < o[j * NR + e]) o[j * NR + e] = r; } } } }
// pixels covered by one crown: calls add on each
#define EACH(BODY) { float dx = x - c[0], dz = z - c[1], d = hypotf(dx, dz), H = top - bot, yc = (top + bot) / 2 + gy - c[2], hh = H / 2; float t0 = atan2f(dx, -dz) - c[3]; int full = d < r * .98f; float hw = full ? 3.1415f : asinf(fminf(.9999f, r / d)); int i0 = (int)ceilf((t0 - hw) / RAD - .5f), i1 = (int)floorf((t0 + hw) / RAD - .5f); if (full) { i0 = 0; i1 = 359; } \
  for (int i = i0; i <= i1; i++) { float g = (i + .5f) * RAD - t0, q = d * sinf(g), n = d * cosf(g), f = 1 - q * q / (r * r); if (f <= 0) continue; float a = r * sqrtf(f), b = hh * sqrtf(f), A = n * n - a * a, lo, hi, D2; if (A <= 1e-3f) { if (n + a <= 0) continue; float up = yc + b; if (n < a && fabsf(yc) < b * sqrtf(fmaxf(0, 1 - n * n / (a * a)))) { lo = -9; hi = 99; } else if (yc > 0) { lo = yc / (n + a); hi = 99; } else continue; (void)up; } \
    else { if (n < 0) continue; D2 = yc * yc * n * n - A * (yc * yc - b * b); if (D2 < 0) continue; D2 = sqrtf(D2); lo = (n * yc - D2) / A; hi = (n * yc + D2) / A; } if (hi <= TANR[0]) continue; \
    int j = ((i % 360) + 360) % 360; float nd = fmaxf(n - a * .6f, .5f); int e = 0; float th = lo; while (e < NR && (TANR[e] + TANR[e + 1]) / 2 < th) e++; for (; e < NR && MID(e) < hi; e++) { if (MID(e) < 0 && 1.8f / -MID(e) < nd) continue; long k = j * NR + e; if (nd < dep[k]) { BODY } } } }
void cover(int np, const float *cam, const float *depA, int nt, const float *t, float far, unsigned short *cnt) {
  init(); for (int p = 0; p < np; p++) { const float *c = cam + p * 4, *dep = depA + (long)p * 360 * NR; unsigned short *n_ = cnt + (long)p * 360 * NR; for (int k_ = 0; k_ < nt; k_++) { const float *q_ = t + k_ * 6; float x = q_[0], z = q_[1], gy = q_[2], r = q_[3], top = q_[4], bot = q_[5]; if (hypotf(x - c[0], z - c[1]) > far) continue; EACH(n_[k]++;) } } }
// cost change of a crown on its own, given all the others: +1 where it covers what the photo shows as free, -1 where it covers green nobody else covers
static float gain(int np, const float *cam, const float *depA, const u8 *veg, const unsigned short *cnt, const int *L, int nl, float x, float z, float gy, float r, float top, float bot, float *per) {
  float G = 0; for (int l = 0; l < nl; l++) { int p = L[l]; const float *c = cam + p * 4, *dep = depA + (long)p * 360 * NR; const unsigned short *n_ = cnt + (long)p * 360 * NR; const u8 *v = veg + (long)p * 360 * NR; float s = 0; EACH(if (!n_[k]) { if (v[k] == 1) s += 1; else if (v[k] == 0) s -= 1; }) float dd = hypotf(x - c[0], z - c[1]); s /= 1 + 6000.f / (dd * dd + 60); if (per) per[l] = s; G += s; } return G; }
static void put(const float *cam, const float *depA, unsigned short *cnt, const int *L, int nl, const float *q, int by) { float x = q[0], z = q[1], gy = q[2], r = q[3], top = q[4], bot = q[5]; for (int l = 0; l < nl; l++) { int p = L[l]; const float *c = cam + p * 4, *dep = depA + (long)p * 360 * NR; unsigned short *n_ = cnt + (long)p * 360 * NR; EACH(n_[k] += by;) } }
// one round over the trees listed in idx; limits in lim: r0 r1 h0 h1; keep = strength of the wish to stay at the first guess q0
int fit(int np, const float *cam, const float *depA, const u8 *veg, unsigned short *cnt, int nt, float *t, const float *t0, int ni, const int *idx, const float *lim, float far, float keep, float step, float *score) {
  init(); int changed = 0, *L = malloc(sizeof(int) * np);
  for (int a = 0; a < ni; a++) { float *q = t + idx[a] * 6; const float *o = t0 + idx[a] * 6; int nl = 0; for (int p = 0; p < np; p++) { float d = hypotf(q[0] - cam[p * 4], q[1] - cam[p * 4 + 1]); if (d < far && d > 2) L[nl++] = p; } if (nl < 3) { score[a] = 0; continue; }
    put(cam, depA, cnt, L, nl, q, -1); float best = -1e9f, b[3] = {q[3], q[4], q[5]}, c0[3] = {q[3], q[4], q[5]};
    for (int k = 0; k < 13; k++) { float r = c0[0], h = c0[1], g = c0[2]; switch (k) { case 1: r *= 1 + step; break; case 2: r /= 1 + step; break; case 3: h *= 1 + step; break; case 4: h /= 1 + step; break; case 5: g += step * 2.5f; break; case 6: g -= step * 2.5f; break; case 7: r *= 1 + step; h *= 1 + step; break; case 8: r /= 1 + step; h /= 1 + step; break; case 9: r *= 1 + step; h /= 1 + step; break; case 10: r /= 1 + step; h *= 1 + step; break; case 11: r *= 1 + step; g -= step * 2.5f; break; case 12: h *= 1 + step; g += step * 2.5f; break; }
      if (r < lim[0]) r = lim[0]; if (r > lim[1]) r = lim[1]; if (h < lim[2]) h = lim[2]; if (h > lim[3]) h = lim[3]; if (g < .4f) g = .4f; if (g > h * .6f) g = h * .6f; float lr = logf(r / o[3]), lh = logf(h / o[4]), lg = (g - o[5]) / 3, s = gain(np, cam, depA, veg, cnt, L, nl, q[0], q[1], q[2], r, h, g, 0) - keep * (lr * lr + lh * lh + lg * lg); if (s > best + 1e-3f) { best = s; b[0] = r; b[1] = h; b[2] = g; } }
    if (b[0] != q[3] || b[1] != q[4] || b[2] != q[5]) changed++; q[3] = b[0]; q[4] = b[1]; q[5] = b[2]; score[a] = best; put(cam, depA, cnt, L, nl, q, 1); }
  free(L); return changed; }
// what single crowns would bring if added (or bring now, when removed first): total and number of photos for and against
void value(int np, const float *cam, const float *depA, const u8 *veg, unsigned short *cnt, int nt, const float *t, int present, float far, float *out) {
  init(); int *L = malloc(sizeof(int) * np); float *per = malloc(sizeof(float) * np);
  for (int a = 0; a < nt; a++) { const float *q = t + a * 6; int nl = 0; for (int p = 0; p < np; p++) { float d = hypotf(q[0] - cam[p * 4], q[1] - cam[p * 4 + 1]); if (d < far && d > 2) L[nl++] = p; } if (present) put(cam, depA, cnt, L, nl, q, -1); out[a * 3] = gain(np, cam, depA, veg, cnt, L, nl, q[0], q[1], q[2], q[3], q[4], q[5], per); int f = 0, g = 0; for (int l = 0; l < nl; l++) { f += per[l] > .15f; g += per[l] < -.15f; } out[a * 3 + 1] = f; out[a * 3 + 2] = g; if (present) put(cam, depA, cnt, L, nl, q, 1); }
  free(L); free(per); }
void place(int np, const float *cam, const float *depA, unsigned short *cnt, int nt, const float *t, float far, int by) { init(); int *L = malloc(sizeof(int) * np); for (int a = 0; a < nt; a++) { const float *q = t + a * 6; int nl = 0; for (int p = 0; p < np; p++) if (hypotf(q[0] - cam[p * 4], q[1] - cam[p * 4 + 1]) < far) L[nl++] = p; put(cam, depA, cnt, L, nl, q, by); } free(L); }
