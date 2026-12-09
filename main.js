(() => {
  "use strict";

  const canvas = document.getElementById("forest");
  const ctx = canvas.getContext("2d");
  const gameShell = document.querySelector(".game-shell");
  const W = 1440;
  const H = 900;
  const keys = new Set();
  const player = { x: 735, y: 620, facing: 1, vx: 0, vy: 0 };
  const filterAssembly = document.getElementById("filter-assembly");
  const filterAngleOutput = document.getElementById("filter-angle");
  const polariscope = document.getElementById("polariscope");
  const scopeState = document.getElementById("scope-state");
  const challengeTimer = document.getElementById("challenge-timer");
  const challengeCountdownOutput = document.getElementById("challenge-countdown");
  const challengeAttempts = document.getElementById("challenge-attempts");
  const attemptsRemainingOutput = document.getElementById("attempts-remaining");
  const alignmentAttempts = document.getElementById("alignment-attempts");
  const alignmentAttemptsRemainingOutput = document.getElementById("alignment-attempts-remaining");
  const bridgeBearingOutput = document.getElementById("bridge-bearing");
  const scopeFace = document.querySelector(".scope-face");
  const levelNumberOutput = document.getElementById("level-number");
  const levelHeadingOutput = document.getElementById("level-heading");
  const levelSubtitleOutput = document.getElementById("level-subtitle");
  const levelTitleStartOutput = document.getElementById("level-title-start");
  const levelTitleEndOutput = document.getElementById("level-title-end");
  const introCopyOutput = document.getElementById("intro-copy");
  const objectiveHeadingOutput = document.getElementById("objective-heading");
  const objectiveCopyOutput = document.getElementById("objective-copy");
  const objectiveProgressOutput = document.getElementById("objective-progress");
  const objectiveTotalOutput = document.getElementById("objective-total");
  const scopeTargetLabel = document.getElementById("scope-target-label");
  const actionEKey = document.getElementById("action-key-e");
  const actionELabel = document.getElementById("action-e-label");
  const routePicker = document.getElementById("route-picker");
  const routePickerTitle = document.getElementById("route-picker-title");
  const laneFilterBank = document.getElementById("lane-filter-bank");
  const laneFilterCards = {
    A: document.getElementById("lane-filter-card-a"),
    B: document.getElementById("lane-filter-card-b")
  };
  const laneFilterAssemblies = {
    A: document.getElementById("lane-a-filter-assembly"),
    B: document.getElementById("lane-b-filter-assembly")
  };
  const laneFilterAngleOutputs = {
    A: document.getElementById("lane-a-filter-angle"),
    B: document.getElementById("lane-b-filter-angle")
  };
  const laneFilterBearingOutputs = {
    A: document.getElementById("lane-a-bearing"),
    B: document.getElementById("lane-b-bearing")
  };
  const laneFilterRotateButtons = Array.from(document.querySelectorAll(".lane-filter-rotate"));
  const routeButtons = Array.from(document.querySelectorAll(".route-choice"));
  const targetBridge = { x: 410, y: 535, w: 240, h: 36 };
  const bridges = [
    targetBridge,
    { x: 820, y: 487, w: 210, h: 32 },
    { x: 1168, y: 445, w: 150, h: 26 }
  ];
  const bridgeAimPoint = { x: targetBridge.x + targetBridge.w / 2, y: targetBridge.y + 12 };
  const bridgeTargets = bridges.map((bridge, index) => ({
    bridge,
    point: { x: bridge.x + bridge.w / 2, y: bridge.y + 12 },
    activated: false,
    reveal: 0,
    index
  }));
  const bumperOneCenter = { x: 600, y: 572 };
  const lightReceiver = { x: 1030, y: 570, radius: 22 };
  const laneBReceiver = { x: 1195, y: 560, radius: 20 };
  const bumperOneAngle = 70 * Math.PI / 180;
  const launchDirection = Math.atan2(bumperOneCenter.y - player.y, bumperOneCenter.x - player.x);
  const firstReflectedDirection = 2 * bumperOneAngle - launchDirection;
  const bumperTwoCenter = {
    x: bumperOneCenter.x + Math.cos(firstReflectedDirection) * 250,
    y: bumperOneCenter.y + Math.sin(firstReflectedDirection) * 250
  };
  const finalDirection = Math.atan2(lightReceiver.y - bumperTwoCenter.y, lightReceiver.x - bumperTwoCenter.x);
  const bumperTwoAngle = (firstReflectedDirection + finalDirection) / 2;
  const levelTwoBumpers = [
    { center: bumperOneCenter, angle: bumperOneAngle, length: 110, label: "01" },
    { center: bumperTwoCenter, angle: bumperTwoAngle, length: 104, label: "02" }
  ];
  const levelThreeBumperThreeCenter = { x: 878, y: 400 };
  const levelThreeIncomingDirection = Math.atan2(
    levelThreeBumperThreeCenter.y - bumperTwoCenter.y,
    levelThreeBumperThreeCenter.x - bumperTwoCenter.x
  );
  const levelThreeFinalDirection = Math.atan2(
    lightReceiver.y - levelThreeBumperThreeCenter.y,
    lightReceiver.x - levelThreeBumperThreeCenter.x
  );
  const levelThreeBumpers = [
    levelTwoBumpers[0],
    {
      center: bumperTwoCenter,
      angle: (firstReflectedDirection + levelThreeIncomingDirection) / 2,
      length: 104,
      label: "02"
    },
    {
      center: levelThreeBumperThreeCenter,
      angle: (levelThreeIncomingDirection + levelThreeFinalDirection) / 2,
      length: 96,
      label: "03"
    }
  ];
  const levelFourBumperFourCenter = { x: 950, y: 330 };
  const levelFourIncomingDirection = Math.atan2(
    levelFourBumperFourCenter.y - levelThreeBumperThreeCenter.y,
    levelFourBumperFourCenter.x - levelThreeBumperThreeCenter.x
  );
  const levelFourFinalDirection = Math.atan2(
    lightReceiver.y - levelFourBumperFourCenter.y,
    lightReceiver.x - levelFourBumperFourCenter.x
  );
  const levelFourBumpers = [
    levelThreeBumpers[0],
    levelThreeBumpers[1],
    {
      center: levelThreeBumperThreeCenter,
      angle: (levelThreeIncomingDirection + levelFourIncomingDirection) / 2,
      length: 96,
      label: "03"
    },
    {
      center: levelFourBumperFourCenter,
      angle: (levelFourIncomingDirection + levelFourFinalDirection) / 2,
      length: 92,
      label: "04"
    }
  ];
  const laneBFirstBumperCenter = { x: 850, y: 520 };
  const laneBFirstBumperAngle = 9.5 * Math.PI / 180;
  const laneBLaunchDirection = Math.atan2(
    laneBFirstBumperCenter.y - player.y,
    laneBFirstBumperCenter.x - player.x
  );
  const laneBFirstReflectedDirection = 2 * laneBFirstBumperAngle - laneBLaunchDirection;
  const laneBBumperTwoCenter = {
    x: laneBFirstBumperCenter.x + Math.cos(laneBFirstReflectedDirection) * 220,
    y: laneBFirstBumperCenter.y + Math.sin(laneBFirstReflectedDirection) * 220
  };
  const laneBBumperThreeCenter = { x: 1150, y: 650 };
  const laneBBumperTwoIncomingDirection = Math.atan2(
    laneBBumperThreeCenter.y - laneBBumperTwoCenter.y,
    laneBBumperThreeCenter.x - laneBBumperTwoCenter.x
  );
  const laneBFinalDirection = Math.atan2(
    laneBReceiver.y - laneBBumperThreeCenter.y,
    laneBReceiver.x - laneBBumperThreeCenter.x
  );
  const laneBBumpers = [
    { center: laneBFirstBumperCenter, angle: laneBFirstBumperAngle, length: 108, label: "01" },
    {
      center: laneBBumperTwoCenter,
      angle: (laneBFirstReflectedDirection + laneBBumperTwoIncomingDirection) / 2,
      length: 106,
      label: "02"
    },
    {
      center: laneBBumperThreeCenter,
      angle: (laneBBumperTwoIncomingDirection + laneBFinalDirection) / 2,
      length: 98,
      label: "03"
    }
  ];
  const laneBLevelFourBumperFourCenter = { x: 1000, y: 500 };
  const laneBLevelFourIncomingDirection = Math.atan2(
    laneBLevelFourBumperFourCenter.y - laneBBumperThreeCenter.y,
    laneBLevelFourBumperFourCenter.x - laneBBumperThreeCenter.x
  );
  const laneBLevelFourFinalDirection = Math.atan2(
    laneBReceiver.y - laneBLevelFourBumperFourCenter.y,
    laneBReceiver.x - laneBLevelFourBumperFourCenter.x
  );
  const laneBLevelFourBumpers = [
    laneBBumpers[0],
    laneBBumpers[1],
    {
      center: laneBBumperThreeCenter,
      angle: (laneBBumperTwoIncomingDirection + laneBLevelFourIncomingDirection) / 2,
      length: 98,
      label: "03"
    },
    {
      center: laneBLevelFourBumperFourCenter,
      angle: (laneBLevelFourIncomingDirection + laneBLevelFourFinalDirection) / 2,
      length: 94,
      label: "04"
    }
  ];
  let bumpers = levelTwoBumpers;
  const hyphaRoutes = [
    {
      id: "upper",
      label: "HIGH ROOTS",
      targetIndex: null,
      points: [
        lightReceiver,
        { x: 1100, y: 522 },
        { x: 1200, y: 484 },
        { x: 1380, y: 420 }
      ]
    },
    {
      id: "bridge",
      label: "TO BRIDGE A",
      lane: "A",
      targetIndex: 0,
      points: [
        lightReceiver,
        { x: 936, y: 542 },
        { x: 858, y: 590 },
        { x: 774, y: 535 },
        { x: 690, y: 570 },
        { x: 620, y: 541 },
        bridgeAimPoint
      ]
    },
    {
      id: "bridge-b",
      label: "TO BRIDGE B",
      lane: "A",
      targetIndex: 1,
      points: [
        lightReceiver,
        { x: 1002, y: 530 },
        { x: 970, y: 509 },
        bridgeTargets[1].point
      ]
    },
    {
      id: "bridge-c",
      label: "TO BRIDGE C",
      lane: "B",
      targetIndex: 2,
      points: [
        laneBReceiver,
        { x: 1212, y: 520 },
        { x: 1235, y: 486 },
        bridgeTargets[2].point
      ]
    },
    {
      id: "lower",
      label: "LOW ROOTS",
      targetIndex: null,
      points: [
        lightReceiver,
        { x: 1090, y: 618 },
        { x: 1190, y: 682 },
        { x: 1310, y: 650 }
      ]
    }
  ];
  function sampleHyphaRoute(route) {
    const samples = [route.points[0]];
    let current = route.points[0];
    for (let i = 1; i < route.points.length - 1; i++) {
      const control = route.points[i];
      const next = route.points[i + 1];
      const end = { x: (control.x + next.x) / 2, y: (control.y + next.y) / 2 };
      for (let step = 1; step <= 8; step++) {
        const t = step / 8;
        const inverse = 1 - t;
        samples.push({
          x: inverse * inverse * current.x + 2 * inverse * t * control.x + t * t * end.x,
          y: inverse * inverse * current.y + 2 * inverse * t * control.y + t * t * end.y
        });
      }
      current = end;
    }

    const end = route.points[route.points.length - 1];
    for (let step = 1; step <= 8; step++) {
      const t = step / 8;
      samples.push({
        x: current.x + (end.x - current.x) * t,
        y: current.y + (end.y - current.y) * t
      });
    }
    return samples;
  }
  const hyphaRoutePaths = new Map(hyphaRoutes.map((route) => [route.id, sampleHyphaRoute(route)]));
  function getActiveLane() {
    if (currentLevel >= 3) {
      const selectedRoute = hyphaRoutes.find((route) => route.id === selectedHyphaRoute);
      if (selectedRoute && selectedRoute.lane === "B") {
        return {
          id: "B",
          bumpers: currentLevel >= 4 ? laneBLevelFourBumpers : laneBBumpers,
          receiver: laneBReceiver
        };
      }
      return {
        id: "A",
        bumpers: currentLevel >= 4 ? levelFourBumpers : levelThreeBumpers,
        receiver: lightReceiver
      };
    }
    return { id: null, bumpers, receiver: lightReceiver };
  }

  const sporeObstacles = [
    {
      id: "upper-spores",
      routeId: "upper",
      x: 1380,
      y: 420,
      radius: 24,
      motion: "route",
      speed: .00005,
      phase: .9
    },
    {
      id: "bridge-spores",
      routeId: "bridge",
      x: 810,
      y: 558,
      radius: 20,
      motion: "crossing",
      speed: .0012,
      phase: 0
    },
    {
      id: "lower-spores",
      routeId: "lower",
      x: 1310,
      y: 650,
      radius: 24,
      motion: "route",
      speed: .000045,
      phase: .9
    }
  ];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;
  let lastTime = 0;
  let pulse = 0;
  let filterAngle = 0;
  let stressReveal = 0;
  let lastAlignment = null;
  let currentLevel = 1;
  let reflectedPath = null;
  let selectedHyphaRoute = null;
  let lastSporeHitId = null;
  let attemptCountedRoute = null;
  const laneFilterAngles = { A: 35, B: 35 };
  let finalFilterSequenceStage = 0;
  let attemptsRemaining = 5;
  let maximumAttempts = 5;
  const maximumAlignmentAttempts = 22;
  let alignmentAttemptsRemaining = maximumAlignmentAttempts;
  const filterRotationStep = 5;
  const alignmentTolerance = 3;
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const signalTargets = [
    { x: 692, y: 626, name: "Lower mycelium junction", active: false },
    { x: 1010, y: 641, name: "Eastern root junction", active: false },
    { x: 261, y: 601, name: "Western root junction", active: false }
  ];
  const interactionStatus = document.getElementById("interaction-status");
  const completionPanel = document.getElementById("completion-panel");
  const completionCard = document.getElementById("completion-card");
  const completionKickerOutput = document.getElementById("completion-kicker");
  const completionTitleOutput = document.getElementById("completion-title");
  const completionCopyOutput = document.getElementById("completion-copy");
  const completionStatLabelOutput = document.getElementById("completion-stat-label");
  const completionScoreLabelOutput = document.getElementById("completion-score-label");
  const completionScoreOutput = document.getElementById("completion-score");
  const completionTimeOutput = document.getElementById("completion-time");
  const completionLinesOutput = document.getElementById("completion-lines");
  const victorySummary = document.getElementById("victory-summary");
  const victoryLevelsCompletedOutput = document.getElementById("victory-levels-completed");
  const victoryTimeRemainingOutput = document.getElementById("victory-time-remaining");
  const victoryPerformanceOutput = document.getElementById("victory-performance");
  const victoryPerformanceDetailOutput = document.getElementById("victory-performance-detail");
  const victoryActions = document.getElementById("victory-actions");
  const restartFinalLevelButton = document.getElementById("restart-final-level-button");
  const playAgainButton = document.getElementById("play-again-button");
  const nextLevelButton = document.getElementById("next-level-button");
  const nextLevelLabel = document.getElementById("next-level-label");
  const nextLevelStatus = document.getElementById("next-level-status");
  const requiredStressLineCount = 3;
  const stressLineThresholds = [.42, .64, .86];
  const challengeSettings = {
    2: {
      duration: 60,
      attempts: 5,
      bumperSet: levelTwoBumpers,
      targets: [0, 1],
      subtitle: "THE LUMINOUS CIRCUIT",
      titleStart: "Guide the",
      titleEnd: "living light.",
      intro: "Bounce off two angled bumpers, avoid moving spores, and reveal both bridges.",
      objective: "Light both bridges using the correct hyphae paths."
    },
    3: {
      duration: 55,
      attempts: 4,
      bumperSet: levelThreeBumpers,
      targets: [0, 1, 2],
      subtitle: "THE SPLIT-LANE VEIL",
      titleStart: "Split the",
      titleEnd: "living light.",
      intro: "Two separate reflection lanes. Align each route, avoid moving spores, and light all bridges.",
      objective: "Lane A: bridges A + B. Lane B: bridge C."
    },
    4: {
      duration: 45,
      attempts: 3,
      bumperSet: levelFourBumpers,
      targets: [0, 1, 2],
      subtitle: "THE DEEP POLARISCOPE",
      titleStart: "Master the",
      titleEnd: "final circuit.",
      intro: "Plan each filter turn carefully: move through both lanes, avoid spores and blocked paths, then light every bridge.",
      objective: `Spend ${maximumAlignmentAttempts} filter turns to align Lane A then B. Reveal all ${bridges.length * stressLineThresholds.length} stress-line groups across all ${bridges.length} bridges, avoid dead ends, and beat the timer.`
    }
  };
  let challengeDurationSeconds = 60;
  let requiredBridgeTargets = [];
  let levelStartedAt = null;
  let levelComplete = false;
  let levelFailed = false;
  let lastChallengeSecond = challengeDurationSeconds;
  const levelScores = new Map();
  const completedLevels = new Set();
  let notification = "";
  let notificationTime = 0;

  const spores = Array.from({ length: 64 }, (_, i) => ({
    x: (i * 197 + 41) % W,
    y: (i * 283 + 57) % H,
    r: 0.8 + (i % 4) * 0.45,
    phase: i * 1.73,
    speed: 0.15 + (i % 5) * 0.06
  }));

  const mushroomGroups = [
    { x: 140, y: 706, s: 1.2, tint: 0 },
    { x: 360, y: 724, s: .8, tint: 1 },
    { x: 525, y: 737, s: 1.1, tint: 2 },
    { x: 941, y: 721, s: 1.35, tint: 1 },
    { x: 1183, y: 736, s: .85, tint: 0 },
    { x: 1320, y: 721, s: 1.15, tint: 2 },
    { x: 1040, y: 610, s: .62, tint: 0 },
    { x: 1145, y: 624, s: .7, tint: 2 },
    { x: 129, y: 591, s: .72, tint: 1 }
  ];
  const finalGroveMushrooms = [
    { x: 224, y: 570, s: .68, tint: 2 },
    { x: 498, y: 476, s: .58, tint: 1 },
    { x: 760, y: 676, s: .82, tint: 0 },
    { x: 1072, y: 498, s: .72, tint: 2 },
    { x: 1360, y: 570, s: .76, tint: 1 }
  ];
  const finalCanopyRoots = [
    { x: 155, endX: 218, endY: 292 },
    { x: 432, endX: 382, endY: 248 },
    { x: 744, endX: 812, endY: 314 },
    { x: 1068, endX: 1018, endY: 266 },
    { x: 1320, endX: 1264, endY: 302 }
  ];
  const finalGroveHyphaeNetworks = [
    { start: [105, 520], control1: [220, 470], control2: [288, 580], end: [394, 542] },
    { start: [394, 542], control1: [500, 510], control2: [520, 420], end: [650, 430] },
    { start: [394, 542], control1: [480, 600], control2: [555, 605], end: [690, 626] },
    { start: [650, 430], control1: [760, 410], control2: [800, 480], end: [914, 454] },
    { start: [914, 454], control1: [1020, 428], control2: [1035, 520], end: [1120, 575] },
    { start: [914, 454], control1: [1010, 370], control2: [1155, 390], end: [1285, 430] },
    { start: [690, 626], control1: [800, 690], control2: [930, 690], end: [1040, 630] },
    { start: [1040, 630], control1: [1150, 660], control2: [1220, 620], end: [1320, 670] }
  ];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    scale = width > height ? width / W : height / H;
    offsetX = (width - W * scale) / 2;
    offsetY = (height - H * scale) / 2;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function glow(x, y, radius, color, alpha) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(${color},${alpha})`);
    gradient.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBackground(time) {
    const finalGrove = currentLevel === 4;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, finalGrove ? "#111324" : "#091412");
    sky.addColorStop(.46, finalGrove ? "#152321" : "#10211d");
    sky.addColorStop(1, finalGrove ? "#0a1018" : "#07100e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    glow(1020, 420, 470, "35,125,94", .16);
    glow(335, 510, 330, "54,102,92", .13);
    glow(760, 710, 300, "77,169,129", .09);
    if (finalGrove) {
      glow(720, 340, 420, "104,112,191", .13);
      glow(1260, 520, 360, "73,179,187", .12);
      drawFinalCanopy(time);
    }

    // Distant cavern ribs.
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const x = 170 + i * 160;
      ctx.beginPath();
      ctx.moveTo(x - 100, 0);
      ctx.bezierCurveTo(x - 90, 110, x + 80, 145, x + 95, 335);
      ctx.strokeStyle = `rgba(117,151,126,${.045 + (i % 3) * .012})`;
      ctx.stroke();
    }

    // Back-wall shelves and hanging roots.
    ctx.fillStyle = "#0a1411";
    ctx.beginPath();
    ctx.moveTo(0, 190);
    ctx.bezierCurveTo(170, 170, 192, 230, 342, 207);
    ctx.bezierCurveTo(480, 186, 485, 275, 650, 252);
    ctx.bezierCurveTo(815, 229, 850, 195, 1010, 228);
    ctx.bezierCurveTo(1170, 265, 1275, 174, 1440, 195);
    ctx.lineTo(1440, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(132,168,139,.12)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 19; i++) {
      const x = 45 + i * 77;
      const length = 50 + (i * 37) % 115;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 14, length * .35, x - 16, length * .65, x + 6, length);
      ctx.stroke();
    }

    drawFarSilhouettes();
    drawHyphae(time);
    if (finalGrove) drawFinalGroveHyphae(time);
    if (currentLevel === 1) drawSignalTargets(time);
    drawBridges(time);
    drawMushrooms(time);
    drawForeground();
    if (currentLevel >= 2) drawHyphaeRoutes(time);
    if (currentLevel === 1) {
      drawAlignmentBeam(time);
    } else {
      drawBumperWalls(time);
      drawReflectedLight(reflectedPath, time);
      drawSporeObstacles(time);
    }
    drawBridgeStress(time);
    drawSporeDust(time);
    drawPlayer(time);
  }

  function drawFinalCanopy(time) {
    finalCanopyRoots.forEach((root, index) => {
      const sway = reducedMotion ? 0 : Math.sin(time * .0007 + index * 1.4) * 8;
      ctx.save();
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(root.x, 0);
      ctx.bezierCurveTo(root.x + sway * .4, 90, root.endX - sway, 155, root.endX + sway, root.endY);
      ctx.strokeStyle = "rgba(132,157,154,.12)";
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.strokeStyle = "rgba(165,198,186,.28)";
      ctx.lineWidth = 2;
      ctx.stroke();
      glow(root.endX + sway, root.endY, 26, index % 2 ? "116,210,198" : "153,149,225", .16);
      ctx.restore();
    });
  }

  function drawFinalGroveHyphae(time) {
    finalGroveHyphaeNetworks.forEach((network, index) => {
      const pulseAmount = .26 + Math.sin(time * .001 + index * .8) * .06;
      const color = index % 2 ? "120,198,214" : "134,220,174";
      ctx.save();
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(network.start[0], network.start[1]);
      ctx.bezierCurveTo(
        network.control1[0],
        network.control1[1],
        network.control2[0],
        network.control2[1],
        network.end[0],
        network.end[1]
      );
      ctx.strokeStyle = `rgba(${color},${pulseAmount * .3})`;
      ctx.lineWidth = 12;
      ctx.stroke();
      ctx.shadowColor = `rgba(${color},.72)`;
      ctx.shadowBlur = 7;
      ctx.strokeStyle = `rgba(${color},${pulseAmount})`;
      ctx.lineWidth = 1.7;
      ctx.stroke();
      ctx.restore();
      glow(network.end[0], network.end[1], 19, color, pulseAmount * .42);
    });
  }

  function drawFarSilhouettes() {
    const forms = [
      [45, 654, 30, 190], [88, 646, 18, 123], [285, 673, 23, 150],
      [408, 665, 17, 120], [1088, 663, 23, 160], [1255, 659, 30, 190],
      [1381, 664, 25, 173]
    ];
    forms.forEach(([x, y, r, h], i) => {
      ctx.fillStyle = i % 2 ? "#101d18" : "#0c1713";
      ctx.beginPath();
      ctx.moveTo(x - r, H);
      ctx.lineTo(x - r * .42, y - h);
      ctx.quadraticCurveTo(x, y - h - 22, x + r * .28, y - h + 5);
      ctx.lineTo(x + r, H);
      ctx.closePath();
      ctx.fill();
    });
  }

  function drawHyphae(time) {
    const lines = [
      [[55, 741], [190, 650], [260, 730], [386, 662]],
      [[386, 662], [480, 595], [543, 707], [692, 626]],
      [[692, 626], [815, 565], [892, 699], [1010, 641]],
      [[1010, 641], [1104, 585], [1220, 687], [1394, 626]],
      [[168, 734], [220, 672], [245, 636], [261, 601]],
      [[567, 711], [599, 657], [606, 627], [623, 599]],
      [[976, 676], [964, 613], [984, 567], [1004, 536]]
    ];
    ctx.lineCap = "round";
    lines.forEach((p, i) => {
      const shimmer = .48 + Math.sin(time * .0012 + i * 1.4) * .13;
      ctx.beginPath();
      ctx.moveTo(p[0][0], p[0][1]);
      ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
      ctx.strokeStyle = `rgba(111,213,163,${shimmer * .15})`;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = `rgba(151,236,190,${shimmer})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      p.forEach(([x, y], index) => {
        if (index === 0 || index === 3) glow(x, y, 24, "94,231,173", .12);
      });
    });
    ctx.lineCap = "butt";
  }

  function drawSignalTargets(time) {
    signalTargets.forEach((target, i) => {
      const beat = reducedMotion ? .5 : (Math.sin(time * .003 + i * 1.8) + 1) / 2;
      const color = target.active ? "174,245,194" : "115,226,172";
      glow(target.x, target.y, target.active ? 32 : 21 + beat * 9, color, target.active ? .23 : .12 + beat * .08);
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.active ? 6 : 5 + beat * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = target.active ? "rgba(190,255,214,.95)" : "rgba(117,229,178,.9)";
      ctx.fill();
      ctx.strokeStyle = target.active ? "rgba(209,255,225,.9)" : "rgba(186,250,211,.72)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.active ? 10 : 9 + beat * 4, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  function drawBridges(time) {
    bridges.forEach((bridge, i) => {
      const shimmer = .08 + (Math.sin(time * .0015 + i) + 1) * .035;
      ctx.save();
      ctx.shadowColor = "rgba(106,234,203,.45)";
      ctx.shadowBlur = 17;
      traceBridge(bridge);
      ctx.fillStyle = `rgba(106,191,174,${shimmer})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(171,244,219,.48)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
      for (let j = 0; j < 5; j++) {
        const x = bridge.x + 18 + j * (bridge.w - 36) / 4;
        const y = bridge.y + 6 + Math.sin(j * 2.2 + time * .002) * 2;
        ctx.fillStyle = `rgba(182,255,225,${.25 + .2 * Math.sin(time * .002 + j)})`;
        ctx.fillRect(x, y, 2, 1);
      }
      if (currentLevel === 4) {
        ctx.save();
        traceBridge(bridge);
        ctx.clip();
        ctx.strokeStyle = `rgba(190,224,255,${.18 + Math.sin(time * .002 + i) * .04})`;
        ctx.lineWidth = 1;
        for (let section = 1; section < 6; section++) {
          const x = bridge.x + bridge.w * section / 6;
          ctx.beginPath();
          ctx.moveTo(x, bridge.y - 2);
          ctx.lineTo(x, bridge.y + bridge.h + 10);
          ctx.stroke();
        }
        ctx.restore();
      }
    });
  }

  function traceBridge(bridge) {
    ctx.beginPath();
    ctx.moveTo(bridge.x, bridge.y);
    ctx.quadraticCurveTo(bridge.x + bridge.w * .48, bridge.y + bridge.h, bridge.x + bridge.w, bridge.y - 3);
    ctx.lineTo(bridge.x + bridge.w - 8, bridge.y + 13);
    ctx.quadraticCurveTo(bridge.x + bridge.w * .48, bridge.y + bridge.h + 9, bridge.x + 7, bridge.y + 14);
    ctx.closePath();
  }

  function drawBridgeStress(time) {
    const targets = currentLevel === 1
      ? [{ bridge: targetBridge, reveal: stressReveal, index: 0 }]
      : bridgeTargets.filter((target) => requiredBridgeTargets.includes(target.index));
    targets.forEach((target) => {
      if (target.reveal <= .01) return;
      const bridge = target.bridge;
      ctx.save();
      ctx.translate(bridge.x, bridge.y);
      ctx.scale(bridge.w / 240, bridge.h / 36);
      ctx.translate(-bridge.x, -bridge.y);
      traceBridge(bridge);
      ctx.clip();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(255,211,136,1)";
      ctx.shadowBlur = 9;
      ctx.strokeStyle = "rgba(255,238,193,1)";
      ctx.lineWidth = 2.8;

      const x = bridge.x;
      const y = bridge.y;
      const lineGroups = [
        [
          [[x + 18, y + 5], [x + 54, y + 13], [x + 78, y + 7], [x + 111, y + 18], [x + 146, y + 9], [x + 191, y + 16]],
          [[x + 78, y + 7], [x + 73, y + 3], [x + 68, y + 2]]
        ],
        [
          [[x + 54, y + 13], [x + 47, y + 17], [x + 43, y + 20]],
          [[x + 111, y + 18], [x + 121, y + 20], [x + 128, y + 22]]
        ],
        [
          [[x + 146, y + 9], [x + 154, y + 5], [x + 177, y + 4]],
          [[x + 146, y + 9], [x + 151, y + 14], [x + 158, y + 16]]
        ]
      ];
      lineGroups.forEach((group, index) => {
        const progress = Math.max(0, Math.min(1, (target.reveal - index * .22) / .42));
        if (progress === 0) return;
        ctx.globalAlpha = progress;
        group.forEach((line) => {
          ctx.beginPath();
          ctx.moveTo(line[0][0], line[0][1]);
          for (let i = 1; i < line.length; i++) ctx.lineTo(line[i][0], line[i][1]);
          ctx.stroke();
        });
      });

      ctx.globalAlpha = target.reveal;
      ctx.strokeStyle = `rgba(255,177,116,${.8 + Math.sin(time * .006) * .12})`;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(x + 33, y + 8);
      ctx.lineTo(x + 57, y + 15);
      ctx.lineTo(x + 79, y + 9);
      ctx.lineTo(x + 107, y + 20);
      ctx.lineTo(x + 135, y + 12);
      ctx.lineTo(x + 167, y + 16);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawAlignmentBeam(time) {
    const targetX = bridgeAimPoint.x;
    const targetY = bridgeAimPoint.y;
    const distance = Math.hypot(targetX - player.x, targetY - player.y);
    const targetAngle = getBridgeDirection();
    const firstAxis = filterAngle * Math.PI / 180;
    const secondAxis = (filterAngle + 180) * Math.PI / 180;
    const firstError = Math.abs(signedAngleDifference(targetAngle, firstAxis));
    const secondError = Math.abs(signedAngleDifference(targetAngle, secondAxis));
    const beamAngle = firstError <= secondError ? firstAxis : secondAxis;
    const endX = player.x + Math.cos(beamAngle) * distance;
    const endY = player.y + Math.sin(beamAngle) * distance;
    const aligned = isFilterAligned();

    ctx.save();
    ctx.lineCap = "round";
    ctx.setLineDash(aligned ? [] : [7, 10]);
    ctx.lineWidth = aligned ? 2 : 1;
    const beam = ctx.createLinearGradient(player.x, player.y, endX, endY);
    beam.addColorStop(0, aligned ? "rgba(255,232,175,.88)" : "rgba(180,226,194,.32)");
    beam.addColorStop(.82, aligned ? "rgba(255,220,150,.58)" : "rgba(180,226,194,.12)");
    beam.addColorStop(1, "rgba(255,232,175,0)");
    ctx.strokeStyle = beam;
    ctx.shadowColor = aligned ? "rgba(255,220,150,.9)" : "transparent";
    ctx.shadowBlur = aligned ? 12 : 0;
    ctx.beginPath();
    ctx.moveTo(player.x, player.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);

    if (aligned) {
      const shimmer = .18 + (Math.sin(time * .004) + 1) * .08;
      glow(targetX, targetY, 42, "255,218,148", shimmer);
      ctx.beginPath();
      ctx.arc(targetX, targetY, 7 + Math.sin(time * .004) * 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,235,185,.88)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHyphaeRoutes(time) {
    const activeLane = getActiveLane().id;
    hyphaRoutes.forEach((route, routeIndex) => {
      const selected = route.id === selectedHyphaRoute;
      const energized = selected && reflectedPath && reflectedPath.reachedJunction;
      const target = route.targetIndex === null ? null : bridgeTargets[route.targetIndex];
      const laneColor = route.lane === "B" ? "126,192,244" : "105,205,158";
      const color = energized && target ? "255,218,147" : energized ? "243,168,133" : selected ? "196,248,223" : laneColor;
      const laneDimmed = currentLevel >= 3 && route.lane && route.lane !== activeLane;
      const alpha = selected ? .98 : (laneDimmed ? .32 : .58 + Math.sin(time * .001 + routeIndex) * .08);

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      const routePath = hyphaRoutePaths.get(route.id);
      ctx.beginPath();
      ctx.moveTo(routePath[0].x, routePath[0].y);
      for (let i = 1; i < routePath.length; i++) ctx.lineTo(routePath[i].x, routePath[i].y);
      ctx.strokeStyle = `rgba(${color},${alpha * .26})`;
      ctx.lineWidth = selected ? 11 : 8;
      ctx.stroke();
      ctx.shadowColor = `rgba(${color},${selected ? .75 : .38})`;
      ctx.shadowBlur = selected ? 10 : 5;
      ctx.strokeStyle = `rgba(${color},${alpha})`;
      ctx.lineWidth = selected ? 3 : 2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      route.points.slice(1).forEach((point, index) => {
        if (index < route.points.length - 2) {
          ctx.beginPath();
          ctx.arc(point.x, point.y, selected ? 3.2 : 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${color},${alpha})`;
          ctx.fill();
        }
      });

      if (target) {
        ctx.font = "9px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = target.activated ? "rgba(171,247,194,.9)" : "rgba(255,230,179,.86)";
        ctx.fillText(target.activated ? `BRIDGE ${String.fromCharCode(65 + target.index)} LIT` : `BRIDGE ${String.fromCharCode(65 + target.index)}`, target.point.x, target.point.y - 18);
      }
      if (currentLevel >= 3 && route.lane && route.targetIndex === (route.lane === "A" ? 0 : 2)) {
        const labelPoint = route.lane === "A" ? route.points[2] : route.points[1];
        ctx.font = "bold 10px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = route.lane === "B" ? "rgba(148,205,255,.92)" : "rgba(157,244,194,.92)";
        ctx.fillText(`LANE ${route.lane}`, labelPoint.x, labelPoint.y + (route.lane === "A" ? 28 : -16));
      }
      ctx.restore();
    });

    const receivers = currentLevel >= 3
      ? [{ receiver: lightReceiver, lane: "A" }, { receiver: laneBReceiver, lane: "B" }]
      : [{ receiver: lightReceiver, lane: null }];
    receivers.forEach(({ receiver, lane }) => {
      const color = lane === "B" ? "126,192,244" : "112,235,180";
      glow(receiver.x, receiver.y, lane === activeLane ? 34 : 24, color, lane === activeLane ? .24 : .1);
      ctx.beginPath();
      ctx.arc(receiver.x, receiver.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = lane === "B" ? "#b9dcff" : "#b9f4d0";
      ctx.fill();
      ctx.font = "9px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = lane === "B" ? "rgba(174,211,247,.82)" : "rgba(206,235,211,.76)";
      ctx.fillText(lane ? `LANE ${lane} JUNCTION` : "HYPHAE JUNCTION", receiver.x, receiver.y + 32);
    });
    ctx.textAlign = "start";
  }

  function getSporeObstaclePosition(obstacle, time) {
    if (obstacle.motion === "crossing") {
      return {
        x: obstacle.x,
        y: obstacle.y + Math.sin(time * obstacle.speed + obstacle.phase) * 46
      };
    }
    const routePath = hyphaRoutePaths.get(obstacle.routeId);
    const cycle = (time * obstacle.speed + obstacle.phase) % 2;
    const progress = cycle <= 1 ? cycle : 2 - cycle;
    const position = progress * (routePath.length - 1);
    const index = Math.floor(position);
    const fraction = position - index;
    const start = routePath[index];
    const end = routePath[Math.min(index + 1, routePath.length - 1)];
    return {
      x: start.x + (end.x - start.x) * fraction,
      y: start.y + (end.y - start.y) * fraction
    };
  }

  function drawSporeObstacles(time) {
    sporeObstacles
      .filter((obstacle) => currentLevel >= 3 || obstacle.id !== "bridge-spores")
      .forEach((obstacle, index) => {
      const hit = reflectedPath && reflectedPath.sporeHit && reflectedPath.sporeHit.id === obstacle.id;
      const position = getSporeObstaclePosition(obstacle, time);
      const pulseAmount = reducedMotion ? .5 : (Math.sin(time * .003 + index * 1.7) + 1) / 2;
      const color = hit ? "255,104,181" : "180,150,214";
      glow(position.x, position.y, hit ? 68 : 38, color, hit ? .42 : .1 + pulseAmount * .06);

      ctx.save();
      ctx.setLineDash(hit ? [] : [4, 6]);
      ctx.beginPath();
      ctx.arc(position.x, position.y, obstacle.radius + (hit ? 2 : pulseAmount * 3), 0, Math.PI * 2);
      ctx.strokeStyle = hit ? "rgba(255,176,220,.94)" : "rgba(198,171,226,.44)";
      ctx.lineWidth = hit ? 2 : 1;
      ctx.stroke();
      ctx.setLineDash([]);

      for (let spore = 0; spore < 7; spore++) {
        const angle = spore * Math.PI * 2 / 7 + time * .00012;
        const orbit = 7 + (spore % 3) * 4;
        const size = 2 + (spore % 2) * .8;
        const x = position.x + Math.cos(angle) * orbit;
        const y = position.y + Math.sin(angle) * orbit;
        ctx.beginPath();
        ctx.arc(x, y, hit ? size + .7 : size, 0, Math.PI * 2);
        ctx.fillStyle = hit ? "rgba(255,218,237,.95)" : "rgba(216,194,238,.76)";
        ctx.fill();
      }

      if (hit) {
        for (let mote = 0; mote < 8; mote++) {
          const angle = mote * Math.PI / 4 + time * .0003;
          const distance = 31 + pulseAmount * 13;
          ctx.beginPath();
          ctx.arc(
            position.x + Math.cos(angle) * distance,
            position.y + Math.sin(angle) * distance,
            1.8 + (mote % 2),
            0,
            Math.PI * 2
          );
          ctx.fillStyle = "rgba(255,179,220,.78)";
          ctx.fill();
        }
      }

      ctx.font = "9px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = hit ? "#ffd0e8" : "rgba(220,204,238,.78)";
      const moving = obstacle.motion !== "static";
      ctx.fillText(hit ? "SPORE BLOCKED" : moving ? "MOVING SPORES" : "DORMANT SPORES", position.x, position.y - 34);
      ctx.restore();
    });
  }

  function getBumperEndpoints(bumper) {
    const tangentX = Math.cos(bumper.angle);
    const tangentY = Math.sin(bumper.angle);
    const halfLength = bumper.length / 2;
    return {
      start: {
        x: bumper.center.x - tangentX * halfLength,
        y: bumper.center.y - tangentY * halfLength
      },
      end: {
        x: bumper.center.x + tangentX * halfLength,
        y: bumper.center.y + tangentY * halfLength
      }
    };
  }

  function drawBumperWalls(time) {
    const activeLane = getActiveLane();
    const systems = currentLevel >= 3
      ? [
        {
          id: "A",
          bumpers: currentLevel >= 4 ? levelFourBumpers : levelThreeBumpers,
          receiver: lightReceiver
        },
        {
          id: "B",
          bumpers: currentLevel >= 4 ? laneBLevelFourBumpers : laneBBumpers,
          receiver: laneBReceiver
        }
      ]
      : [{ id: null, bumpers, receiver: lightReceiver }];
    systems.forEach((system) => {
      const active = system.id === null || system.id === activeLane.id;
      const wallColor = system.id === "B" ? "145,199,255" : "194,255,235";
      system.bumpers.forEach((bumper, index) => {
        const { start, end } = getBumperEndpoints(bumper);
        const normalX = -Math.sin(bumper.angle);
        const normalY = Math.cos(bumper.angle);
        const pulseAmount = .5 + Math.sin(time * .003 + index) * .15;
        const opacity = active ? 1 : .42;

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(start.x + normalX * 7, start.y + normalY * 7);
        ctx.lineTo(end.x + normalX * 7, end.y + normalY * 7);
        ctx.lineTo(end.x - normalX * 7, end.y - normalY * 7);
        ctx.lineTo(start.x - normalX * 7, start.y - normalY * 7);
        ctx.closePath();
        ctx.fillStyle = `rgba(${wallColor},${(.1 + pulseAmount * .06) * opacity})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${wallColor},${.7 * opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.shadowColor = `rgba(${wallColor},${.85 * opacity})`;
        ctx.shadowBlur = (12 + pulseAmount * 7) * opacity;
        ctx.strokeStyle = `rgba(${wallColor},${.95 * opacity})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
        ctx.shadowBlur = 0;
        [start, end].forEach((point) => {
          ctx.beginPath();
          ctx.arc(point.x, point.y, 3, 0, Math.PI * 2);
          ctx.fillStyle = active ? "#d5fff0" : "#b9dcff";
          ctx.fill();
        });
        ctx.font = "8px 'Courier New', monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = active ? "rgba(230,255,243,.86)" : "rgba(185,220,255,.62)";
        ctx.fillText(bumper.label, bumper.center.x, bumper.center.y - 11);
        ctx.restore();
      });

      const junctionLit = reflectedPath && reflectedPath.reachedJunction && reflectedPath.lane === system.id;
      const color = system.id === "B" ? "145,199,255" : "255,210,139";
      glow(system.receiver.x, system.receiver.y, junctionLit ? 52 : 28, color, junctionLit ? .34 : .12);
      ctx.beginPath();
      ctx.arc(system.receiver.x, system.receiver.y, system.receiver.radius, 0, Math.PI * 2);
      ctx.strokeStyle = junctionLit ? `rgba(${color},.95)` : `rgba(${color},.48)`;
      ctx.lineWidth = junctionLit ? 2 : 1;
      ctx.stroke();
    });
  }

  function drawReflectedLight(path, time) {
    if (!path || path.segments.length === 0) return;
    const pathLit = path.bumperHits > 0;
    const laneColor = path.lane === "B" ? "164,218,255" : "255,222,157";
    const dimColor = path.lane === "B" ? "150,197,228" : "173,226,205";
    ctx.save();
    ctx.lineCap = "round";
    path.segments.forEach((segment, index) => {
      const blockedEnd = (path.sporeHit || path.sequenceBlocked) && index === path.segments.length - 1;
      const bright = path.reachedBridge || (pathLit && index > 0);
      const color = blockedEnd ? "255,126,194" : bright ? laneColor : dimColor;
      const gradient = ctx.createLinearGradient(segment.from.x, segment.from.y, segment.to.x, segment.to.y);
      gradient.addColorStop(0, `rgba(${color},${bright || blockedEnd ? .82 : .48})`);
      gradient.addColorStop(1, `rgba(${color},${bright || blockedEnd ? .42 : .16})`);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = bright || blockedEnd ? 2.8 : 1.8;
      ctx.shadowColor = `rgba(${color},${bright || blockedEnd ? .9 : .4})`;
      ctx.shadowBlur = bright || blockedEnd ? 13 : 6;
      ctx.setLineDash(pathLit ? [] : [8, 10]);
      ctx.beginPath();
      ctx.moveTo(segment.from.x, segment.from.y);
      ctx.lineTo(segment.to.x, segment.to.y);
      ctx.stroke();
    });

    path.hitPoints.forEach((point, index) => {
      glow(point.x, point.y, 24, "255,220,150", .32);
      ctx.beginPath();
      ctx.arc(point.x, point.y, 5 + Math.sin(performance.now() * .006 + index) * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = "#fff0bd";
      ctx.fill();
    });
    if (path.sporeHit) {
      const point = path.sporeHit.point;
      glow(point.x, point.y, 34, "255,105,182", .55);
      ctx.beginPath();
      ctx.arc(point.x, point.y, 7 + Math.sin(time * .012) * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd1e7";
      ctx.fill();
    }
    if (path.sequenceBlocked) {
      const point = path.segments[path.segments.length - 1].to;
      glow(point.x, point.y, 34, "255,105,182", .55);
      ctx.beginPath();
      ctx.arc(point.x, point.y, 7 + Math.sin(time * .012) * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = "#ffd1e7";
      ctx.fill();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawMushroom(x, ground, size, tint, time, seed) {
    const palette = [
      { cap: "206,111,172", glow: "223,108,193", stem: "192,188,153" },
      { cap: "93,188,164", glow: "81,230,184", stem: "182,207,167" },
      { cap: "155,144,222", glow: "163,143,242", stem: "186,184,211" }
    ][tint];
    const sway = reducedMotion ? 0 : Math.sin(time * .0015 + seed) * 2;
    const stemH = (30 + (seed % 4) * 7) * size;
    const capW = (27 + (seed % 3) * 8) * size;
    const capH = capW * .47;
    const stemW = 8 * size;
    const top = ground - stemH;
    glow(x, ground - stemH * .68, capW * 2.8, palette.glow, .12 + .04 * Math.sin(time * .002 + seed));
    ctx.fillStyle = `rgba(${palette.stem},.82)`;
    ctx.beginPath();
    ctx.moveTo(x - stemW / 2, ground);
    ctx.quadraticCurveTo(x - stemW * .25, top + capH * .55, x - stemW * .38 + sway, top);
    ctx.lineTo(x + stemW * .38 + sway, top);
    ctx.quadraticCurveTo(x + stemW * .24, top + capH * .55, x + stemW / 2, ground);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - capW, top + capH * .33);
    ctx.quadraticCurveTo(x - capW * .95, top - capH * .45, x + sway, top - capH * .36);
    ctx.quadraticCurveTo(x + capW * .88, top - capH * .4, x + capW, top + capH * .35);
    ctx.quadraticCurveTo(x, top + capH * .65, x - capW, top + capH * .33);
    ctx.fillStyle = `rgba(${palette.cap},.92)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(238,237,211,.5)`;
    ctx.lineWidth = Math.max(1, size);
    ctx.beginPath();
    ctx.moveTo(x - capW * .78, top + capH * .31);
    ctx.quadraticCurveTo(x, top + capH * .66, x + capW * .78, top + capH * .31);
    ctx.stroke();
    for (let dot = 0; dot < 3; dot++) {
      const dx = x + (dot - 1) * capW * .4;
      ctx.fillStyle = "rgba(245,248,220,.72)";
      ctx.beginPath();
      ctx.arc(dx, top + capH * (.05 + (dot % 2) * .08), 1.25 * size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMushroomGroup(mushroomGroup, index, time) {
    const count = index < 6 ? 3 : 2;
    for (let j = 0; j < count; j++) {
      const x = mushroomGroup.x + (j - (count - 1) / 2) * 24 * mushroomGroup.s;
      drawMushroom(
        x,
        mushroomGroup.y + (j % 2) * 4,
        mushroomGroup.s * (j === 1 ? .75 : 1),
        (mushroomGroup.tint + j) % 3,
        time,
        index * 4 + j
      );
    }
  }

  function drawMushrooms(time) {
    mushroomGroups.forEach((group, index) => drawMushroomGroup(group, index, time));
    if (currentLevel === 4) {
      finalGroveMushrooms.forEach((group, index) => {
        drawMushroomGroup(group, mushroomGroups.length + index, time);
      });
    }
  }

  function drawForeground() {
    const ground = ctx.createLinearGradient(0, 705, 0, H);
    ground.addColorStop(0, "#101c16");
    ground.addColorStop(.26, "#0b1511");
    ground.addColorStop(1, "#060d0b");
    ctx.fillStyle = ground;
    ctx.beginPath();
    ctx.moveTo(0, 746);
    ctx.bezierCurveTo(155, 695, 252, 767, 394, 723);
    ctx.bezierCurveTo(550, 675, 667, 744, 815, 712);
    ctx.bezierCurveTo(971, 681, 1085, 750, 1200, 708);
    ctx.bezierCurveTo(1317, 670, 1370, 711, 1440, 690);
    ctx.lineTo(1440, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(131,177,137,.16)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 746);
    ctx.bezierCurveTo(155, 695, 252, 767, 394, 723);
    ctx.bezierCurveTo(550, 675, 667, 744, 815, 712);
    ctx.bezierCurveTo(971, 681, 1085, 750, 1200, 708);
    ctx.bezierCurveTo(1317, 670, 1370, 711, 1440, 690);
    ctx.stroke();

    for (let i = 0; i < 38; i++) {
      const x = (i * 113 + 27) % W;
      const y = 742 + (i * 47) % 150;
      ctx.strokeStyle = `rgba(120,158,121,${.12 + (i % 3) * .04})`;
      ctx.lineWidth = i % 4 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 8, y - 9, x + (i % 2 ? 15 : -12), y - 17 - i % 12);
      ctx.stroke();
    }
  }

  function drawSporeDust(time) {
    spores.forEach((spore, i) => {
      const float = reducedMotion ? 0 : Math.sin(time * .001 * spore.speed + spore.phase) * 13;
      const x = (spore.x + (reducedMotion ? 0 : time * spore.speed * .7)) % W;
      const y = (spore.y + float + H) % H;
      const alpha = .18 + (Math.sin(time * .001 + spore.phase) + 1) * .17;
      ctx.fillStyle = `rgba(${i % 3 === 0 ? "189,236,198" : "160,213,188"},${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, spore.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawPlayer(time) {
    const bob = reducedMotion ? 0 : Math.sin(time * .006) * 2;
    const x = player.x;
    const y = player.y + bob;
    glow(x, y + 2, pulse > 0 ? 96 : 56, "129,239,188", pulse > 0 ? .28 : .13);
    if (pulse > 0) {
      ctx.beginPath();
      ctx.arc(x, y, 19 + (1 - pulse) * 72, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(171,255,210,${pulse * .58})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(11,26,22,.86)";
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(185,255,217,.88)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = "#b8ffdb";
    ctx.beginPath();
    ctx.arc(x + player.facing * 1.5, y - 3, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(211,255,229,.8)";
    ctx.beginPath();
    ctx.arc(x - 2, y - 10, 1.7, 0, Math.PI * 2);
    ctx.fill();

    const nearbyTarget = currentLevel === 1 ? nearestTarget(145) : null;
    if (nearbyTarget) {
      const label = nearbyTarget.target.active ? "SIGNAL CONNECTED" : "E  CONNECT";
      ctx.font = "11px 'Courier New', monospace";
      const labelWidth = ctx.measureText(label).width + 20;
      const labelX = nearbyTarget.target.x - labelWidth / 2;
      const labelY = nearbyTarget.target.y - 30;
      ctx.fillStyle = "rgba(6,16,13,.86)";
      ctx.fillRect(labelX, labelY - 12, labelWidth, 22);
      ctx.strokeStyle = "rgba(175,235,197,.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(labelX, labelY - 12, labelWidth, 22);
      ctx.fillStyle = nearbyTarget.target.active ? "#baffd3" : "#e2f2df";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, nearbyTarget.target.x, labelY - 1);
      ctx.textAlign = "start";
      ctx.textBaseline = "alphabetic";
    }

    if (notificationTime > 0) {
      ctx.font = "11px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(218,255,230,${Math.min(1, notificationTime)})`;
      ctx.fillText(notification, x, y - 34);
      ctx.textAlign = "start";
    }
  }

  function nearestTarget(maxDistance) {
    let nearest = null;
    for (const target of signalTargets) {
      const distance = Math.hypot(target.x - player.x, target.y - player.y);
      if (distance <= maxDistance && (!nearest || distance < nearest.distance)) {
        nearest = { target, distance };
      }
    }
    return nearest;
  }

  function connectSignal() {
    if (currentLevel !== 1) return;
    const nearby = nearestTarget(72);
    if (!nearby) {
      interactionStatus.textContent = "Move closer to a glowing signal node to connect.";
      return;
    }
    if (!isFilterAligned()) {
      interactionStatus.textContent = `Aim the light at the transparent bridge. Its current bearing is ${Math.round(getFilterBearing()) % 180} degrees.`;
      notification = "ALIGN LIGHT TO BRIDGE";
      notificationTime = 1.4;
      return;
    }
    if (nearby.target.active) {
      interactionStatus.textContent = `${nearby.target.name} is already connected.`;
      return;
    }

    nearby.target.active = true;
    pulse = 1;
    notification = "SIGNAL CONNECTED";
    notificationTime = 1.4;
    const connected = signalTargets.filter((target) => target.active).length;
    interactionStatus.textContent = connected === signalTargets.length
      ? "All three signal nodes connected. Level 1 objective complete."
      : `${nearby.target.name} connected. ${connected} of ${signalTargets.length} signal nodes found.`;
  }

  function getHighlightedStressLineCount() {
    return stressLineThresholds.filter((threshold) => stressReveal >= threshold).length;
  }

  function getRequiredChallengeProgressCount() {
    return currentLevel === 4
      ? requiredBridgeTargets.length * stressLineThresholds.length
      : requiredBridgeTargets.length;
  }

  function getChallengeProgressCount() {
    if (currentLevel === 4) {
      return bridgeTargets
        .filter((target) => requiredBridgeTargets.includes(target.index))
        .reduce((count, target) => count + stressLineThresholds.filter((threshold) => target.reveal >= threshold).length, 0);
    }
    return bridgeTargets.filter((target) => requiredBridgeTargets.includes(target.index) && target.activated).length;
  }

  function getTotalRunScore() {
    return Array.from(levelScores.values()).reduce((total, score) => total + score, 0);
  }

  function formatClock(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  function getFinalPerformance(timeRemaining) {
    if (
      timeRemaining >= Math.ceil(challengeDurationSeconds * .5) &&
      attemptsRemaining === maximumAttempts &&
      alignmentAttemptsRemaining >= Math.ceil(maximumAlignmentAttempts * .75)
    ) return "MYCELIUM MASTER";
    if (
      timeRemaining >= Math.ceil(challengeDurationSeconds * .2) &&
      attemptsRemaining > 0 &&
      alignmentAttemptsRemaining > 0
    ) return "GROVE GUARDIAN";
    return "FIELD SURVIVOR";
  }

  function updateStressProgress(time) {
    const highlighted = getHighlightedStressLineCount();
    const count = String(highlighted).padStart(2, "0");
    if (objectiveProgressOutput.textContent !== count) objectiveProgressOutput.textContent = count;

    if (!levelComplete && highlighted === requiredStressLineCount) completeLevel(time);
  }

  function updateChallengeProgress(time, dt) {
    if (reflectedPath && reflectedPath.bridgeTargetIndex !== null && reflectedPath.bridgeTargetIndex !== undefined) {
      const target = bridgeTargets[reflectedPath.bridgeTargetIndex];
      if (target && requiredBridgeTargets.includes(target.index) && reflectedPath.reachedBridge) {
        target.reveal = Math.min(1, target.reveal + dt * 1.8);
        if (target.reveal >= .86) target.activated = true;
      }
    }
    const progress = getChallengeProgressCount();
    const count = String(progress).padStart(2, "0");
    if (objectiveProgressOutput.textContent !== count) objectiveProgressOutput.textContent = count;
    if (!levelComplete && requiredBridgeTargets.length > 0 && progress === getRequiredChallengeProgressCount()) completeLevel(time);
  }

  function updateChallengeTimer(time) {
    if (currentLevel < 2 || levelComplete || levelStartedAt === null) return;

    const remainingMilliseconds = Math.max(0, challengeDurationSeconds * 1000 - (time - levelStartedAt));
    const remainingSeconds = Math.ceil(remainingMilliseconds / 1000);
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    const display = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    if (challengeCountdownOutput.textContent !== display) challengeCountdownOutput.textContent = display;
    polariscope.classList.toggle("is-low-time", remainingSeconds <= 10);

    if (lastChallengeSecond > 10 && remainingSeconds <= 10) {
      interactionStatus.textContent = currentLevel === 4
        ? `${remainingSeconds} seconds remain. Reveal every required stress-line group before time runs out.`
        : `${remainingSeconds} seconds remain. Complete every bridge route before time runs out.`;
    }
    lastChallengeSecond = remainingSeconds;
    if (remainingMilliseconds === 0) failLevel("time");
  }

  function completeLevel(time) {
    levelComplete = true;
    levelFailed = false;
    keys.clear();
    player.vx = 0;
    player.vy = 0;
    const elapsedSeconds = Math.max(0, (time - levelStartedAt) / 1000);
    const challenge = currentLevel >= 2;
    const timeBonus = challenge
      ? Math.round(500 * Math.max(0, 1 - elapsedSeconds / challengeDurationSeconds))
      : Math.max(0, 500 - Math.floor(elapsedSeconds * 25));
    const accuracyBonus = challenge && maximumAttempts > 0
      ? Math.round(500 * Math.max(0, attemptsRemaining) / maximumAttempts)
      : 0;
    const alignmentBonus = challenge
      ? Math.round(300 * getLightAlignmentPrecision())
      : 0;
    const objectiveCount = challenge
      ? getChallengeProgressCount()
      : requiredStressLineCount;
    const objectiveLabel = currentLevel === 4 ? "STRESS LINES" : challenge ? "BRIDGES LIT" : "STRESS LINES";
    const score = challenge
      ? 1400 + currentLevel * 100 + objectiveCount * 250 + timeBonus + accuracyBonus + alignmentBonus
      : 1000 + objectiveCount * 250 + timeBonus;
    levelScores.set(currentLevel, Math.max(levelScores.get(currentLevel) || 0, score));
    completedLevels.add(currentLevel);
    const totalRunScore = getTotalRunScore();
    const finalVictory = currentLevel === 4;
    const timeRemaining = Math.max(0, Math.ceil(challengeDurationSeconds - elapsedSeconds));
    const scoreBreakdown = challenge
      ? ` Score bonuses: accuracy ${accuracyBonus}, time ${timeBonus}, alignment ${alignmentBonus}.`
      : "";

    completionKickerOutput.textContent = finalVictory
      ? "MYCELIUM POLARISCOPE / FINAL VICTORY"
      : `FIELD TRAINING / LEVEL 0${currentLevel}`;
    completionTitleOutput.textContent = finalVictory ? "FINAL VICTORY" : `LEVEL ${currentLevel} COMPLETE`;
    completionCopyOutput.textContent = currentLevel === 4
      ? `All ${objectiveCount} stress-line groups are fully revealed across ${requiredBridgeTargets.length} transparent bridges. Every route is mapped; you have mastered the Mycelium Polariscope.${scoreBreakdown}`
      : challenge
        ? `All ${objectiveCount} required transparent bridge targets are lit. ${currentLevel === 3 ? "Level 4 unlocked." : "The next level is unlocked."}${scoreBreakdown}`
        : "All required stress lines are revealed. The bridge is mapped.";
    completionStatLabelOutput.textContent = objectiveLabel;
    completionScoreLabelOutput.textContent = finalVictory ? "TOTAL CAMPAIGN SCORE" : "LEVEL SCORE";
    completionScoreOutput.textContent = (finalVictory ? totalRunScore : score).toLocaleString("en-US");
    completionTimeOutput.textContent = finalVictory
      ? `${elapsedSeconds.toFixed(1)} SEC ELAPSED`
      : `${elapsedSeconds.toFixed(1)} SEC`;
    completionLinesOutput.textContent = `${String(objectiveCount).padStart(2, "0")} / ${String(objectiveCount).padStart(2, "0")}`;
    victoryLevelsCompletedOutput.textContent = `${String(completedLevels.size).padStart(2, "0")} / 04`;
    victoryTimeRemainingOutput.textContent = formatClock(timeRemaining);
    victoryPerformanceOutput.textContent = getFinalPerformance(timeRemaining);
    victoryPerformanceDetailOutput.textContent =
      `${attemptsRemaining}/${maximumAttempts} route attempts · ${alignmentAttemptsRemaining} filter turns left`;
    victorySummary.hidden = !finalVictory;
    victoryActions.hidden = !finalVictory;
    nextLevelButton.hidden = finalVictory;
    nextLevelLabel.textContent = "NEXT LEVEL";
    routePicker.hidden = true;
    challengeTimer.hidden = true;
    challengeAttempts.hidden = true;
    alignmentAttempts.hidden = true;
    polariscope.classList.remove("is-low-time");
    completionCard.classList.remove("is-failed");
    completionCard.classList.toggle("is-victory", finalVictory);
    completionPanel.hidden = false;
    interactionStatus.textContent = currentLevel === 4
      ? `All four levels complete. Final score: ${score}.`
      : `Level ${currentLevel} complete. All ${objectiveCount} required bridge targets highlighted. Score: ${score}.`;
    if (currentLevel !== 4) nextLevelButton.focus();
  }

  function failLevel(reason) {
    if (currentLevel < 2 || levelComplete) return;
    levelComplete = true;
    levelFailed = true;
    keys.clear();
    player.vx = 0;
    player.vy = 0;
    const progress = getChallengeProgressCount();

    challengeTimer.hidden = true;
    challengeAttempts.hidden = true;
    alignmentAttempts.hidden = true;
    polariscope.classList.remove("is-low-time");
    routePicker.hidden = true;
    completionKickerOutput.textContent = `CHALLENGE FAILED / LEVEL 0${currentLevel}`;
    completionTitleOutput.textContent = reason === "attempts"
      ? "ATTEMPTS USED"
      : reason === "alignment" ? "FILTER TURNS USED" : "TIME'S UP";
    completionCopyOutput.textContent = reason === "attempts"
      ? `No route attempts remain. Retry Level ${currentLevel} and avoid the spore dead ends.`
      : reason === "alignment"
        ? `No filter turns remain to complete the ordered alignment. Retry Level ${currentLevel} and plan each rotation before moving the light.`
        : currentLevel === 4
          ? "The countdown expired before every required stress-line group was revealed. Retry Level 4 to try again."
          : `The countdown expired before all bridges were lit. Retry Level ${currentLevel} to try again.`;
    completionStatLabelOutput.textContent = currentLevel === 4 ? "STRESS LINES" : "BRIDGES LIT";
    completionScoreLabelOutput.textContent = "LEVEL SCORE";
    completionScoreOutput.textContent = "0";
    completionTimeOutput.textContent = reason === "time"
      ? "00:00 LEFT"
      : `${challengeCountdownOutput.textContent} LEFT`;
    completionLinesOutput.textContent = `${String(progress).padStart(2, "0")} / ${String(getRequiredChallengeProgressCount()).padStart(2, "0")}`;
    nextLevelButton.hidden = false;
    nextLevelLabel.textContent = `RETRY LEVEL 0${currentLevel}`;
    nextLevelStatus.textContent = "";
    completionCard.classList.add("is-failed");
    completionCard.classList.remove("is-victory");
    victorySummary.hidden = true;
    victoryActions.hidden = true;
    completionPanel.hidden = false;
    interactionStatus.textContent = reason === "attempts"
      ? `All route attempts used in Level ${currentLevel}. Retry the level.`
      : reason === "alignment"
        ? `All filter turns used in Level ${currentLevel}. Retry and plan the filter sequence.`
        : currentLevel === 4
          ? "Time expired before all required stress-line groups were revealed in Level 4. Retry the level."
          : `Time expired before all bridge targets were lit in Level ${currentLevel}. Retry the level.`;
    nextLevelButton.focus();
  }

  function getBridgeDirection() {
    return Math.atan2(bridgeAimPoint.y - player.y, bridgeAimPoint.x - player.x);
  }

  function getBumperBearing(laneId) {
    let laneBumpers = getActiveLane().bumpers;
    if (laneId === "A") {
      laneBumpers = currentLevel >= 4 ? levelFourBumpers : levelThreeBumpers;
    } else if (laneId === "B") {
      laneBumpers = currentLevel >= 4 ? laneBLevelFourBumpers : laneBBumpers;
    }
    const firstBumperCenter = laneBumpers[0].center;
    const bearing = Math.atan2(firstBumperCenter.y - player.y, firstBumperCenter.x - player.x) * 180 / Math.PI;
    return ((bearing % 180) + 180) % 180;
  }

  function getFilterBearing() {
    const activeLane = getActiveLane();
    const bearing = currentLevel >= 2
      ? getBumperBearing(activeLane.id)
      : getBridgeDirection() * 180 / Math.PI;
    return ((bearing % 180) + 180) % 180;
  }

  function signedAngleDifference(target, angle) {
    const fullTurn = Math.PI * 2;
    return ((target - angle + Math.PI) % fullTurn + fullTurn) % fullTurn - Math.PI;
  }

  function getLaneFilterBearing(laneId) {
    return getBumperBearing(laneId);
  }

  function isLaneFilterAligned(laneId) {
    const difference = ((laneFilterAngles[laneId] - getLaneFilterBearing(laneId) + 90) % 180 + 180) % 180 - 90;
    return Math.abs(difference) <= alignmentTolerance;
  }

  function getLightAlignmentPrecision() {
    const alignments = currentLevel >= 3
      ? [
        { angle: laneFilterAngles.A, bearing: getLaneFilterBearing("A") },
        { angle: laneFilterAngles.B, bearing: getLaneFilterBearing("B") }
      ]
      : [{ angle: filterAngle, bearing: getFilterBearing() }];
    const precisionTotal = alignments.reduce((total, alignment) => {
      const difference = ((alignment.angle - alignment.bearing + 90) % 180 + 180) % 180 - 90;
      return total + Math.max(0, 1 - Math.abs(difference) / (alignmentTolerance * 2));
    }, 0);
    return precisionTotal / alignments.length;
  }

  function areLaneFiltersAligned() {
    return isLaneFilterAligned("A") && isLaneFilterAligned("B");
  }

  function areRequiredLaneFiltersAligned() {
    return areLaneFiltersAligned() && (currentLevel !== 4 || finalFilterSequenceStage === 2);
  }

  function isFilterAligned() {
    if (currentLevel >= 3) return areLaneFiltersAligned();
    const difference = ((filterAngle - getFilterBearing() + 90) % 180 + 180) % 180 - 90;
    return Math.abs(difference) <= alignmentTolerance;
  }

  function updateLaneFilterDisplays() {
    const activeLane = getActiveLane().id;
    const laneBLocked = currentLevel === 4 && finalFilterSequenceStage === 0;
    ["A", "B"].forEach((laneId) => {
      const angle = laneFilterAngles[laneId];
      const angleText = `${String(angle).padStart(3, "0")}°`;
      const bearingText = `${String(Math.round(getLaneFilterBearing(laneId)) % 180).padStart(3, "0")}°`;
      laneFilterAngleOutputs[laneId].textContent = angleText;
      laneFilterBearingOutputs[laneId].textContent = bearingText;
      laneFilterAssemblies[laneId].style.setProperty("--lane-filter-angle", `${angle}deg`);
      laneFilterCards[laneId].classList.toggle("is-active", activeLane === laneId);
      laneFilterCards[laneId].classList.toggle("is-aligned", isLaneFilterAligned(laneId));
      laneFilterCards[laneId].classList.toggle("is-locked", laneId === "B" && laneBLocked);
    });
    laneFilterRotateButtons.forEach((button) => {
      const locked = laneBLocked && button.dataset.lane === "B";
      if (button.disabled !== locked) button.disabled = locked;
      const title = locked ? "Align Lane A first to unlock Lane B." : "";
      if (button.title !== title) button.title = title;
    });
  }

  function crossProduct(a, b) {
    return a.x * b.y - a.y * b.x;
  }

  function intersectRaySegment(origin, direction, start, end) {
    const edge = { x: end.x - start.x, y: end.y - start.y };
    const offset = { x: start.x - origin.x, y: start.y - origin.y };
    const denominator = crossProduct(direction, edge);
    if (Math.abs(denominator) < 1e-8) return null;

    const distance = crossProduct(offset, edge) / denominator;
    const segmentPosition = crossProduct(offset, direction) / denominator;
    if (distance <= .05 || segmentPosition < 0 || segmentPosition > 1) return null;
    return {
      distance,
      point: {
        x: origin.x + direction.x * distance,
        y: origin.y + direction.y * distance
      }
    };
  }

  function intersectRayCircle(origin, direction, circle) {
    const offset = { x: origin.x - circle.x, y: origin.y - circle.y };
    const b = 2 * (offset.x * direction.x + offset.y * direction.y);
    const c = offset.x * offset.x + offset.y * offset.y - circle.radius * circle.radius;
    const discriminant = b * b - 4 * c;
    if (discriminant < 0) return null;
    const distance = (-b - Math.sqrt(discriminant)) / 2;
    if (distance > .05) return distance;
    const farDistance = (-b + Math.sqrt(discriminant)) / 2;
    return farDistance > .05 ? farDistance : null;
  }

  function intersectSegmentCircle(start, end, circle) {
    const direction = { x: end.x - start.x, y: end.y - start.y };
    const offset = { x: start.x - circle.x, y: start.y - circle.y };
    const a = direction.x * direction.x + direction.y * direction.y;
    if (a === 0) return null;

    const c = offset.x * offset.x + offset.y * offset.y - circle.radius * circle.radius;
    if (c <= 0) return { x: start.x, y: start.y };
    const b = 2 * (offset.x * direction.x + offset.y * direction.y);
    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return null;

    const position = (-b - Math.sqrt(discriminant)) / (2 * a);
    if (position < 0 || position > 1) return null;
    return {
      x: start.x + direction.x * position,
      y: start.y + direction.y * position
    };
  }

  function traceReflectedRay(time) {
    const activeLane = getActiveLane();
    const activeBumpers = activeLane.bumpers;
    const activeFilterAngle = currentLevel >= 3 ? laneFilterAngles[activeLane.id] : filterAngle;
    const axisAngle = activeFilterAngle * Math.PI / 180;
    let direction = { x: Math.cos(axisAngle), y: Math.sin(axisAngle) };
    const firstBumperCenter = activeBumpers[0].center;
    const toFirstBumper = { x: firstBumperCenter.x - player.x, y: firstBumperCenter.y - player.y };
    if (direction.x * toFirstBumper.x + direction.y * toFirstBumper.y < 0) {
      direction = { x: -direction.x, y: -direction.y };
    }

    if (currentLevel >= 3 && !areRequiredLaneFiltersAligned()) {
      const distance = Math.hypot(toFirstBumper.x, toFirstBumper.y);
      return {
        segments: [{
          from: { x: player.x, y: player.y },
          to: { x: player.x + direction.x * distance, y: player.y + direction.y * distance }
        }],
        hitPoints: [],
        bumperHits: 0,
        bumperTotal: activeBumpers.length,
        reachedJunction: false,
        reachedBridge: false,
        bridgeTargetIndex: null,
        lane: activeLane.id,
        sporeHit: null,
        sequenceBlocked: false
      };
    }

    let origin = { x: player.x, y: player.y };
    let reachedJunction = false;
    let sequenceBlocked = false;
    const segments = [];
    const hitPoints = [];
    const hitBumpers = new Set();

    for (let bounce = 0; bounce <= activeBumpers.length; bounce++) {
      let nearestHit = null;
      activeBumpers.forEach((bumper, index) => {
        if (currentLevel < 4 && hitBumpers.has(index)) return;
        const { start, end } = getBumperEndpoints(bumper);
        const intersection = intersectRaySegment(origin, direction, start, end);
        if (intersection && (!nearestHit || intersection.distance < nearestHit.distance)) {
          nearestHit = { ...intersection, bumper, index };
        }
      });

      const junctionDistance = intersectRayCircle(origin, direction, activeLane.receiver);
      if (junctionDistance !== null && (!nearestHit || junctionDistance < nearestHit.distance)) {
        const point = {
          x: origin.x + direction.x * junctionDistance,
          y: origin.y + direction.y * junctionDistance
        };
        segments.push({ from: origin, to: point });
        reachedJunction = true;
        break;
      }

      if (!nearestHit) {
        segments.push({
          from: origin,
          to: {
            x: origin.x + direction.x * 1500,
            y: origin.y + direction.y * 1500
          }
        });
        break;
      }

      segments.push({ from: origin, to: nearestHit.point });
      hitPoints.push(nearestHit.point);
      if (currentLevel >= 4 && nearestHit.index !== hitBumpers.size) {
        sequenceBlocked = true;
        break;
      }
      hitBumpers.add(nearestHit.index);
      const tangent = {
        x: Math.cos(nearestHit.bumper.angle),
        y: Math.sin(nearestHit.bumper.angle)
      };
      const normal = { x: -tangent.y, y: tangent.x };
      const projection = direction.x * normal.x + direction.y * normal.y;
      direction = {
        x: direction.x - 2 * projection * normal.x,
        y: direction.y - 2 * projection * normal.y
      };
      origin = {
        x: nearestHit.point.x + direction.x * .1,
        y: nearestHit.point.y + direction.y * .1
      };
    }

    let reachedBridge = false;
    let bridgeTargetIndex = null;
    let sporeHit = null;
    if (reachedJunction && hitBumpers.size === activeBumpers.length && selectedHyphaRoute) {
      const route = hyphaRoutes.find((candidate) => candidate.id === selectedHyphaRoute);
      if (route) {
        const lastSegment = segments[segments.length - 1];
        segments.push({ from: lastSegment.to, to: route.points[0] });
        const obstacle = sporeObstacles.find((candidate) => (
          candidate.routeId === route.id && (currentLevel >= 3 || candidate.id !== "bridge-spores")
        ));
        const routePath = hyphaRoutePaths.get(route.id);
        for (let i = 1; i < routePath.length; i++) {
          const from = routePath[i - 1];
          const to = routePath[i];
          const position = obstacle && getSporeObstaclePosition(obstacle, time);
          const collision = obstacle && intersectSegmentCircle(from, to, { ...obstacle, ...position });
          if (collision) {
            segments.push({ from, to: collision });
            sporeHit = { ...obstacle, ...position, point: collision };
            break;
          }
          segments.push({ from, to });
        }
        reachedBridge = route.targetIndex !== null && !sporeHit;
        bridgeTargetIndex = reachedBridge ? route.targetIndex : null;
      }
    }

    return {
      segments,
      hitPoints,
      bumperHits: hitBumpers.size,
      bumperTotal: activeBumpers.length,
      reachedJunction,
      reachedBridge,
      bridgeTargetIndex,
      lane: activeLane.id,
      sporeHit,
      sequenceBlocked
    };
  }

  function selectHyphaRoute(routeId) {
    if (currentLevel < 2 || levelComplete) return;
    if (selectedHyphaRoute === routeId) return;
    selectedHyphaRoute = routeId;
    attemptCountedRoute = null;
    routeButtons.forEach((button) => {
      const selected = button.dataset.route === routeId;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    updatePolariscope();
  }

  function updatePolariscope(time = performance.now()) {
    const activeLane = getActiveLane();
    const bearing = getFilterBearing();
    const activeFilterAngle = currentLevel >= 3 ? laneFilterAngles[activeLane.id] : filterAngle;
    const displayedBearing = `${String(Math.round(bearing) % 180).padStart(3, "0")}°`;
    if (bridgeBearingOutput.textContent !== displayedBearing) bridgeBearingOutput.textContent = displayedBearing;
    if (currentLevel >= 3) updateLaneFilterDisplays();
    scopeTargetLabel.textContent = currentLevel >= 3
      ? `LANE ${activeLane.id} · B1`
      : currentLevel >= 2 ? "BUMPER 01" : "BRIDGE";
    scopeFace.style.setProperty("--bearing-angle", `${bearing}deg`);
    filterAssembly.style.setProperty("--filter-angle", `${activeFilterAngle}deg`);
    filterAngleOutput.textContent = `${String(activeFilterAngle).padStart(3, "0")}°`;

    if (currentLevel >= 2) {
      reflectedPath = traceReflectedRay(time);
      const reflectionTotal = reflectedPath.bumperTotal;
      const sporeHitId = reflectedPath.sporeHit ? reflectedPath.sporeHit.id : null;
      if (sporeHitId && sporeHitId !== lastSporeHitId) {
        notification = "SPORE DEAD END";
        notificationTime = 1.5;
      }
      lastSporeHitId = sporeHitId;
      if (sporeHitId && selectedHyphaRoute && attemptCountedRoute !== selectedHyphaRoute) {
        attemptCountedRoute = selectedHyphaRoute;
        attemptsRemaining = Math.max(0, attemptsRemaining - 1);
        attemptsRemainingOutput.textContent = String(attemptsRemaining).padStart(2, "0");
        interactionStatus.textContent = `Moving spores blocked that pathway. ${attemptsRemaining} route attempts remain.`;
        if (attemptsRemaining === 0) {
          failLevel("attempts");
          return reflectedPath;
        }
      }
      let status;
      let message;
      if (currentLevel === 4 && finalFilterSequenceStage === 0) {
        status = "FILTER 01 / LANE A";
        message = "Align Lane A first. Lane B filter controls unlock after the first array is aligned.";
      } else if (currentLevel === 4 && finalFilterSequenceStage === 1 && !isLaneFilterAligned("A")) {
        status = "REALIGN LANE A";
        message = "Lane A is out of alignment. Realign it before continuing to Lane B.";
      } else if (currentLevel === 4 && finalFilterSequenceStage === 1) {
        status = "FILTER 02 / LANE B";
        message = "Lane A is aligned. Rotate Lane B to its bearing to complete the ordered filter sequence.";
      } else if (currentLevel >= 3 && !areLaneFiltersAligned()) {
        const misalignedLanes = ["A", "B"].filter((laneId) => !isLaneFilterAligned(laneId));
        status = "ALIGN BOTH ARRAYS";
        message = `Align Lane ${misalignedLanes.join(" and Lane ")} filters to their bumper bearings before routing light.`;
      } else if (reflectedPath.sequenceBlocked) {
        status = "SEQUENCE BLOCKED";
        message = "Light struck a bumper out of order. Restart the ray at bumper 01 and follow the numbered walls.";
      } else if (reflectedPath.sporeHit) {
        const blockedRoute = hyphaRoutes.find((route) => route.id === selectedHyphaRoute);
        status = "SPORE BLOCKED";
        message = blockedRoute && blockedRoute.targetIndex === null
          ? "Moving spores seal this dead-end pathway. Select a bridge route instead."
          : "Moving spores cross this pathway. Wait for a clear window or choose another route.";
      } else if (reflectedPath.reachedBridge) {
        const target = bridgeTargets[reflectedPath.bridgeTargetIndex];
        status = target.activated ? "TARGET COMPLETE" : "BRIDGE LIT";
        message = target.activated
          ? `Bridge ${String.fromCharCode(65 + target.index)} is already mapped. Select another bridge target.`
          : `Light has followed the selected hyphae pathway to bridge ${String.fromCharCode(65 + target.index)}.`;
      } else if (reflectedPath.reachedJunction && reflectedPath.bumperHits === reflectionTotal) {
        status = selectedHyphaRoute ? "WRONG ROUTE" : "CHOOSE A ROUTE";
        message = selectedHyphaRoute
          ? "That hyphae branch leads away from the bridge. Select another route."
          : "The light reached the hyphae junction. Choose the branch that leads to the transparent bridge.";
      } else if (reflectedPath.reachedJunction) {
        status = "MORE REFLECTIONS";
        message = `The light reached Lane ${reflectedPath.lane || "A"}'s junction after ${reflectedPath.bumperHits} of ${reflectionTotal} bumper reflections. Redirect it through every wall.`;
      } else if (reflectedPath.bumperHits > 0) {
        status = `REFLECTION ${reflectedPath.bumperHits}/${reflectionTotal}`;
        message = `Light reflected from ${reflectedPath.bumperHits} of ${reflectionTotal} bumpers in Lane ${reflectedPath.lane || "A"}. Keep aligning the ray toward its junction.`;
      } else {
        status = `REFLECTION 0/${reflectionTotal}`;
        message = `Rotate the filters toward Lane ${activeLane.id || "A"} bumper 01 at ${Math.round(bearing) % 180} degrees.`;
      }
      const stateKey = `${status}:${reflectedPath.lane}:${reflectedPath.bumperHits}:${selectedHyphaRoute || "none"}`;
      polariscope.classList.toggle("is-aligned", reflectedPath.reachedBridge);
      if (scopeState.textContent !== status) scopeState.textContent = status;
      if (lastAlignment !== stateKey) {
        interactionStatus.textContent = message;
        lastAlignment = stateKey;
      }
      return reflectedPath;
    }

    const aligned = isFilterAligned();
    polariscope.classList.toggle("is-aligned", aligned);
    const status = aligned ? "STRESS LINES REVEALED" : "ROTATE TO BRIDGE";
    if (scopeState.textContent !== status) scopeState.textContent = status;
    if (aligned !== lastAlignment) {
      interactionStatus.textContent = aligned
        ? "Light aligned with the transparent bridge. Hidden stress lines revealed."
        : "Filters misaligned. Rotate the cross-filters to direct light toward the bridge.";
      lastAlignment = aligned;
    }
    return aligned;
  }

  function rotateFilters(direction, laneId) {
    if (currentLevel >= 3) {
      const targetLane = laneId || getActiveLane().id || "A";
      if (currentLevel === 4 && targetLane === "B" && finalFilterSequenceStage === 0) {
        interactionStatus.textContent = "Align Lane A first. Lane B filters are locked until then.";
        notification = "ALIGN LANE A FIRST";
        notificationTime = 1.2;
        return;
      }
      if (currentLevel === 4 && alignmentAttemptsRemaining === 0) {
        interactionStatus.textContent = "No filter turns remain. Complete the light path with the current alignment.";
        notification = "FILTER TURNS USED";
        notificationTime = 1.2;
        return;
      }
      if (currentLevel === 4) {
        alignmentAttemptsRemaining--;
        alignmentAttemptsRemainingOutput.textContent = String(alignmentAttemptsRemaining).padStart(2, "0");
      }
      laneFilterAngles[targetLane] = (laneFilterAngles[targetLane] + direction * filterRotationStep + 360) % 360;
      filterAngle = laneFilterAngles[targetLane];
      if (currentLevel === 4 && finalFilterSequenceStage === 0 && targetLane === "A" && isLaneFilterAligned("A")) {
        finalFilterSequenceStage = 1;
      } else if (currentLevel === 4 && finalFilterSequenceStage === 1 && targetLane === "B" && areLaneFiltersAligned()) {
        finalFilterSequenceStage = 2;
      }
    } else {
      filterAngle = (filterAngle + direction * filterRotationStep + 360) % 360;
    }
    const state = updatePolariscope();
    if (currentLevel === 4 && alignmentAttemptsRemaining === 0 && !areRequiredLaneFiltersAligned()) {
      failLevel("alignment");
      return;
    }
    if (currentLevel >= 2) {
      if (state.sequenceBlocked) {
        notification = "REFLECTION ORDER BLOCKED";
        notificationTime = 1.2;
      } else if (state.reachedBridge) {
        notification = "BRIDGE ROUTE COMPLETE";
        notificationTime = 1.2;
      } else if (state.bumperHits > 0) {
        notification = `BUMPER ${state.bumperHits} / ${state.bumperTotal}`;
        notificationTime = 1;
      }
      return;
    }

    const aligned = state;
    if (aligned) {
      notification = "BRIDGE STRESS LINES REVEALED";
      notificationTime = 1.2;
      interactionStatus.textContent = "Light aligned with the transparent bridge. Hidden stress lines revealed.";
    } else {
      interactionStatus.textContent = `Filter at ${filterAngle} degrees. Align it with the bridge bearing at ${Math.round(getFilterBearing()) % 180} degrees.`;
    }
  }

  function frame(time) {
    const dt = Math.max(0, Math.min((time - lastTime) / 1000 || 0, .04));
    lastTime = time;
    if (levelStartedAt === null) levelStartedAt = time;
    if (!levelComplete) {
      let dx = 0;
      let dy = 0;
      if (keys.has("arrowleft") || keys.has("a")) dx--;
      if (keys.has("arrowright") || keys.has("d")) dx++;
      if (keys.has("arrowup") || keys.has("w")) dy--;
      if (keys.has("arrowdown") || keys.has("s")) dy++;
      const length = Math.hypot(dx, dy) || 1;
      const maxSpeed = 190;
      const easing = 1 - Math.exp(-14 * dt);
      player.vx += (dx / length * maxSpeed - player.vx) * easing;
      player.vy += (dy / length * maxSpeed - player.vy) * easing;
      player.x += player.vx * dt;
      player.y += player.vy * dt;
      if (Math.abs(player.vx) > 1) player.facing = Math.sign(player.vx);
      player.x = Math.max(35, Math.min(W - 35, player.x));
      player.y = Math.max(350, Math.min(758, player.y));
    }
    pulse = Math.max(0, pulse - dt * .7);
    notificationTime = Math.max(0, notificationTime - dt);
    const state = updatePolariscope(time);
    if (currentLevel === 4 && !levelComplete && alignmentAttemptsRemaining === 0 && !areRequiredLaneFiltersAligned()) {
      failLevel("alignment");
    }
    const revealsStress = currentLevel === 1 ? state : state.reachedBridge;
    stressReveal += ((revealsStress ? 1 : 0) - stressReveal) * (1 - Math.exp(-dt * 5));
    if (currentLevel === 1) updateStressProgress(time);
    else {
      updateChallengeProgress(time, dt);
      updateChallengeTimer(time);
    }

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);
    drawBackground(time);
    window.requestAnimationFrame(frame);
  }

  function startChallengeLevel(level) {
    const settings = challengeSettings[level];
    if (!settings) return;
    currentLevel = level;
    levelComplete = false;
    levelFailed = false;
    gameShell.classList.toggle("is-final-grove", level === 4);
    polariscope.classList.toggle("is-multi-filter", level >= 3);
    laneFilterBank.hidden = level < 3;
    alignmentAttempts.hidden = level < 4;
    alignmentAttemptsRemaining = maximumAlignmentAttempts;
    alignmentAttemptsRemainingOutput.textContent = String(alignmentAttemptsRemaining).padStart(2, "0");
    levelStartedAt = null;
    challengeDurationSeconds = settings.duration;
    lastChallengeSecond = challengeDurationSeconds;
    maximumAttempts = settings.attempts;
    attemptsRemaining = maximumAttempts;
    requiredBridgeTargets = settings.targets;
    bumpers = settings.bumperSet;
    const initialMinutes = Math.floor(challengeDurationSeconds / 60);
    const initialSeconds = challengeDurationSeconds % 60;
    challengeCountdownOutput.textContent = `${String(initialMinutes).padStart(2, "0")}:${String(initialSeconds).padStart(2, "0")}`;
    attemptsRemainingOutput.textContent = String(attemptsRemaining).padStart(2, "0");
    challengeTimer.hidden = false;
    challengeAttempts.hidden = false;
    polariscope.classList.remove("is-low-time");
    lastAlignment = null;
    selectedHyphaRoute = null;
    lastSporeHitId = null;
    attemptCountedRoute = null;
    finalFilterSequenceStage = 0;
    reflectedPath = null;
    stressReveal = 0;
    bridgeTargets.forEach((target) => {
      target.activated = false;
      target.reveal = 0;
    });
    keys.clear();
    player.x = 735;
    player.y = 620;
    player.vx = 0;
    player.vy = 0;
    filterAngle = 35;
    laneFilterAngles.A = 35;
    laneFilterAngles.B = 35;
    filterAssembly.style.setProperty("--filter-angle", `${filterAngle}deg`);
    filterAngleOutput.textContent = `${String(filterAngle).padStart(3, "0")}°`;

    const levelText = String(level).padStart(2, "0");
    levelNumberOutput.textContent = levelText;
    levelHeadingOutput.textContent = `LEVEL ${level}`;
    levelSubtitleOutput.textContent = settings.subtitle;
    levelTitleStartOutput.textContent = settings.titleStart;
    levelTitleEndOutput.textContent = settings.titleEnd;
    introCopyOutput.textContent = settings.intro;
    objectiveHeadingOutput.textContent = level === 2
      ? "REFLECT & ROUTE"
      : level === 3 ? "DUAL-PATH ALIGNMENT" : "FINAL STRESS LINES";
    objectiveCopyOutput.textContent = settings.objective;
    objectiveProgressOutput.textContent = "00";
    const requiredProgressCount = level === 4
      ? settings.targets.length * stressLineThresholds.length
      : settings.targets.length;
    objectiveTotalOutput.textContent = `/ ${String(requiredProgressCount).padStart(2, "0")}`;
    scopeTargetLabel.textContent = "BUMPER 01";
    actionEKey.textContent = "1–5";
    actionELabel.textContent = "PATH";
    routePickerTitle.firstChild.textContent = level >= 3 ? "CHOOSE SPLIT LANE + TARGET " : "SELECT HYPHAE ROUTE ";
    const levelRouteLabels = level >= 3
      ? ["HIGH", "A · BRIDGE A", "A · BRIDGE B", "B · BRIDGE C", "LOW"]
      : ["HIGH", "BRIDGE A", "BRIDGE B", "BRIDGE C", "LOW"];
    routeButtons.forEach((button, index) => {
      button.classList.remove("is-selected");
      button.setAttribute("aria-pressed", "false");
      button.querySelector("span").textContent = levelRouteLabels[index];
      button.setAttribute("aria-label", `Choose route ${index + 1}, ${levelRouteLabels[index]}`);
    });
    routePicker.hidden = false;
    completionPanel.hidden = true;
    completionCard.classList.remove("is-failed");
    completionCard.classList.remove("is-victory");
    victorySummary.hidden = true;
    victoryActions.hidden = true;
    completionScoreLabelOutput.textContent = "LEVEL SCORE";
    nextLevelButton.hidden = false;
    nextLevelStatus.textContent = "";
    nextLevelLabel.textContent = `LEVEL ${level + 1} · NEXT`;
    document.title = `Mycelium Polariscope — Level ${level}`;
    const levelInstructions = level >= 4
      ? `Use ${maximumAlignmentAttempts} filter turns to align Lane A first and Lane B second, then reflect from bumper walls 01 through 04 in sequence and avoid blocked hyphae paths.`
      : level >= 3
        ? "Align both independent filter arrays to their lane's bumper bearing, then select a lane and follow its hyphae path to the required bridges."
        : "Rotate the filters toward the bumpers, then select the correct hyphae path to the required bridges.";
    canvas.setAttribute(
      "aria-label",
      `Underground fungal forest. Move with WASD or arrow keys. ${levelInstructions} Avoid moving spore obstacles. You have ${settings.duration} seconds and ${settings.attempts} route attempts.`
    );
    updatePolariscope();
    interactionStatus.textContent = level >= 4
      ? `Level 4 started with ${maximumAlignmentAttempts} filter turns. Align Lane A first, then Lane B, before routing light to the required bridges.`
      : level >= 3
        ? `Level ${level} started. Align both lane filter arrays to their bumper bearings, then guide light through the required bridge routes.`
        : `Level ${level} started. Align the filters to bumper 01, then guide light through the bumpers and required bridge routes.`;
  }

  function startLevelTwo() {
    startChallengeLevel(2);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("keydown", (event) => {
    if (levelComplete) return;
    const key = event.key.toLowerCase();
    if (key === " " && event.target instanceof HTMLElement && event.target.closest("button")) return;
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "q", "r"].includes(key)) event.preventDefault();
    if (!event.repeat && key === " ") pulse = 1;
    if (!event.repeat && key === "q") rotateFilters(-1);
    if (!event.repeat && key === "r") rotateFilters(1);
    if (!event.repeat && key === "e" && currentLevel === 1) connectSignal();
    if (!event.repeat && currentLevel >= 2 && /^[1-5]$/.test(key)) {
      const button = routeButtons[Number(key) - 1];
      if (button) selectHyphaRoute(button.dataset.route);
    }
    keys.add(key);
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => {
    keys.clear();
    player.vx = 0;
    player.vy = 0;
  });
  document.getElementById("rotate-counterclockwise").addEventListener("click", () => rotateFilters(-1));
  document.getElementById("rotate-clockwise").addEventListener("click", () => rotateFilters(1));
  laneFilterRotateButtons.forEach((button) => {
    button.addEventListener("click", () => {
      rotateFilters(Number(button.dataset.direction), button.dataset.lane);
    });
  });
  routeButtons.forEach((button) => {
    button.addEventListener("click", () => selectHyphaRoute(button.dataset.route));
  });
  nextLevelButton.addEventListener("click", () => {
    if (levelFailed) {
      startChallengeLevel(currentLevel);
    } else if (currentLevel === 1) {
      startLevelTwo();
    } else if (currentLevel < 4) {
      startChallengeLevel(currentLevel + 1);
    } else {
      nextLevelStatus.textContent = "All four levels are complete.";
    }
  });
  restartFinalLevelButton.addEventListener("click", () => {
    if (currentLevel !== 4 || !levelComplete || levelFailed) return;
    startChallengeLevel(4);
    const firstLaneRotateButton = laneFilterRotateButtons.find((button) => button.dataset.lane === "A");
    if (firstLaneRotateButton) firstLaneRotateButton.focus();
  });
  playAgainButton.addEventListener("click", () => window.location.reload());
  updatePolariscope();
  resize();
  window.requestAnimationFrame(frame);
})();