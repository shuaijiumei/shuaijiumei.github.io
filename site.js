const canvas = document.querySelector("#starfield");
const ctx = canvas.getContext("2d");
let stars = [];
let width = 0;
let height = 0;
let pixelRatio = 1;

const rows = [
  {
    agent: "Gemini CLI",
    model: "Gemini 3 Flash",
    cover: [42.26, 45.24, 44.45],
    taskSuccess: [56.41, 57.69, 53.85],
    buckets: [43, 29, 69, 21],
    successCov: 58.42,
    unsuccessfulCov: 50.05,
    gap: 8.37,
    color: "#3b82f6",
  },
  {
    agent: "Codex",
    model: "GPT-5.2",
    cover: [41.22, 41.52, 41.05],
    taskSuccess: [53.85, 47.44, 47.44],
    buckets: [41, 46, 54, 21],
    successCov: 58.32,
    unsuccessfulCov: 44.82,
    gap: 13.5,
    color: "#10a37f",
  },
  {
    agent: "Claude Code",
    model: "Opus 4.5",
    cover: [39.81, 41.42, 41.98],
    taskSuccess: [47.44, 52.56, 47.44],
    buckets: [52, 33, 55, 22],
    successCov: 55.75,
    unsuccessfulCov: 47.39,
    gap: 8.36,
    color: "#ef7d57",
  },
  {
    agent: "Claude Code",
    model: "Opus 4.6",
    cover: [40.06, 39.76, 39.88],
    taskSuccess: [48.72, 48.72, 48.72],
    buckets: [52, 40, 56, 14],
    successCov: 54.83,
    unsuccessfulCov: 47.0,
    gap: 7.83,
    color: "#d97706",
  },
  {
    agent: "Gemini CLI",
    model: "Gemini 3 Pro",
    cover: [42.97, 43.44, 44.71],
    taskSuccess: [41.03, 52.56, 47.44],
    buckets: [43, 33, 64, 22],
    successCov: 60.95,
    unsuccessfulCov: 50.03,
    gap: 10.92,
    color: "#2563eb",
  },
  {
    agent: "Claude Code",
    model: "Sonnet 4.5",
    cover: [40.41, 41.52, 41.54],
    taskSuccess: [35.9, 32.05, 34.62],
    buckets: [51, 35, 68, 8],
    successCov: 52.86,
    unsuccessfulCov: 50.62,
    gap: 2.25,
    color: "#a855f7",
  },
  {
    agent: "Claude Code",
    model: "Haiku 4.5",
    cover: [41.61, 40.82, 42.09],
    taskSuccess: [32.05, 28.21, 28.21],
    buckets: [47, 36, 65, 14],
    successCov: 61.04,
    unsuccessfulCov: 49.56,
    gap: 11.49,
    color: "#8b5cf6",
  },
];

const bucketColors = ["#f0986e", "#ffe15b", "#a3befa", "#a3d576"];

function average(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function enrichedRows() {
  return rows.map((row) => ({
    ...row,
    coverAvg: average(row.cover),
    successAvg: average(row.taskSuccess),
    coverMin: Math.min(...row.cover),
    coverMax: Math.max(...row.cover),
    successMin: Math.min(...row.taskSuccess),
    successMax: Math.max(...row.taskSuccess),
  }));
}

function percent(value, digits = 1) {
  return `${value.toFixed(digits)}%`;
}

function scale(value, min, max) {
  return ((value - min) / (max - min)) * 100;
}

function renderCoverageTable(data) {
  const body = document.querySelector("#coverage-table-body");
  body.innerHTML = data
    .map(
      (row) => `
        <tr style="--accent: ${row.color}; --cover: ${row.coverAvg.toFixed(2)}">
          <th scope="row">
            <span class="agent">${row.agent}</span>
            <span class="model">${row.model}</span>
          </th>
          <td>
            <span class="bar-value">${percent(row.coverAvg, 2)}</span>
            <span class="bar"><span></span></span>
          </td>
          <td>${percent(row.coverMin, 2)}-${percent(row.coverMax, 2)}</td>
          <td>${percent(row.successAvg, 1)}</td>
          <td>${row.buckets[3]} / 162</td>
          <td>+${row.gap.toFixed(2)} pp</td>
        </tr>
      `
    )
    .join("");
}

function label(row) {
  return `
    <div class="chart-label">
      <strong>${row.agent}</strong>
      <span>${row.model}</span>
    </div>
  `;
}

function renderBucketChart(data) {
  const chart = document.querySelector("#bucket-chart");
  chart.innerHTML = data
    .map(
      (row) => `
        <div class="bucket-row" style="--accent: ${row.color}">
          ${label(row)}
          <div class="bucket-stack">
            ${row.buckets
              .map(
                (count, index) => `
                  <span
                    class="bucket-segment"
                    style="--bucket: ${bucketColors[index]}; width: ${(count / 162) * 100}%"
                  >${count}</span>
                `
              )
              .join("")}
          </div>
        </div>
      `
    )
    .join("");
}

function renderOutcomeChart(data) {
  const min = 44;
  const max = 62;
  const chart = document.querySelector("#outcome-chart");
  chart.innerHTML = data
    .map((row) => {
      const left = scale(row.unsuccessfulCov, min, max);
      const right = scale(row.successCov, min, max);

      return `
        <div class="outcome-row" style="--accent: ${row.color}">
          ${label(row)}
          <div class="outcome-lane">
            <span class="outcome-link" style="left: ${left}%; width: ${right - left}%"></span>
            <span class="outcome-dot unsuccessful" style="left: ${left}%"></span>
            <span class="outcome-dot successful" style="left: ${right}%"></span>
          </div>
          <div class="chart-value">+${row.gap.toFixed(1)} pp</div>
        </div>
      `;
    })
    .join("");
}

function resize() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * pixelRatio);
  canvas.height = Math.floor(height * pixelRatio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const count = Math.min(150, Math.floor((width * height) / 9800));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    z: 0.25 + Math.random() * 0.9,
    speed: 0.2 + Math.random() * 0.9,
    hue: Math.random() > 0.72 ? "255, 200, 87" : "83, 230, 255",
  }));
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  for (const star of stars) {
    star.y += star.speed * star.z;
    star.x += Math.sin((star.y + star.x) * 0.004) * 0.08;

    if (star.y > height + 20) {
      star.y = -20;
      star.x = Math.random() * width;
    }

    const radius = 0.7 + star.z * 1.4;
    ctx.beginPath();
    ctx.fillStyle = `rgba(${star.hue}, ${0.24 + star.z * 0.42})`;
    ctx.arc(star.x, star.y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.strokeStyle = `rgba(${star.hue}, ${0.08 + star.z * 0.18})`;
    ctx.moveTo(star.x, star.y - radius * 5);
    ctx.lineTo(star.x, star.y + radius * 5);
    ctx.stroke();
  }

  requestAnimationFrame(draw);
}

function setTableIndexes() {
  document.querySelectorAll("tbody tr").forEach((row, index) => {
    row.style.setProperty("--row-index", index + 1);
  });
}

const data = enrichedRows();
renderCoverageTable(data);
renderBucketChart(data);
renderOutcomeChart(data);
resize();
setTableIndexes();
draw();

window.addEventListener("resize", resize);
