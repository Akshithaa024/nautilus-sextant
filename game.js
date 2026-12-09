let pausedAt = null;
let pausedDuration = 0;

function gameNow() {
  return (pausedAt ?? performance.now()) - pausedDuration;
}
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function drawTrench() {
  // The water gets darker as it gets deeper.
  const water = ctx.createLinearGradient(0, 0, 0, canvas.height);
  water.addColorStop(0, "#247486");
  water.addColorStop(1, "#071c30");
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw the uneven edge of the rocky seabed.
  ctx.fillStyle = "#091820";
  ctx.beginPath();
  ctx.moveTo(0, canvas.height);

  for (let x = 0; x <= canvas.width; x += 4) {
    const y = canvas.height - 45
      + 12 * Math.sin(x / 45)
      + 5 * Math.sin(x / 13);
    ctx.lineTo(x, y);
  }

  ctx.lineTo(canvas.width, canvas.height);
  ctx.closePath();
  ctx.fill();
}

function drawVent(x, topY) {
  // Draw a narrow rock chimney rising from the seabed.
  ctx.fillStyle = "#102b33";
  ctx.beginPath();
  ctx.moveTo(x - 20, canvas.height);
  ctx.lineTo(x - 8, topY);
  ctx.lineTo(x + 8, topY);
  ctx.lineTo(x + 20, canvas.height);
  ctx.closePath();
  ctx.fill();

  // Draw three bubbles above the opening.
  ctx.strokeStyle = "#84d8da";
  ctx.lineWidth = 2;

  for (let i = 0; i < 3; i++) {
    const bubbleX = x + (i % 2 === 0 ? -3 : 4);
    const bubbleY = topY - 10 - i * 14;
    ctx.beginPath();
    ctx.arc(bubbleX, bubbleY, 3 + i, 0, Math.PI * 2);
    ctx.stroke();
  }
}

drawTrench();
drawVent(140, 265);
drawVent(640, 245);
const levels = [
  {
    name: "First Sounding",
    rigs: [{ x: 110, y: 160 }, { x: 690, y: 160 }]
  },
  {
    name: "Pressure Shelf",
    rigs: [{ x: 110, y: 160 }, { x: 400, y: 95 }, { x: 690, y: 160 }]
  }
];

levels.push({
  name: "The Divided Trench",
  rigs: [
    { x: 110, y: 160 },
    { x: 380, y: 90 },
    { x: 690, y: 160 }
  ],
  lowerRig: { x: 380, y: 235 }
});

levels.push({
  name: "Countercurrent",
  pressureSeconds: 20,
  rigs: [
    { x: 90,  y: 185 },
    { x: 245, y: 95 },
    { x: 400, y: 220 },
    { x: 555, y: 105 },
    { x: 710, y: 170 }
  ]
});
levels.push({
  name: "The Last Meridian",
  pressureSeconds: 18,
  rigs: [
    { x: 70,  y: 165 },
    { x: 230, y: 90 },
    { x: 400, y: 165 },
    { x: 565, y: 90 },
    { x: 730, y: 165 }
  ],
  lowerRigs: {
    0: { x: 230, y: 230 },
    2: { x: 565, y: 230 }
  }
});
const levelHashes = levels.map((level, index) => `#level${index + 1}`);
const levelIndex = Math.max(0, levelHashes.indexOf(location.hash));
const currentLevel = levels[levelIndex];
let leg = 0;
function activeLowerRig() {
  if (currentLevel.lowerRigs) {
    return currentLevel.lowerRigs[leg];
  }

  // Level 3 has one fork on its opening leg.
  return leg === 0 ? currentLevel.lowerRig : undefined;
}
let startRig = currentLevel.rigs[leg];
let beacon = currentLevel.rigs[leg + 1];

const levelButton = document.createElement("button");
const nextLevelIndex = (levelIndex + 1) % levels.length;
levelButton.textContent =
  `Open Level ${nextLevelIndex + 1} · ${levels[nextLevelIndex].name}`;
canvas.before(levelButton);
levelButton.hidden = true;
levelButton.onclick = () => {
  location.hash = levelHashes[nextLevelIndex];
  location.reload();
};

