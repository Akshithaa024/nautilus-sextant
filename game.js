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