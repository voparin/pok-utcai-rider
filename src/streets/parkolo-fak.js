// Measured trees that stood on a drawn parking bay, decided one by one on the photos (docs/utcak/targyak-parkolo.md). Positions are x, z in metres.
export default () => ({
  // [x, z of the measured tree, kind, [crown radius, top, bottom], colour, where two or more photos see its trunk]
  known: [[-18.1, -19.1, 'broad', null, null, [-20.4, -17.1]]],
  // no trunk here: asphalt or paving on the photos from two or more sides (at 48.8,-26.8 the photos see a young shrub, not a 19 m tree)
  clear: [[-55.2, 170.2, .6], [174.2, -59.2, .6], [-195.2, -284.8, .6], [-121.8, 178.2, .6], [420.5, -216.5, .6], [-177.5, 71.5, .6], [-184.5, -285.5, .6], [316.5, -228.5, .6], [-171.5, 86.5, .6], [48.8, -26.8, .6], [-421.2, -174.8, .6]],
});