function drawCurrentLeg() {
  drawTrench();
  drawVent(140, 265);
  drawVent(640, 245);
  if (activeLowerRig()) {
  const [entry, upperRig, exit] = currentLevel.rigs.slice(leg, leg + 3);
  const lowerRig = currentLevel.lowerRig;

  ctx.save();
  ctx.strokeStyle = "#7ba5b3";
  ctx.lineWidth = 2;
  ctx.setLineDash([3, 7]);

  // Show both passages meeting again at the final beacon.
  ctx.beginPath();
  ctx.moveTo(entry.x, entry.y);
  ctx.lineTo(lowerRig.x, lowerRig.y);
  ctx.lineTo(exit.x, exit.y);
  ctx.lineTo(upperRig.x, upperRig.y);
  ctx.lineTo(entry.x, entry.y);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(lowerRig.x, lowerRig.y, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "14px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Lower relay", lowerRig.x, lowerRig.y + 25);
  const exitLabel = leg + 2 === currentLevel.rigs.length - 1 ? "Beacon" : "Relay";
ctx.fillText(exitLabel, exit.x, exit.y + 25);
  ctx.restore();
}
    // Draw the sea lane between the two points.
ctx.strokeStyle = "#86b9be";
ctx.lineWidth = 2;
ctx.setLineDash([6, 8]);
ctx.beginPath();
ctx.moveTo(startRig.x, startRig.y);
ctx.lineTo(beacon.x, beacon.y);
ctx.stroke();
ctx.setLineDash([]);

// Draw the starting rig as a gold ring.
ctx.fillStyle = "#10333d";
ctx.strokeStyle = "#ffd479";
ctx.lineWidth = 4;
ctx.beginPath();
ctx.arc(startRig.x, startRig.y, 24, 0, Math.PI * 2);
ctx.fill();
ctx.stroke();

// Draw the beacon as a turquoise diamond.
ctx.fillStyle = "#80f5dc";
ctx.beginPath();
ctx.moveTo(beacon.x, beacon.y - 16);
ctx.lineTo(beacon.x + 12, beacon.y);
ctx.lineTo(beacon.x, beacon.y + 16);
ctx.lineTo(beacon.x - 12, beacon.y);
ctx.closePath();
ctx.fill();

// Label both ends of the lane.
ctx.fillStyle = "#ffffff";
ctx.font = "16px Arial";
ctx.textAlign = "center";
ctx.fillText("Start rig", startRig.x, startRig.y + 48);
  const isFinalLeg = leg === currentLevel.rigs.length - 2;
  ctx.fillText(isFinalLeg ? "Beacon" : "Relay rig", beacon.x, beacon.y + 48);
}

drawCurrentLeg();
// The rig has 8 positions, like a compass. Notch 0 points straight up.
let mirrorNotch = 0;
const thermalStart = gameNow();

function thermalOffset(rigIndex) {
  if (levelIndex === 0) return 0;

  const elapsed = gameNow() - thermalStart;
  const stagger = levelIndex >= 3 ? rigIndex * 2000 : 0;
  return Math.floor((elapsed + stagger) / 5000) % 2;
}

function effectiveNotch() {
  	return (mirrorNotch + thermalOffset(leg)) % 8;
}
let targetNotch = currentLevel.lowerRig ? 1 : 2;

function notchAngle(notch) {
  return (notch * Math.PI) / 4 - Math.PI / 2;
}

function drawMirror() {
  const angle = notchAngle(effectiveNotch());

  // Draw the gold arm from the centre of the ring.
  ctx.strokeStyle = "#ffd479";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(startRig.x, startRig.y);
  ctx.lineTo(
    startRig.x + 20 * Math.cos(angle),
    startRig.y + 20 * Math.sin(angle)
  );
  ctx.stroke();

  // Place a small gold target just outside the ring.
  const targetAngle = notchAngle(targetNotch);
  const x = startRig.x + 32 * Math.cos(targetAngle);
  const y = startRig.y + 32 * Math.sin(targetAngle);

  ctx.fillStyle = "#ffd479";
  ctx.beginPath();
  ctx.moveTo(x, y - 5);
  ctx.lineTo(x + 5, y);
  ctx.lineTo(x, y + 5);
  ctx.lineTo(x - 5, y);
  ctx.closePath();
  ctx.fill();
}

drawMirror();
const ballastControls = document.createElement("div");
canvas.after(ballastControls);

function turnMirror(step) {
  // Move one notch around the eight-position ring.
  mirrorNotch = (mirrorNotch + step + 8) % 8;
  if (levelIndex >= 3) {
  const nextSetting = beacon.ballastNotch ?? 0;
  beacon.ballastNotch = (nextSetting - step + 8) % 8;
}

  // Paint over the old arm before drawing the new one.
  ctx.fillStyle = "#10333d";
  ctx.beginPath();
  ctx.arc(startRig.x, startRig.y, 22, 0, Math.PI * 2);
  ctx.fill();

  drawMirror();
}

function addBallastButton(label, step) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", () => turnMirror(step));
  ballastControls.appendChild(button);
}

addBallastButton("− Ballast", -1);
addBallastButton("+ Ballast", 1);
const alignmentStatus = document.createElement("p");
alignmentStatus.setAttribute("role", "status");
ballastControls.after(alignmentStatus);

function updateAlignmentStatus() {
  alignmentStatus.textContent = effectiveNotch() === targetNotch
    ? "Mirror aligned. Ready to chart the lane."
    : "Turn the mirror toward the gold diamond.";
}

