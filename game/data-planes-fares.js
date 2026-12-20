/* TAILWIND TAXI — six taxi planes, forty-eight passenger fares and
   the ten rival pilots who share the ring and the season ladder. */
(function () {
  "use strict";
  var TT = (window.TT = window.TT || {});

  /* Planes unlock on lifetime earnings. Bigger planes are faster and
     carry more, but drink fuel and need more strip to stop, which
     matters when the runway ends at a cliff edge. */
  TT.PLANES = [
    { name: "Pipit", kind: "two-seat runabout", cruise: 86, climb: 620, tank: 90, seats: 1, stop: 300, unlock: 0, body: "#e8b13c", trim: "#8c4a1e", blurb: "slow, frugal, lands on a tablecloth" },
    { name: "Sandpiper", kind: "mail-and-passenger", cruise: 98, climb: 700, tank: 115, seats: 2, stop: 345, unlock: 220, body: "#4f9d8f", trim: "#1e4a44", blurb: "the ring's honest workhorse" },
    { name: "Kittiwake", kind: "cliff shuttle", cruise: 110, climb: 790, tank: 140, seats: 3, stop: 390, unlock: 520, body: "#d95f43", trim: "#6e2418", blurb: "climbs like it means it" },
    { name: "Albatross Van", kind: "cargo cabin", cruise: 118, climb: 740, tank: 190, seats: 4, stop: 455, unlock: 980, body: "#3e7fa8", trim: "#173d57", blurb: "room for crates and cousins" },
    { name: "Sirocco Dart", kind: "express taxi", cruise: 136, climb: 940, tank: 165, seats: 2, stop: 520, unlock: 1600, body: "#c94f38", trim: "#571d12", blurb: "fast enough to scare the fare" },
    { name: "Gale Sovereign", kind: "flagship liner", cruise: 148, climb: 1010, tank: 240, seats: 5, stop: 585, unlock: 2600, body: "#7456a0", trim: "#33204f", blurb: "the whole ring hears her coming" }
  ];

  TT.PLANE_COUNT = TT.PLANES.length;

  /* Forty-eight named passengers, each with a reason to travel and
     a patience temper. Patience is seconds of grace before the fare
     meter starts to bleed faster; temper colours the boarding card. */
  var PASSENGERS = [
    ["Maren the net-mender", "nets for the fleet", 150], ["Old Tomas", "his sister's wedding", 210],
    ["Dr. Ilse Vane", "clinic rounds", 120], ["Piotr the postman", "a sack of letters", 180],
    ["Sister Agnes", "bell rope delivery", 240], ["Captain Rook", "charts to sign", 135],
    ["Lena with the cello", "a concert at dusk", 105], ["Bram the beekeeper", "two hives, sealed", 165],
    ["Widow Cress", "her husband's lighthouse", 225], ["Yusuf the clockmaker", "a tower clock to mend", 150],
    ["Ana the midwife", "a baby due tonight", 90], ["Felix the surveyor", "cliff measurements", 175],
    ["Marta the baker", "sourdough starter", 140], ["Judge Halloran", "circuit court", 130],
    ["Nia the lighthouse keeper", "lamp oil and wicks", 190], ["Caspian the diver", "a salvage claim", 155],
    ["Rosa the florist", "wedding garlands", 110], ["Emil the cartographer", "ink for new charts", 170],
    ["Greta the vet", "a sick harbour seal", 115], ["Silas the ferryman", "his boat is holed", 200],
    ["Odette the singer", "the Vesper bell concert", 100], ["Hugo the mason", "cliff stair repairs", 185],
    ["Ines the schoolteacher", "exam papers", 145], ["Baron Kett", "a title deed to file", 125],
    ["Pella the pearl diver", "a buyer waits", 160], ["Anton the cooper", "barrel staves", 195],
    ["Mira the astronomer", "an eclipse to catch", 95], ["Tobias the tinker", "pots to mend", 215],
    ["Selin the weaver", "dyed wool for market", 150], ["Father Anselm", "a christening", 230],
    ["Kira the falconer", "a kestrel to release", 120], ["Dario the winemaker", "yeast for the vintage", 140],
    ["Hana the pharmacist", "fever medicine", 85], ["Willem the miller", "a millstone dressing", 205],
    ["Auntie Prue", "everyone's favourite aunt", 250], ["Cato the notary", "a will to witness", 135],
    ["Livia the painter", "cliff light studies", 180], ["Omar the sailmaker", "canvas for a brig", 165],
    ["Betsy the dairymaid", "cheese for market", 155], ["Rurik the blacksmith", "horseshoes, a gross", 190],
    ["Tamsin the herbalist", "juniper cuttings", 170], ["Viktor the engineer", "the harbour crane", 125],
    ["Noor the radio operator", "a spare valve set", 145], ["Elif the glassblower", "lamp chimneys", 160],
    ["Marco the fishmonger", "the morning catch", 105], ["Ingrid the shepherd", "a lost ewe, found", 220],
    ["Casimir the organist", "the Vesper organ", 115], ["Little Wren", "running away to sea", 130]
  ];

  /* Build the season's 48 fares. Routes always run with the wind:
     the destination is 2..9 legs ahead of the pickup, never behind,
     because the plane cannot fly home the short way. Pay rises with
     distance, destination difficulty and the passenger's urgency. */
  TT.FARES = PASSENGERS.map(function (p, i) {
    var from = (i * 5 + 1) % 16;
    var legs = 2 + ((i * 7 + Math.floor(i / 16) * 3) % 8);
    var to = (from + legs) % 16;
    var urgency = Math.round((260 - p[2]) / 12);
    var pay = 38 + legs * 17 + urgency * 3 + ((i * 13) % 19);
    return {
      id: i + 1,
      passenger: p[0],
      reason: p[1],
      patience: p[2],
      from: from,
      to: to,
      legs: legs,
      pay: pay,
      cargo: ["heavy crates", "one suitcase", "a hatbox", "just a coat"][(i + Math.floor(i / 16)) % 4]
    };
  });

  TT.FARE_COUNT = TT.FARES.length;

  /* Fares whose pickup is the strip you are standing on, best pay
     first. If none wait here, the board offers the next pickups
     around the ring so the season never stalls. */
  TT.faresFrom = function (stripIndex, doneIds) {
    var here = TT.FARES.filter(function (f) {
      return f.from === stripIndex && doneIds.indexOf(f.id) < 0;
    });
    here.sort(function (a, b) { return b.pay - a.pay; });
    if (here.length >= 4) return here.slice(0, 6);
    var rest = TT.FARES.filter(function (f) {
      return f.from !== stripIndex && doneIds.indexOf(f.id) < 0;
    });
    rest.sort(function (a, b) {
      var da = TT.distanceAhead(stripIndex, a.from);
      var db = TT.distanceAhead(stripIndex, b.from);
      return da - db || b.pay - a.pay;
    });
    return here.concat(rest).slice(0, 6);
  };

  /* Ten rival taxi pilots. Each has a home strip, a plane colour, a
     skill rating and a temperament that decides how wildly their
     season score swings after every fare you complete. */
  TT.RIVALS = [
    { name: "Vera 'Tailwind' Koss", home: 0, skill: 88, swing: 14, colour: "#c94f38", motto: "never brakes for weather" },
    { name: "Mateo Lind", home: 3, skill: 81, swing: 10, colour: "#3e7fa8", motto: "smooth as harbour glass" },
    { name: "Junie Park", home: 5, skill: 79, swing: 18, colour: "#e8b13c", motto: "rides the gale band" },
    { name: "Old Ferran", home: 7, skill: 84, swing: 7, colour: "#5a4a72", motto: "forty seasons, no loops" },
    { name: "Saskia Vohl", home: 9, skill: 76, swing: 12, colour: "#4f9d8f", motto: "counts every litre" },
    { name: "Dario Fen", home: 11, skill: 82, swing: 16, colour: "#d95f43", motto: "lands long, laughs louder" },
    { name: "Mina Okafor", home: 13, skill: 86, swing: 11, colour: "#7456a0", motto: "the dusk specialist" },
    { name: "Pavel Ruda", home: 14, skill: 74, swing: 9, colour: "#8c6a3d", motto: "slow plane, sure money" },
    { name: "Tilda Marsh", home: 2, skill: 78, swing: 13, colour: "#35707e", motto: "knows every gust by name" },
    { name: "Caspar Wren", home: 15, skill: 90, swing: 15, colour: "#a83d5a", motto: "the ring's quiet champion" }
  ];

  TT.RIVAL_COUNT = TT.RIVALS.length;

  /* Deterministic season score for a rival after N completed fares,
     so the ladder is stable within a run and honest between runs. */
  TT.rivalScore = function (rival, faresDone, seed) {
    var base = rival.skill * 26;
    var drift = 0;
    for (var i = 0; i < faresDone; i++) {
      var wave = Math.sin((seed + i * 3.7 + rival.skill) * 1.31);
      drift += rival.skill * 0.95 + wave * rival.swing;
    }
    return Math.round(base + drift);
  };

  /* The full ladder: rivals plus the player, sorted, with the
     player's row flagged so screens can highlight it. */
  TT.buildLadder = function (playerName, playerScore, faresDone, seed) {
    var rows = TT.RIVALS.map(function (r) {
      return { name: r.name, score: TT.rivalScore(r, faresDone, seed), colour: r.colour, motto: r.motto, home: r.home, you: false };
    });
    rows.push({ name: playerName, score: Math.round(playerScore), colour: "#ffd98a", motto: "that's you", home: -1, you: true });
    rows.sort(function (a, b) { return b.score - a.score; });
    rows.forEach(function (row, i) { row.place = i + 1; });
    return rows;
  };

  /* Which planes the player's lifetime earnings have unlocked. */
  TT.unlockedPlanes = function (lifetimeEarnings) {
    return TT.PLANES.map(function (p) { return lifetimeEarnings >= p.unlock; });
  };

  /* Cargo weight factor: heavy crates burn fuel and stretch the
     landing roll, a coat barely registers. */
  TT.cargoFactor = function (fare) {
    if (!fare) return 1;
    if (fare.cargo === "heavy crates") return 1.28;
    if (fare.cargo === "one suitcase") return 1.1;
    if (fare.cargo === "a hatbox") return 1.04;
    return 1.0;
  };

  /* Season length: the season ends when this many fares are flown,
     leaving the rest of the board for next season's bragging. */
  TT.SEASON_FARES = 12;
})();
