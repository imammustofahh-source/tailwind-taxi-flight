/* TAILWIND TAXI — flight model: throttle, climb, the one-way ring,
   fare meter decay, fuel burn and the landing judge. */
(function () {
  "use strict";
  var TT = (window.TT = window.TT || {});

  /* One leg of the ring at 100 knots ground speed takes about
     34 seconds of game time: long enough to plan a descent,
     short enough that a loop hurts. */
  TT.LEG_SECONDS_AT_100KT = 34;

  TT.newFlight = function (planeIndex, fare, startStrip) {
    return {
      planeIndex: planeIndex,
      fare: fare,
      position: startStrip,
      altitude: 0,
      throttle: 0.62,
      airspeed: 0,
      verticalSpeed: 0,
      pitch: 0,
      bank: 0,
      fuel: TT.PLANES[planeIndex].tank,
      elapsed: 0,
      loops: 0,
      fareMeter: fare ? fare.pay : 0,
      patienceLeft: fare ? fare.patience : 0,
      gustKick: 0,
      message: "",
      messageTimer: 0,
      airborne: false,
      finished: false,
      landing: null
    };
  };

  /* Ground speed: throttle sets airspeed around the plane's cruise,
     the band tailwind adds on top. There is no headwind anywhere
     on the ring, which is exactly the trap. */
  TT.groundSpeed = function (flight) {
    var plane = TT.PLANES[flight.planeIndex];
    var air = plane.cruise * (0.45 + 0.75 * flight.throttle);
    return air + TT.tailwindAt(flight.altitude);
  };

  TT.airspeedOf = function (flight) {
    var plane = TT.PLANES[flight.planeIndex];
    return plane.cruise * (0.45 + 0.75 * flight.throttle);
  };

  /* Advance the flight by dt seconds. controls: climb -1..1
     (1 = climb), throttleDelta per second. Returns events that
     happened this step so the state layer can announce them. */
  TT.stepFlight = function (flight, controls, dt, timeSeconds) {
    var events = [];
    if (flight.finished) return events;
    var plane = TT.PLANES[flight.planeIndex];
    var target = flight.fare ? flight.fare.to : 0;
    var distBefore = TT.distanceAhead(flight.position, target);

    flight.throttle = clamp(flight.throttle + controls.throttleDelta * dt, 0.12, 1);
    flight.elapsed += dt;

    /* Vertical: climb input fights the descent penalty of leaving
       fast air, and gust cells shove the plane around. */
    var gust = TT.gustEffect(flight.position, flight.altitude);
    flight.gustKick = gust.kick;
    var wantedVs = controls.climb * plane.climb;
    if (controls.climb < 0) wantedVs -= TT.descentPenalty(flight.altitude) * 6;
    flight.verticalSpeed += (wantedVs - flight.verticalSpeed) * Math.min(1, dt * 2.4);
    /* Game time runs compressed, as the 34-second legs already do:
       altitude changes six times faster than the fpm needle alone
       would give, so a band change is a decision, not a wait. */
    flight.altitude += (flight.verticalSpeed / 10 + gust.shove * 0.35) * dt;
    if (flight.altitude > TT.CEILING) {
      flight.altitude = TT.CEILING;
      flight.verticalSpeed = Math.min(flight.verticalSpeed, 0);
    }
    flight.pitch += ((controls.climb * 0.32) - flight.pitch) * Math.min(1, dt * 3);
    flight.bank = Math.sin(timeSeconds * 0.9) * 0.03 + gust.kick * 0.008;

    if (!flight.airborne && flight.altitude > 60) {
      flight.airborne = true;
      events.push("airborne");
    }

    /* Forward motion along the ring. Position only ever increases:
       the wind, the heading and the whole archipelago insist. */
    var speed = TT.groundSpeed(flight);
    flight.airspeed = TT.airspeedOf(flight);
    var legsPerSecond = speed / 100 / TT.LEG_SECONDS_AT_100KT;
    flight.position = (flight.position + legsPerSecond * dt) % 16;

    /* Overshoot: the distance to the target was tiny and is now
       nearly a whole ring. The fare meter takes the loop penalty
       and the passenger's patience takes the rest. */
    var distAfter = TT.distanceAhead(flight.position, target);
    if (flight.airborne && distBefore < 0.35 && distAfter > 15.2) {
      flight.loops += 1;
      flight.fareMeter = Math.max(0, flight.fareMeter - Math.round(flight.fare.pay * 0.34));
      flight.patienceLeft = Math.max(0, flight.patienceLeft - 55);
      events.push("overshoot");
    }

    /* Fare meter: full pay while patience lasts, then a steady
       bleed. A loop already took its bite above. */
    if (flight.fare) {
      flight.patienceLeft = Math.max(0, flight.patienceLeft - dt);
      if (flight.patienceLeft <= 0) {
        flight.fareMeter = Math.max(0, flight.fareMeter - dt * 0.55);
      } else if (flight.elapsed > 20) {
        flight.fareMeter = Math.max(0, flight.fareMeter - dt * 0.08);
      }
    }

    /* Fuel: burn rises with band, throttle and cargo. Running dry
       does not end the season, it ends the argument: you glide
       down wherever you are and pay for the tow. */
    var burn = 0.34 * TT.burnFactorAt(flight.altitude) *
      (0.55 + flight.throttle) * TT.cargoFactor(flight.fare);
    flight.fuel = Math.max(0, flight.fuel - burn * dt);
    if (flight.fuel <= 0 && flight.airborne) {
      flight.altitude = Math.max(0, flight.altitude - 140 * dt);
      if (flight.altitude <= 0) events.push("fuel-empty");
    }

    /* Touching the sea away from a strip: a rough splash-and-go
       that costs fare and pride but keeps the season alive. */
    if (flight.airborne && flight.altitude <= 0) {
      var near = TT.distanceAhead(flight.position, target);
      var nearBehind = TT.distanceAhead(target, flight.position);
      if (Math.min(near, nearBehind) < 0.09) {
        events.push("touchdown");
      } else {
        flight.altitude = 420;
        flight.verticalSpeed = 260;
        flight.fareMeter = Math.max(0, flight.fareMeter - 14);
        events.push("splash");
      }
    }

    if (flight.messageTimer > 0) flight.messageTimer -= dt;
    return events;
  };

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }
  TT.clamp = clamp;

  /* Can the pilot call a landing right now? Needs the strip close
     ahead, altitude low, and some fuel or nerve left. */
  TT.landingWindow = function (flight) {
    var target = flight.fare ? flight.fare.to : 0;
    var ahead = TT.distanceAhead(flight.position, target);
    var behind = TT.distanceAhead(target, flight.position);
    var closest = Math.min(ahead, behind);
    return {
      ahead: ahead,
      behind: behind,
      closest: closest,
      inWindow: closest < 0.085 && flight.altitude < 900,
      tooHigh: closest < 0.085 && flight.altitude >= 900,
      tooFast: TT.airspeedOf(flight) > 96
    };
  };

  /* The landing judge: approach speed against the plane's stopping
     need, strip length, crosswind and descent rate. Returns a
     verdict word, a 0..100 score and the fare multiplier it earns. */
  TT.judgeLanding = function (flight, timeSeconds) {
    var plane = TT.PLANES[flight.planeIndex];
    var strip = TT.STRIPS[flight.fare.to];
    var approach = TT.airspeedOf(flight);
    var cross = TT.crosswindAt(flight.fare.to, timeSeconds) + flight.gustKick;
    var sink = Math.max(0, -flight.verticalSpeed);

    var speedScore = 100 - Math.max(0, approach - 62) * 1.9;
    var roomScore = 100 - Math.max(0, plane.stop - strip.runway) * 0.32;
    var crossScore = 100 - cross * 4.6;
    var sinkScore = 100 - Math.max(0, sink - 320) * 0.11;
    var score = Math.round(clamp(
      speedScore * 0.36 + roomScore * 0.22 + crossScore * 0.26 + sinkScore * 0.16,
      4, 100));

    var verdict, multiplier, note;
    if (score >= 86) {
      verdict = "GREASED IT"; multiplier = 1.18;
      note = "the passenger applauds, quietly, twice";
    } else if (score >= 70) {
      verdict = "CLEAN LANDING"; multiplier = 1.05;
      note = "firm, straight, no drama";
    } else if (score >= 52) {
      verdict = "ROUGH ARRIVAL"; multiplier = 0.88;
      note = "a bounce, a swerve, a held breath";
    } else if (score >= 34) {
      verdict = "CLIFF-EDGE SCARE"; multiplier = 0.7;
      note = "stopped with the nose over the drop";
    } else {
      verdict = "WHEELS IN THE BRINE"; multiplier = 0.45;
      note = "the tow boat is already coming";
    }

    return {
      verdict: verdict,
      score: score,
      multiplier: multiplier,
      note: note,
      approachSpeed: Math.round(approach),
      crosswind: Math.round(cross),
      runway: strip.runway,
      stopNeeded: plane.stop,
      sinkRate: Math.round(sink)
    };
  };

  /* Money for a finished fare: meter times landing multiplier,
     minus the strip fee and the refuel bill to fill the tank. */
  TT.settleFare = function (flight, landing) {
    var strip = TT.STRIPS[flight.fare.to];
    var plane = TT.PLANES[flight.planeIndex];
    var gross = Math.round(flight.fareMeter * landing.multiplier);
    var refuelLitres = Math.max(0, plane.tank - flight.fuel);
    var refuelCost = Math.round(refuelLitres * strip.fuelPrice * 0.42);
    var net = gross - strip.fee - refuelCost;
    return {
      gross: gross,
      stripFee: strip.fee,
      refuelLitres: Math.round(refuelLitres),
      refuelCost: refuelCost,
      net: net,
      loops: flight.loops,
      seconds: Math.round(flight.elapsed)
    };
  };

  /* Season score points for one fare: money earned, landing craft,
     and a bonus for never looping the island. */
  TT.farePoints = function (settlement, landing) {
    var points = Math.max(0, settlement.net) + landing.score * 2;
    if (settlement.loops === 0) points += 120;
    else points -= settlement.loops * 90;
    return Math.round(points);
  };

  /* Estimated minutes for a fare at a chosen band, for the board's
     honest little timetable column. */
  TT.estimateMinutes = function (fare, planeIndex, bandIndex) {
    var plane = TT.PLANES[planeIndex];
    var speed = plane.cruise * 0.95 + TT.WIND_BANDS[bandIndex].tail;
    var seconds = fare.legs * TT.LEG_SECONDS_AT_100KT * 100 / speed;
    return Math.max(1, Math.round(seconds / 60));
  };
})();
