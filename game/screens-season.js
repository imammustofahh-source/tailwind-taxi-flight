/* TAILWIND TAXI — landing verdict and payment, then the season-end
   route log and final ladder against the ten rivals. */
(function () {
  "use strict";
  var TT = (window.TT = window.TT || {});

  function backdrop(ctx, time) {
    TT.drawSky(ctx, time, 900);
    TT.drawSea(ctx, time, 600, time * 0.3);
  }

  /* ---- Landing verdict + payment breakdown ---- */
  TT.drawLandingScreen = function (ctx, state, time) {
    backdrop(ctx, time);
    TT.buttons = [];
    var result = state.lastResult;
    var fare = result.fare;
    var strip = TT.STRIPS[fare.to];
    var landing = result.landing;
    var settle = result.settlement;

    /* The island you just landed on, big and calm now. */
    TT.drawIsland(ctx, 330, 700, 1.05, strip, { time: time });
    TT.drawPlane(ctx, 330, 468, 0.72, TT.PLANES[state.planeIndex], 0, 0, time, fare.cargo);
    TT.text(ctx, strip.name, 330, 756, 30, "#0d3d47", "center");
    TT.text(ctx, strip.note, 330, 786, 17, "#17323c", "center");

    TT.panel(ctx, 620, 120, 604, 560);
    TT.text(ctx, landing.verdict, 922, 196, 52,
      landing.score >= 70 ? "#2e6e3e" : landing.score >= 52 ? "#b56a32" : "#c0392b", "center");
    TT.text(ctx, landing.note, 922, 232, 20, "#5a4632", "center");
    TT.text(ctx, "landing score " + landing.score + " / 100", 922, 272, 24, TT.COL.tealDark, "center");

    /* Judge's three measures, each with its bar. */
    var rows = [
      ["Approach speed", landing.approachSpeed + " kt", 1 - Math.max(0, landing.approachSpeed - 55) / 70],
      ["Strip room", landing.runway + " m strip · " + landing.stopNeeded + " m needed",
        Math.min(1, landing.runway / landing.stopNeeded)],
      ["Crosswind", landing.crosswind + " kt on final", 1 - landing.crosswind / 22],
      ["Sink rate", landing.sinkRate + " fpm", 1 - Math.max(0, landing.sinkRate - 200) / 700]
    ];
    rows.forEach(function (row, i) {
      var y = 312 + i * 52;
      TT.text(ctx, row[0], 664, y, 18, TT.COL.ink, "left");
      TT.text(ctx, row[1], 1180, y, 17, TT.COL.tealDark, "right");
      TT.roundRect(ctx, 664, y + 10, 516, 14, 7);
      ctx.fillStyle = "#e2d3ac";
      ctx.fill();
      var frac = Math.max(0.04, Math.min(1, row[2]));
      TT.roundRect(ctx, 664, y + 10, 516 * frac, 14, 7);
      ctx.fillStyle = frac > 0.66 ? "#4c9a5c" : frac > 0.4 ? "#e8a33d" : "#c94f38";
      ctx.fill();
    });

    /* The money, line by line: meter, multiplier, fee, refuel. */
    var moneyY = 540;
    ctx.save();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(664, moneyY - 26);
    ctx.lineTo(1180, moneyY - 26);
    ctx.stroke();
    ctx.restore();
    var lines = [
      ["Fare meter at touchdown", "$" + Math.round(result.flight.fareMeter)],
      ["Landing multiplier ×" + landing.multiplier.toFixed(2), "$" + settle.gross],
      ["Strip fee at " + strip.name, "−$" + settle.stripFee],
      ["Refuel " + settle.refuelLitres + " L", "−$" + settle.refuelCost],
      ["Loops of the island", String(settle.loops)],
      ["Flight time", settle.seconds + " s"]
    ];
    /* Two columns of three lines to keep the panel breathing. */
    lines.forEach(function (line, i) {
      var colX = i < 3 ? 664 : 940;
      var y = moneyY + 8 + (i % 3) * 34;
      TT.text(ctx, line[0], colX, y, 15, TT.COL.ink, "left");
      TT.mono(ctx, line[1], colX + 236, y, 16, TT.COL.tealDark, "right");
    });

    ctx.save();
    TT.roundRect(ctx, 620, 700, 604, 84, 16);
    ctx.fillStyle = settle.net >= 0 ? "#1d6f7a" : "#8c3a2a";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brassLight;
    ctx.lineWidth = 3;
    ctx.stroke();
    TT.text(ctx, (settle.net >= 0 ? "NET  +$" : "NET  −$") + Math.abs(settle.net) +
      "   ·   NEXT FARE  →", 922, 752, 30, "#ffffff", "center");
    ctx.restore();
    TT.addButton(620, 700, 604, 84, "after-landing");

    TT.text(ctx, fare.passenger + " is ashore. The wind, as ever, blows one way.",
      640, 842, 19, "#0d3d47", "center");
    TT.drawFooter(ctx, state);
  };

  /* ---- Season end: route log + final ladder ---- */
  TT.drawSeasonScreen = function (ctx, state, time) {
    backdrop(ctx, time);
    TT.buttons = [];

    TT.text(ctx, "SEASON'S END ON THE RING", 640, 72, 52, "#0d3d47", "center");
    TT.text(ctx, state.faresDone + " fares flown · $" + Math.round(state.money) +
      " taken · " + state.totalLoops + " island loops · best landing " +
      state.bestLanding + "/100", 640, 108, 21, "#17323c", "center");

    /* Route log table, left. */
    TT.panel(ctx, 48, 132, 700, 700);
    TT.text(ctx, "ROUTE LOG", 398, 174, 24, TT.COL.tealDark, "center");
    var headers = ["#", "PASSENGER", "ROUTE", "LANDING", "NET"];
    var colX = [76, 116, 348, 536, 716];
    headers.forEach(function (h, i) {
      TT.text(ctx, h, colX[i], 206, 14, "#8c4a1e", i === 4 ? "right" : "left");
    });
    ctx.save();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(72, 218);
    ctx.lineTo(724, 218);
    ctx.stroke();
    ctx.restore();

    var log = state.routeLog.slice(-12);
    log.forEach(function (entry, i) {
      var y = 252 + i * 42;
      if (i % 2 === 0) {
        ctx.fillStyle = "rgba(201,146,46,0.10)";
        ctx.fillRect(64, y - 24, 668, 38);
      }
      TT.text(ctx, String(entry.fareId), colX[0], y, 16, TT.COL.ink, "left");
      TT.text(ctx, entry.passenger, colX[1], y, 16, TT.COL.ink, "left");
      TT.text(ctx, TT.STRIPS[entry.from].short + " → " + TT.STRIPS[entry.to].short +
        (entry.loops ? "  (×" + entry.loops + " loop)" : ""), colX[2], y, 16, TT.COL.tealDark, "left");
      TT.text(ctx, entry.verdict, colX[3], y, 13,
        entry.score >= 70 ? "#2e6e3e" : "#b56a32", "left");
      TT.mono(ctx, (entry.net >= 0 ? "+$" : "−$") + Math.abs(entry.net), colX[4], y, 16,
        entry.net >= 0 ? "#2e6e3e" : "#c0392b", "right");
    });
    if (log.length === 0) {
      TT.text(ctx, "No fares flown yet this season.", 398, 300, 19, "#5a4632", "center");
    }
    TT.text(ctx, "Every route ran with the wind. There was never another way.",
      398, 792, 16, "#5a4632", "center");

    /* Final ladder, right: you against the ten rivals. */
    TT.panel(ctx, 780, 132, 452, 700);
    TT.text(ctx, "FINAL LADDER", 1006, 174, 24, TT.COL.tealDark, "center");
    TT.text(ctx, "10 rival pilots · one ring · no reverse", 1006, 200, 15, "#5a4632", "center");
    var ladder = TT.buildLadder("YOU", state.score, state.faresDone, state.seed);
    ladder.forEach(function (row, i) {
      var y = 244 + i * 47;
      if (row.you) {
        ctx.save();
        TT.roundRect(ctx, 800, y - 30, 412, 42, 10);
        ctx.fillStyle = "#ffe9b0";
        ctx.fill();
        ctx.strokeStyle = "#d95f43";
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }
      TT.text(ctx, row.place + ".", 824, y, 18, TT.COL.ink, "left");
      ctx.fillStyle = row.colour;
      ctx.beginPath();
      ctx.arc(866, y - 7, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#0d3d47";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      TT.text(ctx, row.name, 886, y, 17, row.you ? "#8c4a1e" : TT.COL.ink, "left");
      TT.mono(ctx, String(row.score), 1196, y, 17, TT.COL.tealDark, "right");
      if (!row.you) {
        TT.text(ctx, row.motto, 886, y + 18, 12, "#8a7a5a", "left");
      }
    });

    var yourPlace = ladder.filter(function (r) { return r.you; })[0].place;
    TT.text(ctx, "You finish " + ordinal(yourPlace) + " of " + ladder.length + ".",
      1006, 786, 20, "#8c4a1e", "center");

    ctx.save();
    TT.roundRect(ctx, 780, 842 - 42, 452, 0, 1);
    ctx.restore();

    TT.drawFooter(ctx, state);
  };

  function ordinal(n) {
    if (n === 1) return "1st";
    if (n === 2) return "2nd";
    if (n === 3) return "3rd";
    return n + "th";
  }
  TT.ordinal = ordinal;

  /* A compact ladder strip reused after each landing if the
     season still has fares to run. */
  TT.drawLadderStrip = function (ctx, state, x, y, w) {
    var ladder = TT.buildLadder("YOU", state.score, state.faresDone, state.seed);
    var you = ladder.filter(function (r) { return r.you; })[0];
    ctx.save();
    TT.roundRect(ctx, x, y, w, 46, 12);
    ctx.fillStyle = "rgba(10,46,58,0.9)";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    TT.text(ctx, "LADDER " + TT.ordinal(you.place) + " / " + ladder.length +
      "  ·  " + you.score + " pts  ·  leader " + ladder[0].name + " " + ladder[0].score,
      x + w / 2, y + 30, 17, "#fff3cf", "center");
    ctx.restore();
  };
})();
