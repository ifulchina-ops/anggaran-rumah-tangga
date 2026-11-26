// charts.js — small canvas charts, no libraries.
//
// One job: draw the two charts the site needs (a spending donut and an
// income-vs-expense bar chart) on plain <canvas> 2D. Both take plain data,
// scale for devicePixelRatio so they stay crisp, and never fetch anything.

export function drawDonut(canvas, slices, centerLabel) {
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 8;
  const inner = outer * 0.62;
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = total > 0 ? (slice.value / total) * Math.PI * 2 : 0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  ctx.fillStyle = "#1f2937";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(centerLabel, cx, cy - 8);
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillStyle = "#6b7280";
  ctx.fillText("total belanja", cx, cy + 12);
}

export function drawBars(canvas, rows, months) {
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);

  const max = Math.max(...rows.flatMap((r) => [r.income, r.expense]), 1);
  const padLeft = 56;
  const padBottom = 26;
  const padTop = 12;
  const plotWidth = width - padLeft - 16;
  const plotHeight = height - padTop - padBottom;
  const groupWidth = plotWidth / rows.length;
  const barWidth = Math.min(26, groupWidth / 3);

  ctx.strokeStyle = "#e5e7eb";
  ctx.fillStyle = "#6b7280";
  ctx.font = "11px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 4; i++) {
    const value = (max / 4) * i;
    const y = padTop + plotHeight - (plotHeight * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 16, y);
    ctx.stroke();
    ctx.fillText(`Rp ${(value / 1000000).toFixed(0)} jt`, padLeft - 8, y);
  }

  rows.forEach((row, i) => {
    const gx = padLeft + groupWidth * i + groupWidth / 2;
    const incomeHeight = (row.income / max) * plotHeight;
    const expenseHeight = (row.expense / max) * plotHeight;
    ctx.fillStyle = "#2f9e6e";
    ctx.fillRect(gx - barWidth - 2, padTop + plotHeight - incomeHeight, barWidth, incomeHeight);
    ctx.fillStyle = "#e07b39";
    ctx.fillRect(gx + 2, padTop + plotHeight - expenseHeight, barWidth, expenseHeight);
    ctx.fillStyle = "#374151";
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(months[i], gx, height - 8);
  });
}
