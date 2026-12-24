// Torma Károly utca (way 26): the set-stone channels, the pavements and the shop fronts on the house of no. 135, read off 360-degree photos of 2026; docs/utcak/anyos-torma.md. s along the mapped line from Ányos utca's north end, v to its right, metres.
// The parked rows stay as they were measured by machine: they match the photos.
export default ({ on }) => {
  const W = 26;
  const strip = (a, b, f, g, d = 4) => { const n = Math.max(1, Math.ceil((b - a) / d)), o = []; for (let i = 0; i <= n; i++) o.push(...on(W, a + (b - a) * i / n, f)); for (let i = n; i >= 0; i--) o.push(...on(W, a + (b - a) * i / n, g)); return o; };
  // the west face of 135 (x at z): a beauty salon behind a lattice, the door under a glass canopy, the lawyers' two grilled windows
  const face = z => -404.5 + 1.4 * (-179.1 - z) / 10.8;
  return {
    gutters: [...[[190, 345], [424, 466], [482, 505]].flatMap(([a, b]) => [strip(a, b, 2.75, 3.1), strip(a, b, -3.1, -2.75)])],
    asphalt: [
      strip(492, 522, 2.8, 5.4), // no grass strip between the lane and the southern bays at the bend
      [-411, -179.8, -404.6, -179.8, -403.3, -190, -408, -192, -407, -199, -409.6, -199, -411, -190], // the forecourt of the shops and its way out to the street
    ],
    lowclear: [[-413, -177, 1.6]], // nothing grows before the board
    walks: [[2.4, -495, -153.9, -480, -151.2, -470, -149, -458, -146.8], // the pavement south of the southern leg
      [1.6, ...[512, 522, 532, 542, 550].flatMap(s => on(W, s, -3.9))]], // and north of the eastern end
    build: ({ put, box, tint, door, addObstacle }) => {
      const rot = Math.atan2(1.4, -10.8), at = (z, out, g) => put(g, face(z) - out, z, rot);
      // white diamond lattices: the salon's wide front, the two windows
      const grille = (z, w, h, y) => {
        at(z, .04, tint(box(.02, h, w, 0, y, 0), '#2c2a2c'));
        for (let k = -w / 2; k <= w / 2 + .01; k += w / Math.round(w / .28)) at(z, .09, tint(box(.025, h, .035, 0, y, k), '#eceae4'));
        for (let k = -h / 2; k <= h / 2 + .01; k += h / Math.round(h / .34)) at(z, .09, tint(box(.03, .035, w, 0, y + k, 0), '#eceae4'));
      };
      grille(-187.8, 2.8, 2.3, 1.2); grille(-182.9, 1.5, 1.9, 1.4); grille(-180.8, .9, 1.8, 1.45);
      // the grilled window under the HEG-MEN board, round the corner
      put(tint(box(.03, 1.5, 2.2, 0, 1.15, 0), '#2c2a2c'), -410.85, -177, .1);
      for (let k = -1.1; k <= 1.11; k += .275) put(tint(box(.03, 1.5, .035, 0, 1.15, k), '#eceae4'), -410.9, -177, .1);
      for (let k = -.75; k <= .76; k += .375) put(tint(box(.035, .035, 2.2, 0, 1.15 + k, 0), '#eceae4'), -410.9, -177, .1);
      // the door, its frame, the canopy over it
      at(-185, .05, tint(box(.06, 2.35, 1.05, 0, 1.18, 0), '#eceae4'));
      for (let y = .35; y < 2; y += .5) at(-185, .09, tint(box(.02, .4, .7, 0, y, 0), '#2c2a2c'));
      at(-185, .5, tint(box(.95, .05, 1.9, 0, 2.62, 0), '#b9c4c8'));
      door(face(-185) - .1, -185, -.99, -.13);
      // the gravel bed with its two white posts
      at(-182, 1.1, tint(box(1.7, .05, 3.2, 0, .04, 0), '#8f8a80'));
      for (const z of [-180.9, -183.6]) { at(z, 1.95, tint(box(.07, .95, .07, 0, .5, 0), '#eceae4')); addObstacle(face(z) - 1.95, z, .1); }
    },
  };
};
