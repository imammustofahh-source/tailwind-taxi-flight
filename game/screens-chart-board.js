/* TAILWIND TAXI — title ring chart, fare board with plane picker,
   and the chase-view flight scene itself. */
(function () {
  "use strict";
  var TT = (window.TT = window.TT || {});

  /* Buttons are registered while drawing; the input layer hit-tests
     the same list, so what you see is exactly what you can click. */
  TT.buttons = [];
  TT.addButton = function (x, y, w, h, action, data) {
    TT.buttons.push({ x: x, y: y, w: w, h: h, action: action, data: data });
  };

  function backdrop(ctx, time) {
    TT.drawSky(ctx, time, 1500);
    TT.drawSea(ctx, time, 560, time * 0.4);
  }

  /* ---- Screen 1: title + ring chart + ladder preview ---- */
  TT.drawTitleScreen = function (ctx, state, time) {
    backdrop(ctx, time);
    TT.buttons = [];

    TT.text(ctx, "TAILWIND TAXI", 640, 92, 76, "#0d3d47", "center");
    TT.text(ctx, "the island wind only blows one way", 640, 132, 30, "#8c4a1e", "center");
    TT.wrapText(ctx,
      "Overshoot your passenger's strip and you loop the whole island while the fare runs backwards.",
      640, 166, 900, 26, 20, "#17323c", "center");

    /* Ring chart panel, left of centre. */
    TT.panel(ctx, 56, 196, 700, 640);
    TT.text(ctx, "THE ONE-WAY RING · 16 CLIFF STRIPS", 406, 234, 22, TT.COL.tealDark, "center");
    TT.text(ctx, "hardest landing: " + TT.STRIPS[TT.hardestStrip()].name +
      " · cheapest fuel: " + TT.STRIPS[TT.cheapestFuel()].name,
      406, 260, 15, "#5a4632", "center");
    var cx = 406, cy = 562, r = 214;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 34, 0, Math.PI * 2);
    ctx.fillStyle = "#bfe0e2";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#1d6f7a";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
    /* Wind arrows marching clockwise around the ring. */
    TT.chartArrows().forEach(function (arrow, i) {
      var ax = cx + arrow.x * (r - 34);
      var ay = cy + arrow.y * (r - 34);
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(arrow.angle);
      ctx.fillStyle = i % 2 ? "#c9922e" : "#d95f43";
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(-8, -7);
      ctx.lineTo(-3, 0);
      ctx.lineTo(-8, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
    /* Centre island with the season's promise. */
    TT.drawIsland(ctx, cx, cy + 66, 0.42, TT.STRIPS[0], { time: time });
    TT.text(ctx, "NO WAY BACK", cx, cy + 112, 17, "#8c4a1e", "center");
    /* Strip dots and names. */
    TT.STRIPS.forEach(function (strip, i) {
      var p = TT.chartPoint(i);
      var x = cx + p.x * r;
      var y = cy + p.y * r;
      var here = state.currentStrip === i;
      ctx.beginPath();
      ctx.arc(x, y, here ? 15 : 11, 0, Math.PI * 2);
      ctx.fillStyle = here ? "#d95f43" : strip.hut;
      ctx.fill();
      ctx.strokeStyle = "#0d3d47";
      ctx.lineWidth = 2;
      ctx.stroke();
      TT.text(ctx, String(i + 1), x, y + 5, 13, "#ffffff", "center");
      var lx = cx + p.x * (r + 40);
      var ly = cy + p.y * (r + 40);
      var align = p.x > 0.35 ? "left" : p.x < -0.35 ? "right" : "center";
      TT.text(ctx, strip.name, lx, ly + 4, 14, TT.COL.ink, align);
    });
    ctx.restore();

    /* Right column: how it plays, ladder preview, start button. */
    TT.panel(ctx, 792, 196, 432, 300);
    TT.text(ctx, "HOW A FARE WORKS", 1008, 234, 21, TT.COL.tealDark, "center");
    var rules = [
      "1. Pick a passenger on the fare board.",
      "2. Climb: high wind is fast but thirsty",
      "    and hard to descend from.",
      "3. Land slow, low and straight — the",
      "    strip ends at a cliff edge.",
      "4. Overshoot and the ring makes you",
      "    loop all 16 strips, fare bleeding."
    ];
    rules.forEach(function (line, i) {
      TT.text(ctx, line, 824, 270 + i * 27, 18, TT.COL.ink, "left");
    });
    TT.text(ctx, "W/S climb · A/D throttle · SPACE land", 1008, 472, 16, "#8c4a1e", "center");

    TT.panel(ctx, 792, 512, 432, 220);
    TT.text(ctx, "SEASON LADDER · 10 RIVALS", 1008, 548, 20, TT.COL.tealDark, "center");
    var ladder = TT.buildLadder("YOU", state.score, state.faresDone, state.seed);
    ladder.slice(0, 5).forEach(function (row, i) {
      var y = 584 + i * 30;
      TT.text(ctx, row.place + ".", 830, y, 17, TT.COL.ink, "left");
      ctx.fillStyle = row.colour;
      ctx.beginPath();
      ctx.arc(872, y - 6, 8, 0, Math.PI * 2);
      ctx.fill();
      TT.text(ctx, row.name, 890, y, 17, row.you ? "#8c4a1e" : TT.COL.ink, "left");
      TT.mono(ctx, String(row.score), 1196, y, 16, TT.COL.tealDark, "right");
    });

    ctx.save();
    TT.roundRect(ctx, 792, 748, 432, 88, 16);
    ctx.fillStyle = "#1d6f7a";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brassLight;
    ctx.lineWidth = 3;
    ctx.stroke();
    TT.text(ctx, "OPEN THE FARE BOARD  →", 1008, 792, 27, "#ffffff", "center");
    TT.text(ctx, "season of " + TT.SEASON_FARES + " fares · " + TT.FARE_COUNT + " on the board",
      1008, 820, 15, "#cfe8e2", "center");
    ctx.restore();
    TT.addButton(792, 748, 432, 88, "to-fares");

    TT.drawFooter(ctx, state);
  };

  /* ---- Screen 2 (board): fares + plane picker ---- */
  TT.drawFareBoard = function (ctx, state, time) {
    backdrop(ctx, time);
    TT.buttons = [];
    var strip = TT.STRIPS[state.currentStrip];

    TT.text(ctx, "FARE BOARD — " + strip.name.toUpperCase(), 640, 66, 44, "#0d3d47", "center");
    TT.text(ctx, strip.note + " · fuel $" + strip.fuelPrice.toFixed(2) +
      "/L · landing fee $" + strip.fee + " · " + TT.FARE_COUNT + " fares this season, " +
      state.faresDone + " flown", 640, 98, 19, "#17323c", "center");

    /* Fare cards: six waiting passengers, click to board. */
    var offers = TT.faresFrom(state.currentStrip, state.doneFareIds);
    state.offers = offers;
    offers.forEach(function (fare, i) {
      var col = i % 3;
      var row = Math.floor(i / 3);
      var x = 48 + col * 404;
      var y = 122 + row * 218;
      var dest = TT.STRIPS[fare.to];
      var pickupHere = fare.from === state.currentStrip;
      TT.panel(ctx, x, y, 388, 202, pickupHere ? "#f6ecd4" : "#eee2c4");
      TT.text(ctx, "#" + fare.id + "  " + fare.passenger, x + 22, y + 38, 21, TT.COL.ink, "left");
      TT.text(ctx, fare.reason, x + 22, y + 64, 16, "#5a4632", "left");
      TT.text(ctx, TT.STRIPS[fare.from].name + "  →  " + dest.name, x + 22, y + 96, 19, TT.COL.tealDark, "left");
      TT.text(ctx, fare.legs + " legs with the wind · " + TT.legsToMiles(fare.legs).toFixed(0) +
        " mi · " + fare.cargo, x + 22, y + 122, 15, TT.COL.ink, "left");
      TT.text(ctx, "patience " + Math.round(fare.patience / 60 * 10) / 10 +
        " min · strip " + dest.runway + " m · " + "★".repeat(TT.stripDifficulty(dest)),
        x + 22, y + 146, 15, TT.COL.ink, "left");
      TT.text(ctx, "$" + fare.pay, x + 366, y + 42, 34, "#8c4a1e", "right");
      ctx.save();
      TT.roundRect(ctx, x + 22, y + 158, 344, 32, 9);
      ctx.fillStyle = pickupHere ? "#d95f43" : "#8a7a5a";
      ctx.fill();
      TT.text(ctx, pickupHere ? "BOARD — SPACE OR CLICK" : "REPOSITION TO " + TT.STRIPS[fare.from].name.toUpperCase(),
        x + 194, y + 180, 16, "#ffffff", "center");
      ctx.restore();
      TT.addButton(x, y, 388, 202, "pick-fare", fare.id);
    });

    /* Plane picker strip along the bottom: six planes, locked
       ones showing the earnings that unlock them. */
    TT.panel(ctx, 48, 574, 1184, 262);
    TT.text(ctx, "YOUR TAXI PLANES · lifetime $" + Math.round(state.lifetime) +
      " · click an unlocked plane to fly it", 640, 612, 20, TT.COL.tealDark, "center");
    var unlocked = TT.unlockedPlanes(state.lifetime);
    TT.PLANES.forEach(function (plane, i) {
      var x = 68 + i * 196;
      var y = 628;
      var selected = state.planeIndex === i;
      ctx.save();
      TT.roundRect(ctx, x, y, 182, 186, 12);
      ctx.fillStyle = selected ? "#ffe9b0" : unlocked[i] ? "#fdf6e0" : "#d8cdb2";
      ctx.fill();
      ctx.strokeStyle = selected ? "#d95f43" : TT.COL.brass;
      ctx.lineWidth = selected ? 4 : 2;
      ctx.stroke();
      ctx.restore();
      /* Little side-profile plane glyph. */
      ctx.save();
      ctx.translate(x + 91, y + 52);
      ctx.globalAlpha = unlocked[i] ? 1 : 0.45;
      ctx.fillStyle = plane.body;
      ctx.beginPath();
      ctx.ellipse(0, 0, 52, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.lineTo(16, -30);
      ctx.lineTo(30, -28);
      ctx.lineTo(16, -2);
      ctx.closePath();
      ctx.fillStyle = plane.trim;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-46, -2);
      ctx.lineTo(-62, -24);
      ctx.lineTo(-50, -26);
      ctx.lineTo(-36, -4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffe9a8";
      for (var wnd = 0; wnd < 3; wnd++) {
        ctx.beginPath();
        ctx.arc(6 + wnd * 15, -4, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      TT.text(ctx, plane.name, x + 91, y + 96, 19, TT.COL.ink, "center");
      TT.text(ctx, plane.kind, x + 91, y + 118, 13, "#5a4632", "center");
      if (unlocked[i]) {
        TT.text(ctx, plane.cruise + " kt · " + plane.seats + " seat" + (plane.seats > 1 ? "s" : "") +
          " · " + plane.tank + " L", x + 91, y + 142, 14, TT.COL.tealDark, "center");
        TT.text(ctx, selected ? "● FLYING THIS ONE" : "needs " + plane.stop + " m to stop",
          x + 91, y + 166, 14, selected ? "#c0392b" : TT.COL.ink, "center");
        TT.addButton(x, y, 182, 186, "pick-plane", i);
      } else {
        TT.text(ctx, "🔒 unlocks at $" + plane.unlock, x + 91, y + 144, 15, "#8c4a1e", "center");
        TT.text(ctx, plane.blurb, x + 91, y + 166, 12, "#5a4632", "center");
      }
    });

    TT.drawFooter(ctx, state);
  };

  /* ---- The chase-view flight scene ---- */
  TT.drawFlightScene = function (ctx, state, time) {
    var flight = state.flight;
    var fare = flight.fare;
    var strip = TT.STRIPS[fare.to];
    var dist = TT.distanceAhead(flight.position, fare.to);
    var horizonY = 520 - Math.min(150, flight.altitude * 0.028);

    TT.drawSky(ctx, time, flight.altitude);
    TT.drawSea(ctx, time, horizonY, flight.elapsed * (0.6 + TT.groundSpeed(flight) / 90));
    TT.drawNeighbourIslands(ctx, horizonY, flight.position, time);

    /* Destination island grows as the legs shrink: a speck at two
       legs out, a cliff filling the screen on final. */
    var closeness = Math.max(0, Math.min(1, 1 - dist / 2.4));
    var scale = 0.14 + closeness * closeness * 0.92;
    var islandX = 760 - closeness * 60;
    var islandBase = horizonY + 96 + closeness * 168;
    if (dist < 2.6) {
      TT.drawTargetRing(ctx, islandX, islandBase - 230 * scale, 330 * scale, time,
        strip.name.toUpperCase() + " · " + dist.toFixed(2) + " LEGS");
      TT.drawIsland(ctx, islandX, islandBase, scale, strip, { time: time });
    } else {
      TT.text(ctx, "→ " + strip.name + " " + dist.toFixed(1) + " legs ahead, with the wind",
        760, horizonY - 60, 22, "#0d3d47", "center");
    }

    /* Gust cell markers in the air ahead, coloured by band. */
    var gust = TT.nextGust(flight.position);
    if (gust.distance < 0.55) {
      var gx = 300 + (0.55 - gust.distance) * 900;
      var gy = 300 - gust.cell.band * 70 + Math.sin(time * 4) * 8;
      ctx.save();
      ctx.strokeStyle = TT.WIND_BANDS[gust.cell.band].colour;
      ctx.lineWidth = 4;
      for (var swirl = 0; swirl < 3; swirl++) {
        ctx.beginPath();
        ctx.arc(gx, gy, 16 + swirl * 13, time * 3 + swirl, time * 3 + swirl + 4.2);
        ctx.stroke();
      }
      TT.text(ctx, "GUST " + gust.cell.strength + "/9", gx, gy - 58, 16, "#0d3d47", "center");
      ctx.restore();
    }

    /* Plane shadow on the sea, shrinking with altitude. */
    var planeX = 462;
    var planeY = 560 - Math.min(120, flight.altitude * 0.02) + Math.sin(time * 2.1) * 5;
    ctx.save();
    ctx.fillStyle = "rgba(6,40,54,0.35)";
    ctx.beginPath();
    ctx.ellipse(planeX + 60, horizonY + 250, 150 - Math.min(70, flight.altitude * 0.014),
      20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* Speed streaks when the tailwind is doing real work. */
    var tail = TT.tailwindAt(flight.altitude);
    if (tail > 14) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,252,244,0.55)";
      ctx.lineWidth = 3;
      for (var streak = 0; streak < 9; streak++) {
        var sx = ((TT.seeded(streak * 13) * 1400 - time * (260 + tail * 9)) % 1400 + 1400) % 1400 - 60;
        var sy = 180 + TT.seeded(streak * 7) * 420;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 54 + tail * 1.6, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    TT.drawPlane(ctx, planeX, planeY, 1.06, TT.PLANES[flight.planeIndex],
      flight.pitch, flight.bank, time, fare.cargo);

    TT.drawFlightHud(ctx, state, time);
    TT.drawFooter(ctx, state);
  };
})();