ballastControls.addEventListener("click", updateAlignmentStatus);
updateAlignmentStatus();
const launchButton = document.createElement("button");
launchButton.type = "button";
launchButton.textContent = "Chart lane";
ballastControls.after(launchButton);

function drawVessel(x, y) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(x, y, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

launchButton.addEventListener("click", () => {
  if (effectiveNotch() !== targetNotch) {
    alignmentStatus.textContent = "Align the mirror before launching.";
    return;
  }

  launchButton.disabled = true;
  for (const button of ballastControls.querySelectorAll("button")) {
    button.disabled = true;
  }
  clearInterval(pressureTimer);
  pressureDeadline = null;
  alignmentStatus.textContent = "Crossing the lane…";

  const chart = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const departureTime = gameNow();

  function animateCrossing(now) {
    now = gameNow();
    const progress = Math.min((now - departureTime) / 1800, 1);
    const x = startRig.x + (beacon.x - startRig.x) * progress;
    const y = startRig.y + (beacon.y - startRig.y) * progress;

    ctx.putImageData(chart, 0, 0);
    drawVessel(x, y);
            const hitFish = visibleShoals().some(group =>
      fishOffsets.some(([dx, dy]) => {
        const gapX = x - (group.x + dx);
        const gapY = y - (group.y + dy);
        return (gapX / 16) ** 2 + (gapY / 8) ** 2 <= 1;
      })
    );
    if (hitFish) {
      alignmentStatus.textContent = "Shoal collision! Click Restart to try again.";
      return;
    }

    if (progress < 1) {
      requestAnimationFrame(animateCrossing);
    } else {
            if (leg + 2 < currentLevel.rigs.length) {
        leg += 1;
        startRig = beacon;
targetNotch = activeLowerRig() ? 1 : 2;

if (laneButton) {
  laneButton.hidden = !activeLowerRig();
  laneButton.textContent = "Switch to lower lane";
}
        beacon = currentLevel.rigs[leg + 1];
        mirrorNotch = startRig.ballastNotch ?? 0;
        shoal.x = (startRig.x + beacon.x) / 2;

        drawCurrentLeg();
        drawMirror();
        launchButton.disabled = false;
        for (const button of ballastControls.querySelectorAll("button")) {
          button.disabled = false;
        }
        alignmentStatus.textContent = "Relay reached! Align the mirror again.";
        startPressureTimer();
      } else {
        if (levelIndex === levels.length - 1) {
  alignmentStatus.textContent = "Expedition complete! You reached the final beacon.";
  levelButton.textContent = "Play again from Level 1";
} else {
  alignmentStatus.textContent = `${currentLevel.name} complete! Beacon reached.`;
  levelButton.textContent = `Next chart: ${levels[nextLevelIndex].name}`;
}

levelButton.hidden = false;
      }
    }
  }

  requestAnimationFrame(animateCrossing);
});
const scene = document.createElement("div");
scene.style.position = "relative";
canvas.before(scene);
scene.appendChild(canvas);

const fishLayer = document.createElement("canvas");
fishLayer.width = canvas.width;
fishLayer.height = canvas.height;
fishLayer.style.cssText =
  "position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;";
fishLayer.setAttribute("aria-hidden", "true");
scene.appendChild(fishLayer);

const fishCtx = fishLayer.getContext("2d");
const shoal = { x: (startRig.x + beacon.x) / 2, y: startRig.y };

const fishOffsets = [[-12, -7], [8, 0], [-12, 7]];
const lowerShoal = { x: 0, y: 0 };

function visibleShoals() {
  return activeLowerRig() ? [shoal, lowerShoal] : [shoal];
}

function positionShoal(group, destination, time, phase) {
  group.x = (startRig.x + destination.x) / 2;
  group.y = (startRig.y + destination.y) / 2
    + 65 * Math.sin(time / 1000 + phase);
}

function drawShoal(group) {
  fishCtx.fillStyle = "#ffab83";

  for (const [dx, dy] of fishOffsets) {
    const x = group.x + dx;
    const y = group.y + dy;

    fishCtx.beginPath();
    fishCtx.ellipse(x, y, 7, 3, 0, 0, Math.PI * 2);
    fishCtx.fill();

    fishCtx.beginPath();
    fishCtx.moveTo(x - 5, y);
    fishCtx.lineTo(x - 11, y - 3);
    fishCtx.lineTo(x - 11, y + 3);
    fishCtx.closePath();
    fishCtx.fill();
  }
}

function animateShoal(time) {
    	time = gameNow();
  fishCtx.clearRect(0, 0, fishLayer.width, fishLayer.height);

  if (activeLowerRig() && leg === 0) {
    positionShoal(shoal, 	currentLevel.rigs[leg + 1], time, 0);
    positionShoal(lowerShoal, currentLevel.lowerRig, time, Math.PI / 2);
  } else {
    positionShoal(shoal, beacon, time, 0);
  }

  visibleShoals().forEach(drawShoal);
  requestAnimationFrame(animateShoal);
}

requestAnimationFrame(animateShoal);
const restartButton = document.createElement("button");
restartButton.type = "button";
restartButton.textContent = "Restart";
launchButton.after(restartButton);

restartButton.addEventListener("click", () => {
  window.location.reload();
});
if (levelIndex >= 1) {
  let lastOffset = thermalOffset(leg);

  setInterval(() => {
    const offset = thermalOffset(leg);
    if (offset === lastOffset) return;
    lastOffset = offset;

    if (!launchButton.disabled) {
      drawCurrentLeg();
      drawMirror();
      updateAlignmentStatus();
    }
  }, 100);
}
let pressureTimer;
const pressureLimitMs = (currentLevel.pressureSeconds ?? 24) * 1000;
let pressureDeadline = null;

function startPressureTimer() {
  clearInterval(pressureTimer);
  if (levelIndex === 0) return;
  pressureDeadline = gameNow() + pressureLimitMs;
  pressureTimer = setInterval(() => {
  if (pausedAt !== null || gameNow() < pressureDeadline) return;
    launchButton.disabled = true;
    for (const button of ballastControls.querySelectorAll("button")) {
      button.disabled = true;
    }
    alignmentStatus.textContent = "Pressure limit reached! Click Restart.";
    clearInterval(pressureTimer);
}, 100);
}

startPressureTimer();
const readings = document.createElement("p");
ballastControls.before(readings);

function showReadings() {
  const legText = `Leg ${leg + 1} of ${currentLevel.rigs.length - 1}`;

  if (levelIndex === 0) {
    readings.textContent = `${legText} • Stable temperature • Pressure safe`;
    return;
  }

  let phase = thermalOffset(leg) ? "Expansion (+1)" : "Contraction (+0)";
  if (levelIndex >= 3) {
  const nextPhase = thermalOffset(leg + 1) ? "Expansion" : "Contraction";
  const nextBallast = beacon.ballastNotch ?? 0;
phase += ` • Next rig: ${nextPhase} • Next ballast: ${nextBallast}/8`;
}
  let pressureText = "Timer off";

  if (pressureDeadline !== null) {
   const seconds = Math.max(0, Math.ceil((pressureDeadline - gameNow()) / 1000));
    pressureText = `${seconds}s left to launch`;
  }

  readings.textContent = `${legText} • ${phase} • ${pressureText}`;
}

showReadings();
setInterval(showReadings, 200);
let laneButton = null;

if (currentLevel.lowerRig) {
  laneButton = document.createElement("button");
  laneButton.type = "button";
  laneButton.textContent = "Switch to lower lane";
  ballastControls.appendChild(laneButton);

  laneButton.addEventListener("click", () => {
    const chooseLower = beacon !== currentLevel.lowerRig;

    beacon = chooseLower ? currentLevel.lowerRig : currentLevel.rigs[1];
    targetNotch = chooseLower ? 3 : 1;
    laneButton.textContent = chooseLower
      ? "Switch to upper lane"
      : "Switch to lower lane";

    drawCurrentLeg();
    drawMirror();
    updateAlignmentStatus();
  });
}
const pauseButton = document.createElement("button");
pauseButton.type = "button";
pauseButton.textContent = "Pause";
restartButton.after(pauseButton);

pauseButton.onclick = () => {
  if (pausedAt === null) {
    pausedAt = performance.now();
    pauseButton.textContent = "Resume";
  } else {
    pausedDuration += performance.now() - pausedAt;
    pausedAt = null;
    pauseButton.textContent = "Pause";
  }

  ballastControls.inert = pausedAt !== null;
  launchButton.inert = pausedAt !== null;
};
const [decreaseBallast, increaseBallast] =
  ballastControls.querySelectorAll("button");

const keyboardHint = document.createElement("p");
keyboardHint.textContent =
  "← / → Ballast · L Switch lane · Space Launch · P Pause or resume";
pauseButton.after(keyboardHint);

document.addEventListener("keydown", (event) => {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;

  const key = event.key.toLowerCase();

  if (key === "p") {
    pauseButton.click();
    return;
  }

  if (pausedAt !== null) return;

  let button;
  switch (key) {
    case "arrowleft":  button = decreaseBallast; break;
    case "arrowright": button = increaseBallast; break;
    case "l":          button = laneButton; break;
    case " ":
      // Let Space activate a focused button normally.
      if (event.target.closest("button")) return;
      button = launchButton;
      break;
    default: return;
  }

  if (!button || button.hidden || button.disabled) return;
  event.preventDefault();
  button.click();
});