/* TAILWIND TAXI — the one-way island wind: three altitude bands,
   gust cells on every leg, and the crosswind that waits at strips. */
(function () {
  "use strict";
  var TT = (window.TT = window.TT || {});

  /* The ring wind strengthens with altitude. Low air is sheltered
     by the cliffs and slow; the middle band is the working taxi
     lane; the gale band is fast, thirsty and hard to descend from
     without arriving at the strip far too hot. */
  TT.WIND_BANDS = [
    { name: "SHELTERED", min: 0, max: 1200, tail: 5, burn: 0.82, colour: "#7fc8a9", note: "cliff shadow, gentle air" },
    { name: "TAXI LANE", min: 1200, max: 2600, tail: 19, burn: 1.0, colour: "#ffd98a", note: "the working wind" },
    { name: "GALE BAND", min: 2600, max: 5200, tail: 36, burn: 1.34, colour: "#ff9d6b", note: "fast, thirsty, hard to leave" }
  ];

  TT.BAND_COUNT = TT.WIND_BANDS.length;
  TT.CEILING = 5200;

  TT.bandForAltitude = function (altitude) {
    for (var i = TT.WIND_BANDS.length - 1; i >= 0; i--) {
      if (altitude >= TT.WIND_BANDS[i].min) return i;
    }
    return 0;
  };

  TT.bandName = function (altitude) {
    return TT.WIND_BANDS[TT.bandForAltitude(altitude)].name;
  };

  /* Tailwind knots at an altitude, easing across band edges so the
     speed needle sweeps instead of jumping. */
  TT.tailwindAt = function (altitude) {
    var bands = TT.WIND_BANDS;
    if (altitude <= bands[0].max) {
      var t0 = Math.max(0, altitude / bands[0].max);
      return bands[0].tail * (0.55 + 0.45 * t0);
    }
    if (altitude <= bands[1].max) {
      var t1 = (altitude - bands[1].min) / (bands[1].max - bands[1].min);
      return bands[0].tail + (bands[1].tail - bands[0].tail) * (0.35 + 0.65 * t1);
    }
    var t2 = Math.min(1, (altitude - bands[2].min) / 1400);
    return bands[1].tail + (bands[2].tail - bands[1].tail) * (0.4 + 0.6 * t2);
  };

  TT.burnFactorAt = function (altitude) {
    return TT.WIND_BANDS[TT.bandForAltitude(altitude)].burn;
  };

  /* Gust cells: every leg of the ring holds three cells at fixed
     fractional positions. A cell shoves the plane up or down and
     adds a crosswind kick; the HUD flags the next cell ahead so a
     careful pilot can change altitude to dodge the worst of it. */
  TT.gustCellsForLeg = function (legIndex) {
    var cells = [];
    for (var i = 0; i < 3; i++) {
      var seed = legIndex * 17.31 + i * 7.77;
      var at = 0.22 + i * 0.27 + 0.05 * Math.sin(seed);
      var strength = Math.min(9, 3 + Math.round(3 + 3 * Math.sin(seed * 1.7)));
      var lift = Math.sin(seed * 2.3) > 0 ? 1 : -1;
      var band = Math.abs(Math.round(Math.sin(seed * 0.9) * 2)) % 3;
      cells.push({ leg: legIndex, at: at, strength: strength, lift: lift, band: band });
    }
    return cells;
  };

  TT.ALL_GUSTS = [];
  for (var leg = 0; leg < 16; leg++) {
    TT.ALL_GUSTS = TT.ALL_GUSTS.concat(TT.gustCellsForLeg(leg));
  }
  TT.GUST_COUNT = TT.ALL_GUSTS.length;

  /* The next gust cell ahead of a ring position, and how far. */
  TT.nextGust = function (position) {
    var best = null;
    var bestDist = Infinity;
    TT.ALL_GUSTS.forEach(function (cell) {
      var cellPos = cell.leg + cell.at;
      var d = TT.distanceAhead(position, cellPos % 16);
      if (d < bestDist) {
        bestDist = d;
        best = cell;
      }
    });
    return { cell: best, distance: bestDist };
  };

  /* Gust effect at the plane right now: vertical shove in feet per
     second and a crosswind kick in knots. Only bites when the plane
     is in the cell's altitude band and close to its position. */
  TT.gustEffect = function (position, altitude) {
    var band = TT.bandForAltitude(altitude);
    var shove = 0;
    var kick = 0;
    TT.ALL_GUSTS.forEach(function (cell) {
      if (cell.band !== band) return;
      var cellPos = (cell.leg + cell.at) % 16;
      var d = Math.abs(((position - cellPos + 24) % 16) - 8);
      var closeness = Math.max(0, 1 - d / 0.09);
      if (closeness > 0) {
        shove += cell.lift * cell.strength * 9 * closeness;
        kick += cell.strength * closeness;
      }
    });
    return { shove: shove, kick: kick };
  };

  /* Crosswind waiting at a strip right now: the strip's temper
     breathing slowly with time, so two visits never match. */
  TT.crosswindAt = function (stripIndex, timeSeconds) {
    var strip = TT.STRIPS[stripIndex];
    var breathe = 0.72 + 0.28 * Math.sin(timeSeconds * 0.23 + stripIndex * 1.9);
    return Math.round(strip.cross * 1.6 * breathe);
  };

  /* A plain-words forecast for a leg, shown before takeoff. */
  TT.legForecast = function (legIndex) {
    var cells = TT.gustCellsForLeg(legIndex);
    var worst = cells.reduce(function (a, c) { return c.strength > a.strength ? c : a; }, cells[0]);
    var bandWord = ["low", "mid-altitude", "high"][worst.band];
    var liftWord = worst.lift > 0 ? "rising" : "sinking";
    return "gust cell " + worst.strength + "/9, " + bandWord + " air, " + liftWord;
  };

  /* Descent difficulty from a band: leaving the gale band means
     trading height for speed whether you want it or not. */
  TT.descentPenalty = function (altitude) {
    var band = TT.bandForAltitude(altitude);
    return [0, 6, 15][band];
  };

  /* Wind arrows for the chart: one per leg, pointing with the ring. */
  TT.chartArrows = function () {
    var arrows = [];
    for (var i = 0; i < 16; i++) {
      var mid = TT.chartPoint(i + 0.5);
      arrows.push({ x: mid.x, y: mid.y, angle: mid.angle + Math.PI / 2 });
    }
    return arrows;
  };
})();
