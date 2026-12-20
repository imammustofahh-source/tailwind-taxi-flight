/* TAILWIND TAXI — shared drawing helpers plus the sky, sea and
   cliff-island terrain the chase camera flies over. */
(function () {
  "use strict";
  var TT = (window.TT = window.TT || {});

  TT.W = 1280;
  TT.H = 960;
  TT.FOOTER_H = 64;

  TT.COL = {
    ink: "#17323c",
    paper: "#f6ecd4",
    paperDim: "#e2d3ac",
    brass: "#c9922e",
    brassLight: "#ffd98a",
    teal: "#1d6f7a",
    tealDark: "#0d3d47",
    coral: "#d95f43",
    sea: "#1b7f96",
    seaDeep: "#0f5a73",
    cliff: "#8a5a44",
    cliffDark: "#5d3d2c",
    grass: "#6fa85c",
    grassDark: "#4c7a44"
  };

  TT.roundRect = function (ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  };

  /* A paper-and-brass panel: the game's one UI material, used for
     boards, cards and instrument bezels alike. */
  TT.panel = function (ctx, x, y, w, h, fill) {
    ctx.save();
    ctx.shadowColor = "rgba(6,30,40,0.35)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    TT.roundRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = fill || TT.COL.paper;
    ctx.fill();
    ctx.restore();
    TT.roundRect(ctx, x, y, w, h, 14);
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    TT.roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 10);
    ctx.strokeStyle = "rgba(201,146,46,0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();
  };

  TT.text = function (ctx, str, x, y, size, colour, align, weight) {
    ctx.save();
    ctx.font = (weight || "bold") + " " + size + "px Georgia, serif";
    ctx.fillStyle = colour || TT.COL.ink;
    ctx.textAlign = align || "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  TT.mono = function (ctx, str, x, y, size, colour, align) {
    ctx.save();
    ctx.font = "bold " + size + "px 'Courier New', monospace";
    ctx.fillStyle = colour || TT.COL.ink;
    ctx.textAlign = align || "left";
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  TT.wrapText = function (ctx, str, x, y, maxWidth, lineHeight, size, colour, align) {
    var words = str.split(" ");
    var line = "";
    var lines = [];
    ctx.save();
    ctx.font = "bold " + size + "px Georgia, serif";
    words.forEach(function (word) {
      var test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    ctx.restore();
    lines.forEach(function (l, i) {
      TT.text(ctx, l, x, y + i * lineHeight, size, colour, align);
    });
    return lines.length;
  };

  /* The spec footer on every screen: big live counts, always true,
     always the same strip so the eye learns where to check. */
  TT.drawFooter = function (ctx, state) {
    var y = TT.H - TT.FOOTER_H;
    ctx.save();
    ctx.fillStyle = "#0a2e3a";
    ctx.fillRect(0, y, TT.W, TT.FOOTER_H);
    ctx.fillStyle = TT.COL.brass;
    ctx.fillRect(0, y, TT.W, 3);
    var items = [
      [String(TT.STRIP_COUNT), "CLIFF STRIPS"],
      [String(TT.PLANE_COUNT), "TAXI PLANES"],
      [String(TT.FARE_COUNT), "PASSENGER FARES"],
      [String(TT.RIVAL_COUNT), "RIVAL PILOTS"],
      [String(TT.BAND_COUNT) + "+" + TT.GUST_COUNT, "WIND BANDS + GUSTS"],
      ["$" + Math.max(0, Math.round(state ? state.money : 0)), "SEASON TAKINGS"]
    ];
    var slot = TT.W / items.length;
    items.forEach(function (item, i) {
      var cx = slot * i + slot / 2;
      TT.text(ctx, item[0], cx, y + 36, 30, TT.COL.brassLight, "center");
      TT.text(ctx, item[1], cx, y + 55, 11, "#b9d4ce", "center");
      if (i > 0) {
        ctx.fillStyle = "rgba(255,217,138,0.25)";
        ctx.fillRect(slot * i, y + 12, 1.5, TT.FOOTER_H - 24);
      }
    });
    ctx.restore();
  };

  /* Deterministic pseudo-random from a seed, so terrain and clouds
     are identical in every screenshot and every replay. */
  TT.seeded = function (seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  TT.drawSky = function (ctx, time, altitude) {
    var grad = ctx.createLinearGradient(0, 0, 0, 640);
    var high = Math.min(1, altitude / 4200);
    grad.addColorStop(0, high > 0.5 ? "#3d7fa8" : "#5fa8c4");
    grad.addColorStop(0.55, "#8fc9d4");
    grad.addColorStop(1, "#f2d9a0");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, TT.W, TT.H - TT.FOOTER_H);

    /* Sun with a brass halo, upper right, out of the HUD's way. */
    var sunX = 1090, sunY = 128;
    var halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
    halo.addColorStop(0, "rgba(255,236,180,0.95)");
    halo.addColorStop(0.35, "rgba(255,205,110,0.45)");
    halo.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
    ctx.beginPath();
    ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe9b0";
    ctx.fill();
    ctx.strokeStyle = TT.COL.brass;
    ctx.lineWidth = 3;
    ctx.stroke();

    TT.drawClouds(ctx, time, altitude);
  };

  TT.drawClouds = function (ctx, time, altitude) {
    ctx.save();
    for (var i = 0; i < 14; i++) {
      var speed = 6 + TT.seeded(i * 3 + 1) * 10;
      var x = ((TT.seeded(i * 7 + 2) * 1500 - time * speed) % 1500 + 1500) % 1500 - 110;
      var y = 60 + TT.seeded(i * 5 + 3) * 330 - altitude * 0.012;
      var s = 0.6 + TT.seeded(i * 11 + 4) * 1.1;
      ctx.fillStyle = "rgba(255,252,244," + (0.55 + TT.seeded(i) * 0.35) + ")";
      [[0, 0, 46], [42, 8, 34], [-44, 10, 32], [14, -16, 30]].forEach(function (puff) {
        ctx.beginPath();
        ctx.ellipse(x + puff[0] * s, y + puff[1] * s, puff[2] * s, puff[2] * 0.52 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  };

  /* The sea: layered wave strokes scrolling with ground speed, so
     altitude and pace read at a glance. */
  TT.drawSea = function (ctx, time, horizonY, scroll) {
    var grad = ctx.createLinearGradient(0, horizonY, 0, TT.H - TT.FOOTER_H);
    grad.addColorStop(0, "#3d9db4");
    grad.addColorStop(0.4, TT.COL.sea);
    grad.addColorStop(1, TT.COL.seaDeep);
    ctx.fillStyle = grad;
    ctx.fillRect(0, horizonY, TT.W, TT.H - TT.FOOTER_H - horizonY);

    ctx.save();
    ctx.strokeStyle = "rgba(230,250,248,0.5)";
    for (var row = 0; row < 9; row++) {
      var y = horizonY + 16 + row * row * 3.1 + row * 12;
      if (y > TT.H - TT.FOOTER_H - 6) break;
      ctx.lineWidth = 1 + row * 0.35;
      ctx.beginPath();
      for (var x = -40; x < TT.W + 40; x += 46) {
        var wob = Math.sin((x + scroll * (30 + row * 22)) * 0.02 + row * 1.7) * (2 + row);
        ctx.moveTo(x, y + wob);
        ctx.quadraticCurveTo(x + 14, y + wob - 4 - row, x + 30, y + wob);
      }
      ctx.stroke();
    }
    /* Sun glitter path on the water. */
    ctx.fillStyle = "rgba(255,230,160,0.35)";
    for (var g = 0; g < 26; g++) {
      var gy = horizonY + 12 + g * 11;
      var gw = 26 + TT.seeded(g * 3) * 90 + g * 3;
      var gx = 1090 - gw / 2 + Math.sin(time * 1.4 + g) * 16;
      ctx.fillRect(gx, gy, gw, 2.5);
    }
    ctx.restore();
  };

  /* One cliff island with its strip on top, drawn in perspective
     from scale 0 (far speck) to 1 (filling the windscreen). The
     runway, threshold bars, hut and windsock all ride the scale. */
  TT.drawIsland = function (ctx, cx, baseY, scale, strip, opts) {
    opts = opts || {};
    var w = 620 * scale;
    var cliffH = 230 * scale;
    var topY = baseY - cliffH;
    ctx.save();

    /* Sea foam collar. */
    ctx.fillStyle = "rgba(240,252,250,0.75)";
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 6 * scale, w * 0.62, 20 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    /* Cliff body with strata bands. */
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.52, baseY);
    ctx.lineTo(cx - w * 0.34, topY + cliffH * 0.18);
    ctx.lineTo(cx - w * 0.30, topY);
    ctx.lineTo(cx + w * 0.30, topY);
    ctx.lineTo(cx + w * 0.36, topY + cliffH * 0.22);
    ctx.lineTo(cx + w * 0.54, baseY);
    ctx.closePath();
    ctx.fillStyle = strip.rock;
    ctx.fill();
    ctx.clip();
    for (var band = 0; band < 6; band++) {
      ctx.fillStyle = band % 2 ? "rgba(0,0,0,0.13)" : "rgba(255,235,200,0.10)";
      var by = topY + (cliffH / 6) * band;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.6, by + Math.sin(band * 2.1) * 8 * scale);
      ctx.lineTo(cx + w * 0.6, by + Math.cos(band * 1.7) * 8 * scale);
      ctx.lineTo(cx + w * 0.6, by + cliffH / 6);
      ctx.lineTo(cx - w * 0.6, by + cliffH / 6);
      ctx.closePath();
      ctx.fill();
    }
    /* Vertical crack lines. */
    ctx.strokeStyle = "rgba(40,22,14,0.35)";
    ctx.lineWidth = Math.max(1, 2.4 * scale);
    for (var crack = 0; crack < 7; crack++) {
      var cxp = cx - w * 0.34 + crack * w * 0.11 + TT.seeded(crack + strip.cliff) * 18 * scale;
      ctx.beginPath();
      ctx.moveTo(cxp, topY + 8 * scale);
      ctx.lineTo(cxp + (TT.seeded(crack * 3) - 0.5) * 30 * scale, baseY - 6 * scale);
      ctx.stroke();
    }
    ctx.restore();

    /* Grass cap. */
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, topY, w * 0.335, 30 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = TT.COL.grass;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - w * 0.08, topY - 4 * scale, w * 0.2, 18 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = TT.COL.grassDark;
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.restore();

    /* Runway strip angled toward the viewer, threshold bars and
       centreline dashes shrinking with distance. */
    ctx.save();
    var rw = 150 * scale;
    var rh = 62 * scale;
    ctx.beginPath();
    ctx.moveTo(cx - rw * 0.32, topY - rh * 0.42);
    ctx.lineTo(cx + rw * 0.32, topY - rh * 0.42);
    ctx.lineTo(cx + rw * 0.58, topY + rh * 0.62);
    ctx.lineTo(cx - rw * 0.58, topY + rh * 0.62);
    ctx.closePath();
    ctx.fillStyle = "#4a4238";
    ctx.fill();
    ctx.strokeStyle = "#f6ecd4";
    ctx.lineWidth = Math.max(1, 2.5 * scale);
    ctx.stroke();
    ctx.fillStyle = "#f6ecd4";
    for (var bar = -2; bar <= 2; bar++) {
      ctx.fillRect(cx + bar * rw * 0.19 - rw * 0.045, topY + rh * 0.34, rw * 0.09, rh * 0.2);
    }
    for (var dash = 0; dash < 4; dash++) {
      var dy = topY - rh * 0.3 + dash * rh * 0.17;
      ctx.fillRect(cx - rw * 0.02, dy, rw * 0.04, rh * 0.09);
    }
    ctx.restore();

    /* Terminal hut with a striped roof and a lit window. */
    ctx.save();
    var hx = cx + w * 0.22;
    var hy = topY - 6 * scale;
    var hw = 64 * scale;
    var hh = 42 * scale;
    ctx.fillStyle = strip.hut;
    ctx.fillRect(hx, hy - hh, hw, hh);
    ctx.beginPath();
    ctx.moveTo(hx - hw * 0.14, hy - hh);
    ctx.lineTo(hx + hw * 0.5, hy - hh - 24 * scale);
    ctx.lineTo(hx + hw * 1.14, hy - hh);
    ctx.closePath();
    ctx.fillStyle = "#6e3b2a";
    ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    ctx.fillRect(hx + hw * 0.14, hy - hh * 0.72, hw * 0.26, hh * 0.34);
    ctx.fillStyle = "#3a2a20";
    ctx.fillRect(hx + hw * 0.58, hy - hh * 0.62, hw * 0.24, hh * 0.62);
    ctx.restore();

    /* Windsock streaming with the one-way wind, always pointing
       the way you must travel: there is no other direction. */
    ctx.save();
    var px = cx - w * 0.24;
    var py = topY - 4 * scale;
    ctx.strokeStyle = "#3a2a20";
    ctx.lineWidth = Math.max(1.2, 3.4 * scale);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py - 66 * scale);
    ctx.stroke();
    var flap = Math.sin((opts.time || 0) * 6 + strip.cliff) * 6 * scale;
    ctx.beginPath();
    ctx.moveTo(px, py - 66 * scale);
    ctx.lineTo(px + 58 * scale, py - 58 * scale + flap);
    ctx.lineTo(px + 58 * scale, py - 46 * scale + flap);
    ctx.lineTo(px, py - 50 * scale);
    ctx.closePath();
    ctx.fillStyle = TT.COL.coral;
    ctx.fill();
    ctx.fillStyle = "#f6ecd4";
    ctx.fillRect(px + 20 * scale, py - 63 * scale + flap * 0.5, 12 * scale, 15 * scale);
    ctx.restore();

    /* A few pines for scale. */
    ctx.save();
    for (var pine = 0; pine < 5; pine++) {
      var tx = cx - w * 0.28 + pine * w * 0.055 + TT.seeded(pine * 7 + strip.runway) * 14 * scale;
      if (pine === 2) tx = cx + w * 0.13;
      var ty = topY - 2 * scale;
      var th = (34 + TT.seeded(pine * 3) * 22) * scale;
      ctx.fillStyle = "#4c3a28";
      ctx.fillRect(tx - 2 * scale, ty - th * 0.3, 4 * scale, th * 0.3);
      ctx.fillStyle = "#2f5d3a";
      ctx.beginPath();
      ctx.moveTo(tx, ty - th);
      ctx.lineTo(tx - th * 0.34, ty - th * 0.25);
      ctx.lineTo(tx + th * 0.34, ty - th * 0.25);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };

  /* The pulsing target ring around the destination strip: the
     thing every fare is really about. */
  TT.drawTargetRing = function (ctx, cx, cy, radius, time, label) {
    ctx.save();
    var pulse = 1 + Math.sin(time * 3.2) * 0.05;
    ctx.strokeStyle = "rgba(255,190,70,0.9)";
    ctx.lineWidth = 5;
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -time * 40;
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * pulse, radius * 0.42 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(255,240,200,0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * 0.82 * pulse, radius * 0.34 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (label) {
      ctx.font = "bold 21px Georgia, serif";
      var labelW = ctx.measureText(label).width + 36;
      TT.roundRect(ctx, cx - labelW / 2, cy - radius * 0.52 - 40, labelW, 34, 10);
      ctx.fillStyle = "rgba(10,46,58,0.9)";
      ctx.fill();
      ctx.strokeStyle = TT.COL.brass;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      TT.text(ctx, label, cx, cy - radius * 0.52 - 16, 21, "#fff3cf", "center");
    }
    ctx.restore();
  };

  /* Distant neighbour islands so the ring feels populated. */
  TT.drawNeighbourIslands = function (ctx, horizonY, position, time) {
    var spots = [
      { dx: -470, s: 0.34, idx: 3 },
      { dx: 500, s: 0.28, idx: 9 },
      { dx: -250, s: 0.18, idx: 12 },
      { dx: 300, s: 0.15, idx: 6 }
    ];
    spots.forEach(function (spot) {
      var drift = ((position * 37) % 60) - 30;
      TT.drawIsland(ctx, 640 + spot.dx + drift, horizonY + 66, spot.s,
        TT.STRIPS[(spot.idx + Math.floor(position)) % 16], { time: time });
    });
  };
})();
