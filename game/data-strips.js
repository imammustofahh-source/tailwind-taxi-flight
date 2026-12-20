/* TAILWIND TAXI — the sixteen cliff strips of the one-way ring.
   The island wind circles the archipelago clockwise and never reverses,
   so every strip is visited in ring order. Overshoot one and the only
   way back is the whole way round. */
(function () {
  "use strict";
  var TT = (window.TT = window.TT || {});

  /* Each strip: name, compass bearing of the leg that arrives there,
     cliff height, runway length in metres, landing fee, crosswind
     temper (0 calm .. 9 wild), fuel price per litre, and the colour
     of its little terminal hut. Short, high, windy strips pay best
     because passengers know what the landing asks of the pilot. */
  TT.STRIPS = [
    { name: "Port Saffron", short: "SAF", bearing: 24, cliff: 118, runway: 640, fee: 6, cross: 2, fuelPrice: 2.1, hut: "#e8a33d", rock: "#8a5a44", note: "home dock, tea always on" },
    { name: "Gullwing Steps", short: "GUL", bearing: 47, cliff: 164, runway: 520, fee: 7, cross: 4, fuelPrice: 2.3, hut: "#d95f43", rock: "#7c4f3e", note: "gulls own the threshold" },
    { name: "Tern Hollow", short: "TER", bearing: 69, cliff: 142, runway: 560, fee: 6, cross: 3, fuelPrice: 2.2, hut: "#4f9d8f", rock: "#6e5648", note: "sheltered bowl, kind air" },
    { name: "Copper Bluff", short: "COP", bearing: 91, cliff: 231, runway: 430, fee: 9, cross: 6, fuelPrice: 2.6, hut: "#b56a32", rock: "#96603c", note: "copper dust on the wind" },
    { name: "Lantern Cay", short: "LAN", bearing: 114, cliff: 97, runway: 610, fee: 6, cross: 2, fuelPrice: 2.0, hut: "#e6c85a", rock: "#7a5c46", note: "lamps lit by day too" },
    { name: "Sirocco Shelf", short: "SIR", bearing: 137, cliff: 208, runway: 455, fee: 9, cross: 7, fuelPrice: 2.7, hut: "#c94f38", rock: "#8f5a3a", note: "hot gusts off the shelf" },
    { name: "Mackerel Bay", short: "MAC", bearing: 159, cliff: 126, runway: 585, fee: 7, cross: 3, fuelPrice: 2.2, hut: "#3e7fa8", rock: "#65503f", note: "fish crates for ballast" },
    { name: "Widow's Perch", short: "WID", bearing: 182, cliff: 286, runway: 385, fee: 12, cross: 8, fuelPrice: 3.1, hut: "#5a4a72", rock: "#5d4638", note: "highest strip on the ring" },
    { name: "Juniper Table", short: "JUN", bearing: 204, cliff: 174, runway: 505, fee: 8, cross: 4, fuelPrice: 2.4, hut: "#4c7a4f", rock: "#70543e", note: "juniper smoke, straight in" },
    { name: "Saltmarsh Cut", short: "SAL", bearing: 227, cliff: 88, runway: 655, fee: 5, cross: 2, fuelPrice: 1.9, hut: "#d8cf9e", rock: "#77604a", note: "longest, softest landing" },
    { name: "Amber Stairs", short: "AMB", bearing: 249, cliff: 196, runway: 470, fee: 8, cross: 5, fuelPrice: 2.5, hut: "#dd8f2e", rock: "#855a3d", note: "terraces cut in amber rock" },
    { name: "Kestrel Notch", short: "KES", bearing: 272, cliff: 244, runway: 410, fee: 10, cross: 7, fuelPrice: 2.8, hut: "#8c4a5a", rock: "#66463a", note: "kestrels hover in the notch" },
    { name: "Brinewater", short: "BRI", bearing: 294, cliff: 109, runway: 595, fee: 6, cross: 3, fuelPrice: 2.1, hut: "#35707e", rock: "#6b5240", note: "brine pans glitter below" },
    { name: "Vesper Point", short: "VES", bearing: 317, cliff: 219, runway: 445, fee: 9, cross: 6, fuelPrice: 2.6, hut: "#7456a0", rock: "#71503c", note: "evening bell, tricky dusk" },
    { name: "Ochre Chimney", short: "OCH", bearing: 339, cliff: 258, runway: 398, fee: 11, cross: 8, fuelPrice: 3.0, hut: "#a85a2c", rock: "#7d5136", note: "a rock chimney vents warm air" },
    { name: "Homecoming Rock", short: "HOM", bearing: 2, cliff: 151, runway: 540, fee: 7, cross: 4, fuelPrice: 2.3, hut: "#c74b4b", rock: "#77563f", note: "last stop before Saffron" }
  ];

  TT.STRIP_COUNT = TT.STRIPS.length;

  /* Ring distance ahead, in strips, from a fractional ring position
     to a target strip. Always positive: the wind gives no reverse. */
  TT.distanceAhead = function (position, targetIndex) {
    var d = (targetIndex - position) % TT.STRIP_COUNT;
    if (d < 0) d += TT.STRIP_COUNT;
    return d;
  };

  /* Whole strips between two strip indices travelling with the wind. */
  TT.legsBetween = function (fromIndex, toIndex) {
    var d = (toIndex - fromIndex) % TT.STRIP_COUNT;
    if (d < 0) d += TT.STRIP_COUNT;
    return d === 0 ? TT.STRIP_COUNT : d;
  };

  /* Heading flown while crossing the leg that ends at a strip. The
     heading is not chosen; the ring chooses it for you. */
  TT.headingForLeg = function (targetIndex) {
    return TT.STRIPS[targetIndex].bearing;
  };

  /* Interpolated heading at a fractional ring position, so the
     compass tape sweeps smoothly as the ring curves under you. */
  TT.headingAt = function (position) {
    var base = Math.floor(position) % TT.STRIP_COUNT;
    var next = (base + 1) % TT.STRIP_COUNT;
    var frac = position - Math.floor(position);
    var a = TT.STRIPS[base].bearing;
    var b = TT.STRIPS[next].bearing;
    var delta = ((b - a + 540) % 360) - 180;
    return (a + delta * frac + 360) % 360;
  };

  /* Difficulty stars for a strip: short runway, high cliff and a
     wild crosswind each add their share. Shown on the chart so a
     pilot can price the landing before accepting the fare. */
  TT.stripDifficulty = function (strip) {
    var score = 0;
    if (strip.runway < 420) score += 2;
    else if (strip.runway < 500) score += 1;
    if (strip.cliff > 230) score += 2;
    else if (strip.cliff > 180) score += 1;
    if (strip.cross >= 7) score += 2;
    else if (strip.cross >= 5) score += 1;
    return Math.max(1, Math.min(5, score));
  };

  /* A short spoken-style brief for the approach, used on the fare
     board and again when the strip first fills the windscreen. */
  TT.approachBrief = function (strip) {
    var parts = [];
    parts.push(strip.runway + " m of cliff-top strip");
    parts.push(strip.cliff + " m above the sea");
    if (strip.cross >= 7) parts.push("crosswind snatches at the tail");
    else if (strip.cross >= 5) parts.push("a firm crosswind on final");
    else if (strip.cross >= 3) parts.push("a gentle crosswind");
    else parts.push("nearly calm air");
    return parts.join(", ") + ".";
  };

  /* Position of a strip on the ring chart, in unit circle terms.
     Port Saffron sits at the top and the ring runs clockwise, the
     same way the wind blows. */
  TT.chartPoint = function (index) {
    var angle = -Math.PI / 2 + (index / TT.STRIP_COUNT) * Math.PI * 2;
    return { x: Math.cos(angle), y: Math.sin(angle), angle: angle };
  };

  /* The strip nearest a fractional ring position, for naming the
     water you are currently over in the HUD. */
  TT.nearestStrip = function (position) {
    var idx = Math.round(position) % TT.STRIP_COUNT;
    if (idx < 0) idx += TT.STRIP_COUNT;
    return idx;
  };

  /* Nautical miles for a ring distance: one leg of the ring is a
     shade over nine miles of open water and cliff shadow. */
  TT.legsToMiles = function (legs) {
    return legs * 9.4;
  };

  /* Cheapest fuel on the ring, for the chart's little price flag. */
  TT.cheapestFuel = function () {
    var best = 0;
    for (var i = 1; i < TT.STRIPS.length; i++) {
      if (TT.STRIPS[i].fuelPrice < TT.STRIPS[best].fuelPrice) best = i;
    }
    return best;
  };

  /* Hardest landing on the ring, named on the title chart. */
  TT.hardestStrip = function () {
    var best = 0;
    for (var i = 1; i < TT.STRIPS.length; i++) {
      if (TT.stripDifficulty(TT.STRIPS[i]) > TT.stripDifficulty(TT.STRIPS[best])) best = i;
    }
    return best;
  };
})();
