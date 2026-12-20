/* TAILWIND TAXI — the taxi plane in chase view and the lit
   instruments: altimeter, airspeed, compass tape, fuel, fare meter
   and the wind-band ladder. */
(function () {
  "use strict";
  var TT = (window.TT = window.TT || {});

  /* The plane from behind and slightly above: broad wing, twin
     tail fins, spinning prop blur at the nose, passenger windows
     lit, and the fare's cargo strapped under the belly. */
  TT.drawPlane = function (ctx, cx, cy, scale, plane, pitch, bank, time, cargo) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(bank || 0);
    ctx.scale(scale, scale * (1 - Math.abs(pitch || 0) * 0.35));

    /* Soft shadow ellipse far below is drawn by the caller; here
       the airframe itself, back to front. */

    /* Main wing, gently dihedral, with brass tips. */
    ctx.beginPath();
    ctx.moveTo(-215, 6);
    ctx.quadraticCurveTo(-110, -16, 0, -12);
    ctx.quadraticCurveTo(110, -16, 215, 6);
    ctx.lineTo(205, 26);
    ctx.quadraticCurveTo(100, 8, 0, 10);
    ctx.quadraticCurveTo(-100, 8, -205, 26);
    ctx.closePath();
    ctx.fillStyle = plane.body;
    ctx.fill();
    ctx.strokeStyle = plane.trim;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = TT.COL.brassLight;
    ctx.fillRect(-215, 2, 26, 18);
    ctx.fillRect(189, 2, 26, 18);
    /* Wing ribs. */
    ctx.strokeStyle = "rgba(0,0,0,0.16)";
    ctx.lineWidth = 2;
    for (var rib = -4; rib <= 4; rib++) {
      if (rib === 0) continue;
      ctx.beginPath();
      ctx.moveTo(rib * 42, -8 + Math.abs(rib) * 2);
      ctx.lineTo(rib * 42, 12 + Math.abs(rib) * 2);
      ctx.stroke();
    }
    /* Registration letters on the wing. */
    TT.text(ctx, "TAXI", -128, 14, 21, "rgba(255,246,220,0.92)", "center");
    TT.text(ctx, "RING", 128, 14, 21, "rgba(255,246,220,0.92)", "center");

    /* Fuselage: a rounded teardrop tapering to the tail cone. */
    var bodyGrad = ctx.createLinearGradient(0, -58, 0, 66);
    bodyGrad.addColorStop(0, plane.body);
    bodyGrad.addColorStop(0.55, shade(plane.body, 18));
    bodyGrad.addColorStop(1, plane.trim);
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.bezierCurveTo(44, -58, 52, -6, 40, 34);
    ctx.bezierCurveTo(30, 62, 14, 76, 0, 78);
    ctx.bezierCurveTo(-14, 76, -30, 62, -40, 34);
    ctx.bezierCurveTo(-52, -6, -44, -58, 0, -64);
    ctx.closePath();
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = plane.trim;
    ctx.lineWidth = 3;
    ctx.stroke();

    /* Cabin roof and lit passenger windows. */
    ctx.beginPath();
    ctx.ellipse(0, -34, 30, 24, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = shade(plane.body, 30);
    ctx.fill();
    for (var win = -2; win <= 2; win++) {
      ctx.beginPath();
      ctx.ellipse(win * 17, -26 + Math.abs(win) * 3, 6.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#ffe9a8";
      ctx.fill();
      ctx.strokeStyle = plane.trim;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    /* A passenger silhouette in the middle window. */
    ctx.beginPath();
    ctx.arc(0, -27, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = "#5a3a28";
    ctx.fill();

    /* Cheatline stripe. */
    ctx.fillStyle = TT.COL.paper;
    ctx.fillRect(-41, 6, 82, 7);
    ctx.fillStyle = plane.trim;
    ctx.fillRect(-41, 15, 82, 3.5);

    /* Tail: twin fins and a broad tailplane, striped. */
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.moveTo(side * 16, 52);
      ctx.lineTo(side * 30, 6);
      ctx.lineTo(side * 44, 10);
      ctx.lineTo(side * 34, 58);
      ctx.closePath();
      ctx.fillStyle = plane.trim;
      ctx.fill();
      ctx.fillStyle = TT.COL.brassLight;
      ctx.fillRect(side > 0 ? 27 : -40, 22, 13, 6);
    });
    ctx.beginPath();
    ctx.moveTo(-86, 66);
    ctx.quadraticCurveTo(0, 52, 86, 66);
    ctx.lineTo(80, 80);
    ctx.quadraticCurveTo(0, 68, -80, 80);
    ctx.closePath();
    ctx.fillStyle = plane.body;
    ctx.fill();
    ctx.strokeStyle = plane.trim;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    /* Propeller blur disc at the nose, above the fuselage line. */
    ctx.save();
    ctx.translate(0, -66);
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 13, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(240,248,250,0.30)";
    ctx.fill();
    ctx.strokeStyle = "rgba(90,70,50,0.55)";
    ctx.lineWidth = 3;
    var blade = time * 34;
    for (var b = 0; b < 2; b++) {
      var ang = blade + b * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * -54, Math.sin(ang) * -11);
      ctx.lineTo(Math.cos(ang) * 54, Math.sin(ang) * 11);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fillStyle = TT.COL.brass;
    ctx.fill();
    ctx.restore();

    /* Fixed gear with spats, and cargo slung below when heavy. */
    [-1, 1].forEach(function (side) {
      ctx.strokeStyle = "#3a2a20";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(side * 24, 44);
      ctx.lineTo(side * 40, 82);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(side * 42, 90, 17, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = plane.trim;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(side * 42, 94, 7, 0, Math.PI * 2);
      ctx.fillStyle = "#22201e";
      ctx.fill();
    });
    if (cargo === "heavy crates") {
      ctx.fillStyle = "#9a6b3d";
      ctx.fillRect(-24, 52, 48, 26);
      ctx.strokeStyle = "#5d3d2c";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-24, 52, 48, 26);
      ctx.beginPath();
      ctx.moveTo(-24, 52); ctx.lineTo(24, 78);
      ctx.moveTo(24, 52); ctx.lineTo(-24, 78);
      ctx.stroke();
    }

    /* Navigation lights: red left, green right, white tail. */
    var blink = (Math.sin(time * 5.2) > 0.25) ? 1 : 0.35;
    ctx.globalAlpha = blink;
    ctx.beginPath(); ctx.arc(-212, 14, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#ff5040"; ctx.fill();
    ctx.beginPath(); ctx.arc(212, 14, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#3fe07a"; ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(0, 78, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff"; ctx.fill();

    ctx.restore();
  };

  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return "rgb(" + r + "," + g + "," + b + ")";
  }
  TT.shade = shade;

  /* A round brass instrument dial with ticks and a needle. */
  TT.dial = function (ctx, cx, cy, r, fraction, label, valueText, dangerFrom) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
    ctx.fillStyle = "#0d3d47";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "#fdf6e0";
    ctx.fill();

    var start = Math.PI * 0.78;
    var sweep = Math.PI * 1.44;
    for (var tick = 0; tick <= 10; tick++) {
      var a = start + sweep * tick / 10;
      var inner = tick % 5 === 0 ? r - 15 : r - 9;
      ctx.strokeStyle = (dangerFrom !== undefined && tick / 10 >= dangerFrom) ? "#c94f38" : TT.COL.ink;
      ctx.lineWidth = tick % 5 === 0 ? 3 : 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * (r - 3), cy + Math.sin(a) * (r - 3));
      ctx.stroke();
    }
    var needleA = start + sweep * Math.max(0, Math.min(1, fraction));
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(needleA) * r * 0.18, cy - Math.sin(needleA) * r * 0.18);
    ctx.lineTo(cx + Math.cos(needleA) * (r - 12), cy + Math.sin(needleA) * (r - 12));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fillStyle = TT.COL.brass;
    ctx.fill();
    TT.text(ctx, label, cx, cy + r * 0.44, 12, TT.COL.ink, "center");
    TT.mono(ctx, valueText, cx, cy + r * 0.44 + 20, 15, TT.COL.tealDark, "center");
    ctx.restore();
  };

  /* Compass tape across the top: heading is chosen by the ring,
     and the tape proves it is always curving the same way. */
  TT.drawCompassTape = function (ctx, cx, y, w, heading) {
    ctx.save();
    TT.roundRect(ctx, cx - w / 2, y, w, 44, 10);
    ctx.fillStyle = "rgba(10,46,58,0.88)";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    var points = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    ctx.save();
    TT.roundRect(ctx, cx - w / 2 + 4, y + 3, w - 8, 38, 8);
    ctx.clip();
    for (var deg = -75; deg <= 75; deg += 15) {
      var h = ((heading + deg) % 360 + 360) % 360;
      var x = cx + deg * (w / 150);
      var nearestPoint = Math.round(h / 45) * 45;
      if (Math.abs(((h - nearestPoint + 540) % 360) - 180) < 8) {
        TT.text(ctx, points[Math.round(h / 45) % 8], x, y + 30, 19, TT.COL.brassLight, "center");
      } else {
        ctx.fillStyle = "rgba(246,236,212,0.7)";
        ctx.fillRect(x - 1, y + 12, 2, 12);
      }
    }
    ctx.restore();
    ctx.fillStyle = "#ff5040";
    ctx.beginPath();
    ctx.moveTo(cx - 8, y + 2);
    ctx.lineTo(cx + 8, y + 2);
    ctx.lineTo(cx, y + 14);
    ctx.closePath();
    ctx.fill();
    TT.roundRect(ctx, cx - 44, y + 48, 88, 26, 9);
    ctx.fillStyle = "rgba(10,46,58,0.9)";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    TT.mono(ctx, "HDG " + String(Math.round(heading)).padStart(3, "0") + "°", cx, y + 67, 15, "#fff3cf", "center");
    ctx.restore();
  };

  /* Wind-band ladder on the left edge: three stacked bands with
     the plane's altitude marker riding inside the current one. */
  TT.drawBandLadder = function (ctx, x, y, h, altitude) {
    ctx.save();
    TT.roundRect(ctx, x, y, 118, h, 12);
    ctx.fillStyle = "rgba(10,46,58,0.88)";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    TT.text(ctx, "WIND BANDS", x + 59, y + 24, 13, TT.COL.brassLight, "center");
    var top = y + 36;
    var innerH = h - 48;
    var current = TT.bandForAltitude(altitude);
    for (var i = 2; i >= 0; i--) {
      var band = TT.WIND_BANDS[i];
      var yTop = top + innerH * (2 - i) / 3;
      var yBot = top + innerH * (3 - i) / 3;
      ctx.fillStyle = band.colour;
      ctx.globalAlpha = i === current ? 0.95 : 0.38;
      ctx.fillRect(x + 10, yTop, 98, Math.max(4, yBot - yTop - 2));
      ctx.globalAlpha = 1;
      TT.text(ctx, band.name, x + 59, (yTop + yBot) / 2 - 12, 13, "#17323c", "center");
      TT.text(ctx, "+" + band.tail + " kt tailwind", x + 59, (yTop + yBot) / 2 + 6, 12, "#17323c", "center");
      TT.text(ctx, band.min + "–" + band.max + " ft", x + 59, (yTop + yBot) / 2 + 24, 11, "#17323c", "center");
    }
    var bandIdx = TT.bandForAltitude(altitude);
    var bandFrac = (altitude - TT.WIND_BANDS[bandIdx].min) /
      (TT.WIND_BANDS[bandIdx].max - TT.WIND_BANDS[bandIdx].min);
    var markerY = top + innerH * (2 - bandIdx + (1 - Math.min(1, bandFrac))) / 3;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(x + 4, markerY);
    ctx.lineTo(x + 18, markerY - 7);
    ctx.lineTo(x + 18, markerY + 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#c0392b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 10, markerY);
    ctx.lineTo(x + 26, markerY);
    ctx.stroke();
    ctx.restore();
  };

  /* Mini ring chart for the HUD corner: where you are, where the
     fare ends, and the long way round if you overshoot. */
  TT.drawMiniRing = function (ctx, cx, cy, r, position, targetIndex) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 16, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,46,58,0.88)";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,217,138,0.55)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    /* Remaining route arc, drawn the long way if needed. */
    var fromA = -Math.PI / 2 + (position / 16) * Math.PI * 2;
    var toA = -Math.PI / 2 + (targetIndex / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, fromA, toA, false);
    ctx.strokeStyle = "#ffd98a";
    ctx.lineWidth = 5;
    ctx.stroke();
    for (var i = 0; i < 16; i++) {
      var p = TT.chartPoint(i);
      ctx.beginPath();
      ctx.arc(cx + p.x * r, cy + p.y * r, i === targetIndex ? 6 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = i === targetIndex ? "#ff9d6b" : "#b9d4ce";
      ctx.fill();
    }
    var planeP = { x: Math.cos(fromA), y: Math.sin(fromA) };
    ctx.save();
    ctx.translate(cx + planeP.x * r, cy + planeP.y * r);
    ctx.rotate(fromA + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(8, 8);
    ctx.lineTo(0, 3);
    ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = TT.COL.coral;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    TT.text(ctx, "ONE-WAY", cx, cy - 4, 12, TT.COL.brassLight, "center");
    TT.text(ctx, "RING", cx, cy + 12, 12, TT.COL.brassLight, "center");
    ctx.restore();
  };

  /* A labelled horizontal meter with a coloured fill. */
  TT.meter = function (ctx, x, y, w, fraction, colour, label, valueText) {
    ctx.save();
    TT.text(ctx, label, x, y - 6, 13, "#fff3cf", "left");
    TT.mono(ctx, valueText, x + w, y - 6, 15, "#fff3cf", "right");
    TT.roundRect(ctx, x, y, w, 16, 8);
    ctx.fillStyle = "rgba(10,46,58,0.85)";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    var fillW = Math.max(0, Math.min(1, fraction)) * (w - 4);
    if (fillW > 4) {
      TT.roundRect(ctx, x + 2, y + 2, fillW, 12, 6);
      ctx.fillStyle = colour;
      ctx.fill();
    }
    ctx.restore();
  };

  /* Full flight HUD: top strip with fare and destination, dials
     along the bottom, band ladder left, mini ring right. */
  TT.drawFlightHud = function (ctx, state, time) {
    var flight = state.flight;
    var fare = flight.fare;
    var strip = TT.STRIPS[fare.to];
    var heading = TT.headingAt(flight.position);
    var dist = TT.distanceAhead(flight.position, fare.to);
    var band = TT.WIND_BANDS[TT.bandForAltitude(flight.altitude)];

    /* Top fare banner. */
    ctx.save();
    TT.roundRect(ctx, 150, 14, 980, 74, 14);
    ctx.fillStyle = "rgba(10,46,58,0.9)";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    TT.text(ctx, fare.passenger + "  →  " + strip.name, 176, 48, 27, "#fff3cf", "left");
    TT.text(ctx, "strip " + strip.runway + " m · crosswind " +
      TT.crosswindAt(fare.to, time) + " kt · " + band.name + " +" +
      Math.round(TT.tailwindAt(flight.altitude)) + " kt tailwind",
      176, 76, 16, "#b9d4ce", "left");
    TT.text(ctx, "$" + Math.round(flight.fareMeter), 1104, 52, 36,
      flight.patienceLeft > 0 ? TT.COL.brassLight : "#ff9d6b", "right");
    TT.text(ctx, flight.patienceLeft > 0 ? "FARE METER" : "PATIENCE GONE — METER BLEEDING",
      1104, 76, 12, "#b9d4ce", "right");
    ctx.restore();

    TT.drawCompassTape(ctx, 640, 100, 430, heading);
    TT.drawBandLadder(ctx, 22, 150, 430, flight.altitude);
    TT.drawMiniRing(ctx, 1152, 238, 74, flight.position, fare.to);

    /* Distance and loop warning under the mini ring. */
    ctx.save();
    TT.roundRect(ctx, 1046, 356, 212, 92, 12);
    ctx.fillStyle = "rgba(10,46,58,0.88)";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 2;
    ctx.stroke();
    TT.text(ctx, dist.toFixed(2) + " legs ahead", 1152, 390, 20, "#fff3cf", "center");
    TT.text(ctx, TT.legsToMiles(dist).toFixed(1) + " miles · loops " + flight.loops,
      1152, 414, 14, "#b9d4ce", "center");
    var gust = TT.nextGust(flight.position);
    TT.text(ctx, "next gust " + gust.cell.strength + "/9 in " + gust.distance.toFixed(1),
      1152, 436, 13, "#ffd98a", "center");
    ctx.restore();

    /* Bottom instrument row. */
    var baseY = TT.H - TT.FOOTER_H;
    ctx.save();
    ctx.fillStyle = "rgba(8,38,50,0.92)";
    ctx.fillRect(0, baseY - 148, TT.W, 148);
    ctx.fillStyle = TT.COL.brass;
    ctx.fillRect(0, baseY - 148, TT.W, 3);
    ctx.restore();

    TT.dial(ctx, 120, baseY - 74, 56, flight.altitude / TT.CEILING, "ALTITUDE",
      Math.round(flight.altitude) + " ft");
    TT.dial(ctx, 300, baseY - 74, 56, TT.airspeedOf(flight) / 170, "AIRSPEED",
      Math.round(TT.airspeedOf(flight)) + " kt", 0.62);
    TT.dial(ctx, 480, baseY - 74, 56, (flight.verticalSpeed + 1000) / 2000, "CLIMB",
      Math.round(flight.verticalSpeed) + " fpm");

    var plane = TT.PLANES[flight.planeIndex];
    TT.meter(ctx, 590, baseY - 118, 300, flight.fuel / plane.tank,
      flight.fuel / plane.tank < 0.25 ? "#ff6b4a" : "#7fc8a9",
      "FUEL · " + plane.name, Math.round(flight.fuel) + " / " + plane.tank + " L");
    TT.meter(ctx, 590, baseY - 76, 300, flight.fareMeter / Math.max(1, fare.pay),
      flight.patienceLeft > 0 ? TT.COL.brassLight : "#ff9d6b",
      "FARE METER", "$" + Math.round(flight.fareMeter) + " of $" + fare.pay);
    TT.meter(ctx, 590, baseY - 34, 300, flight.throttle, "#8fc9d4",
      "THROTTLE  A/D", Math.round(flight.throttle * 100) + "%");

    /* Landing window callout, bottom right. */
    var win = TT.landingWindow(flight);
    ctx.save();
    TT.roundRect(ctx, 930, baseY - 132, 322, 116, 12);
    ctx.fillStyle = win.inWindow ? "rgba(46,110,62,0.95)" : "rgba(10,46,58,0.9)";
    ctx.fill();
    ctx.strokeStyle = win.inWindow ? "#9fe8a8" : TT.COL.brass;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    var headline = win.inWindow ? "SPACE — LAND NOW" :
      win.tooHigh ? "OVER THE STRIP — TOO HIGH" :
      dist < 1.2 ? "STRIP AHEAD — DESCEND" : "FLY THE RING · NO WAY BACK";
    TT.text(ctx, headline, 1091, baseY - 92, 20, "#ffffff", "center");
    TT.text(ctx, "approach " + Math.round(TT.airspeedOf(flight)) + " kt · needs " +
      plane.stop + " m · strip " + strip.runway + " m",
      1091, baseY - 62, 14, "#e8f2ec", "center");
    TT.text(ctx, "W/S climb & dive · overshoot = full loop",
      1091, baseY - 36, 13, "#b9d4ce", "center");
    ctx.restore();

    /* Centre message flash (overshoot, splash, airborne). */
    if (flight.message && flight.messageTimer > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, flight.messageTimer);
      TT.roundRect(ctx, 340, 196, 600, 62, 14);
      ctx.fillStyle = "rgba(120,34,20,0.92)";
      ctx.fill();
      ctx.strokeStyle = "#ffb08a";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      TT.text(ctx, flight.message, 640, 237, 27, "#ffffff", "center");
      ctx.restore();
    }
  };
})();
