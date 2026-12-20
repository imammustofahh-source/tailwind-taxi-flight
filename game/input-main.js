/* TAILWIND TAXI — input, the main loop and screen routing.
   Keyboard flies the plane; the mouse picks fares and planes. */
(function () {
  "use strict";
  var TT = window.TT;

  var canvas = document.getElementById("sky");
  var ctx = canvas.getContext("2d");

  /* Screenshot mode: ?shot=1..4 builds a deterministic scene,
     hides the page help bar so the canvas fills 1280x960 exactly,
     and freezes the clock the renderers read. */
  var params = new URLSearchParams(window.location.search);
  var shot = parseInt(params.get("shot") || "0", 10);
  var frozenTime = 42.5;

  var state;
  if (shot >= 1 && shot <= 4) {
    state = TT.shotState(shot);
    var help = document.getElementById("helpbar");
    if (help) help.style.display = "none";
    document.body.style.background = "#79c7d8";
  } else {
    state = TT.newSeason(20261220);
  }

  var keys = {};
  var lastStamp = null;
  var clock = frozenTime;

  function controlsFromKeys() {
    var climb = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) climb += 1;
    if (keys["KeyS"] || keys["ArrowDown"]) climb -= 1;
    var throttleDelta = 0;
    if (keys["KeyD"] || keys["ArrowRight"]) throttleDelta += 0.55;
    if (keys["KeyA"] || keys["ArrowLeft"]) throttleDelta -= 0.55;
    return { climb: climb, throttleDelta: throttleDelta };
  }

  function primaryAction() {
    if (state.screen === "title") {
      state.screen = "fares";
    } else if (state.screen === "fares") {
      var offers = state.offers && state.offers.length ? state.offers :
        TT.faresFrom(state.currentStrip, state.doneFareIds);
      if (offers.length) TT.boardFare(state, offers[0].id);
    } else if (state.screen === "flight") {
      TT.attemptLanding(state, clock);
    } else if (state.screen === "landing") {
      TT.afterLanding(state);
    } else if (state.screen === "season") {
      state = TT.newSeason(state.seed + 1);
    }
  }

  window.addEventListener("keydown", function (event) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].indexOf(event.code) >= 0) {
      event.preventDefault();
    }
    keys[event.code] = true;
    if (event.repeat) return;
    if (event.code === "Space" || event.code === "Enter") {
      primaryAction();
    }
    if (state.screen === "fares" && event.code.indexOf("Digit") === 0) {
      var n = parseInt(event.code.slice(5), 10);
      var offers = state.offers || [];
      if (n >= 1 && n <= offers.length) TT.boardFare(state, offers[n - 1].id);
    }
    if (event.code === "KeyR" && state.screen === "season") {
      state = TT.newSeason(state.seed + 1);
    }
  });

  window.addEventListener("keyup", function (event) {
    keys[event.code] = false;
  });

  /* Mouse: hit-test the buttons the last drawn frame registered,
     scaled from CSS pixels back to canvas pixels. */
  canvas.addEventListener("click", function (event) {
    var rect = canvas.getBoundingClientRect();
    var x = (event.clientX - rect.left) * (TT.W / rect.width);
    var y = (event.clientY - rect.top) * (TT.H / rect.height);
    for (var i = TT.buttons.length - 1; i >= 0; i--) {
      var button = TT.buttons[i];
      if (x >= button.x && x <= button.x + button.w &&
          y >= button.y && y <= button.y + button.h) {
        handleButton(button);
        return;
      }
    }
    if (state.screen === "flight") TT.attemptLanding(state, clock);
  });

  function handleButton(button) {
    if (button.action === "to-fares") {
      state.screen = "fares";
    } else if (button.action === "pick-fare") {
      TT.boardFare(state, button.data);
    } else if (button.action === "pick-plane") {
      TT.pickPlane(state, button.data);
    } else if (button.action === "after-landing") {
      TT.afterLanding(state);
    }
  }

  function update(dt) {
    clock += dt;
    if (state.screen === "flight" && state.flight) {
      var events = TT.stepFlight(state.flight, controlsFromKeys(), dt, clock);
      TT.handleFlightEvents(state, events, clock);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, TT.W, TT.H);
    if (state.screen === "title") {
      TT.drawTitleScreen(ctx, state, clock);
    } else if (state.screen === "fares") {
      TT.drawFareBoard(ctx, state, clock);
    } else if (state.screen === "flight") {
      TT.drawFlightScene(ctx, state, clock);
    } else if (state.screen === "landing") {
      TT.drawLandingScreen(ctx, state, clock);
    } else if (state.screen === "season") {
      TT.drawSeasonScreen(ctx, state, clock);
    }
  }

  function frame(stamp) {
    if (lastStamp === null) lastStamp = stamp;
    var dt = Math.min(0.05, (stamp - lastStamp) / 1000);
    lastStamp = stamp;
    if (shot >= 1 && shot <= 4) {
      clock = frozenTime;
      draw();
      return;
    }
    update(dt);
    draw();
    window.requestAnimationFrame(frame);
  }

  /* First paint immediately, so a screenshot never catches a
     blank canvas waiting on the animation clock. */
  draw();
  window.requestAnimationFrame(frame);

  /* Exposed for the maker's own checks in a console; the game
     itself never reads it back. */
  window.TAILWIND_TAXI = { state: function () { return state; }, TT: TT };
})();
