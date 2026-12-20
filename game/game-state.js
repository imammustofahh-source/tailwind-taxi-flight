/* TAILWIND TAXI — season state and the rules that move it between
   title, fare board, flight, landing and season end. */
(function () {
  "use strict";
  var TT = (window.TT = window.TT || {});

  TT.newSeason = function (seed) {
    return {
      screen: "title",
      seed: seed || 20261220,
      currentStrip: 0,
      planeIndex: 0,
      money: 140,
      lifetime: 0,
      score: 0,
      faresDone: 0,
      doneFareIds: [],
      routeLog: [],
      totalLoops: 0,
      bestLanding: 0,
      flight: null,
      offers: [],
      lastResult: null,
      notice: ""
    };
  };

  /* Board a fare: if its pickup is elsewhere, the empty reposition
     leg is flown as part of the same flight with the meter held,
     because the ring allows no shortcut to the passenger either. */
  TT.boardFare = function (state, fareId) {
    var fare = TT.FARES.filter(function (f) { return f.id === fareId; })[0];
    if (!fare) return false;
    if (state.doneFareIds.indexOf(fare.id) >= 0) return false;
    state.flight = TT.newFlight(state.planeIndex, fare, state.currentStrip);
    state.flight.fuel = TT.PLANES[state.planeIndex].tank;
    state.screen = "flight";
    state.notice = fare.passenger + " aboard for " + TT.STRIPS[fare.to].name + ".";
    return true;
  };

  TT.pickPlane = function (state, planeIndex) {
    var unlocked = TT.unlockedPlanes(state.lifetime);
    if (!unlocked[planeIndex]) return false;
    state.planeIndex = planeIndex;
    state.notice = "Now flying the " + TT.PLANES[planeIndex].name + ".";
    return true;
  };

  /* Try to land. Outside the window the attempt is refused with a
     reason the HUD can show; inside it, the judge decides. */
  TT.attemptLanding = function (state, timeSeconds) {
    var flight = state.flight;
    if (!flight || flight.finished) return "none";
    var win = TT.landingWindow(flight);
    if (!flight.airborne) {
      flight.message = "CLIMB FIRST — W TO LIFT OFF";
      flight.messageTimer = 2.2;
      return "grounded";
    }
    if (win.tooHigh) {
      flight.message = "TOO HIGH OVER " + TT.STRIPS[flight.fare.to].name.toUpperCase() +
        " — DIVE OR LOOP THE ISLAND";
      flight.messageTimer = 2.6;
      return "too-high";
    }
    if (!win.inWindow) {
      var dist = TT.distanceAhead(flight.position, flight.fare.to);
      flight.message = TT.STRIPS[flight.fare.to].name.toUpperCase() + " IS " +
        dist.toFixed(2) + " LEGS AHEAD — NO WAY BACK";
      flight.messageTimer = 2.6;
      return "too-far";
    }
    TT.finishFlight(state, timeSeconds);
    return "landed";
  };

  /* Settle a landed flight into money, score, log and unlocks. */
  TT.finishFlight = function (state, timeSeconds) {
    var flight = state.flight;
    var landing = TT.judgeLanding(flight, timeSeconds);
    var settlement = TT.settleFare(flight, landing);
    var points = TT.farePoints(settlement, landing);

    flight.finished = true;
    flight.landing = landing;
    state.money += settlement.net;
    if (settlement.net > 0) state.lifetime += settlement.net;
    state.score += points;
    state.faresDone += 1;
    state.doneFareIds.push(flight.fare.id);
    state.totalLoops += flight.loops;
    state.bestLanding = Math.max(state.bestLanding, landing.score);
    state.currentStrip = flight.fare.to;
    state.routeLog.push({
      fareId: flight.fare.id,
      passenger: flight.fare.passenger,
      from: flight.fare.from,
      to: flight.fare.to,
      verdict: landing.verdict,
      score: landing.score,
      net: settlement.net,
      loops: flight.loops
    });
    state.lastResult = {
      fare: flight.fare,
      flight: flight,
      landing: landing,
      settlement: settlement,
      points: points
    };
    state.screen = "landing";
    return state.lastResult;
  };

  /* After the payment screen: next fare, or season end. */
  TT.afterLanding = function (state) {
    if (state.faresDone >= TT.SEASON_FARES) {
      state.screen = "season";
    } else {
      state.screen = "fares";
    }
    state.flight = null;
    return state.screen;
  };

  /* Flight events become messages and, for touchdown, a landing. */
  TT.handleFlightEvents = function (state, events, timeSeconds) {
    var flight = state.flight;
    if (!flight) return;
    events.forEach(function (event) {
      if (event === "airborne") {
        flight.message = "AIRBORNE — THE WIND HAS YOU NOW";
        flight.messageTimer = 2.0;
      } else if (event === "overshoot") {
        flight.message = "OVERSHOT " + TT.STRIPS[flight.fare.to].name.toUpperCase() +
          "! LOOP THE WHOLE ISLAND";
        flight.messageTimer = 3.4;
      } else if (event === "splash") {
        flight.message = "SPLASHED DOWN — FARE DOCKED, CLIMB AWAY";
        flight.messageTimer = 2.8;
      } else if (event === "fuel-empty") {
        flight.message = "TANK DRY — GLIDING DOWN";
        flight.messageTimer = 3.0;
        TT.finishFlight(state, timeSeconds);
      } else if (event === "touchdown") {
        TT.finishFlight(state, timeSeconds);
      }
    });
  };

  /* Deterministic screenshot scenes. Each builds a real state
     through the same rules a player uses, then freezes time so
     the render is identical on every capture. */
  TT.shotState = function (shot) {
    var state = TT.newSeason(20261220);
    if (shot === 1) {
      state.screen = "title";
      state.money = 486;
      state.lifetime = 640;
      state.score = 2760;
      state.faresDone = 3;
      state.currentStrip = 0;
      return state;
    }
    if (shot === 2) {
      state.money = 612;
      state.lifetime = 905;
      state.score = 1980;
      state.faresDone = 4;
      state.planeIndex = 2;
      state.currentStrip = 3;
      var fare = TT.FARES.filter(function (f) { return f.to === 7; })[0] || TT.FARES[10];
      TT.boardFare(state, fare.id);
      var flight = state.flight;
      flight.position = (fare.to - 0.62 + 16) % 16;
      flight.altitude = 1850;
      flight.throttle = 0.58;
      flight.verticalSpeed = -240;
      flight.pitch = -0.12;
      flight.fuel = 96;
      flight.elapsed = 74;
      flight.airborne = true;
      flight.fareMeter = Math.round(fare.pay * 0.86);
      flight.patienceLeft = 64;
      flight.loops = 0;
      return state;
    }
    if (shot === 3) {
      state.screen = "fares";
      state.money = 738;
      state.lifetime = 1120;
      state.score = 3220;
      state.faresDone = 5;
      state.planeIndex = 2;
      state.currentStrip = 0;
      state.doneFareIds = [3, 9, 14, 21, 30];
      return state;
    }
    /* Shot 4: a full season in the log, built by settling twelve
       real fares through the landing judge at varied quality. */
    state.money = 140;
    state.lifetime = 0;
    var picks = [1, 6, 11, 16, 21, 26, 31, 36, 41, 4, 19, 33];
    picks.forEach(function (fareId, i) {
      state.planeIndex = i < 4 ? 1 : i < 8 ? 2 : 3;
      state.lifetime = Math.max(state.lifetime, TT.PLANES[state.planeIndex].unlock);
      TT.boardFare(state, fareId);
      var flight = state.flight;
      flight.position = flight.fare.to;
      flight.altitude = 120;
      flight.throttle = 0.34 + (i % 4) * 0.07;
      flight.verticalSpeed = -180 - (i % 3) * 140;
      flight.fuel = TT.PLANES[state.planeIndex].tank * (0.35 + (i % 5) * 0.11);
      flight.elapsed = 96 + i * 17;
      flight.airborne = true;
      flight.loops = i === 5 ? 1 : 0;
      flight.fareMeter = Math.round(flight.fare.pay * (i === 5 ? 0.52 : 0.9));
      flight.patienceLeft = 40;
      TT.finishFlight(state, 400 + i * 61);
    });
    state.screen = "season";
    state.flight = null;
    return state;
  };

  /* One-line season summary for the title and board headers. */
  TT.seasonSummary = function (state) {
    var ladder = TT.buildLadder("YOU", state.score, state.faresDone, state.seed);
    var you = ladder.filter(function (r) { return r.you; })[0];
    return "fare " + Math.min(state.faresDone + 1, TT.SEASON_FARES) + " of " +
      TT.SEASON_FARES + " · ladder " + TT.ordinal(you.place) + " of " + ladder.length +
      " · $" + Math.round(state.money) + " in the tin";
  };
})();
