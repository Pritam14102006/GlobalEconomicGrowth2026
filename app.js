const countryData = [
  { country: "China", share: 27.3 },
  { country: "India", share: 12.9 },
  { country: "United States", share: 11.3 },
  { country: "Indonesia", share: 3.1 },
  { country: "Germany", share: 2.6 },
  { country: "Brazil", share: 2.5 },
  { country: "Japan", share: 2.2 },
  { country: "United Kingdom", share: 2.1 },
  { country: "France", share: 1.8 },
  { country: "Turkey", share: 1.7 },
  { country: "Mexico", share: 1.7 },
  { country: "Russia", share: 1.7 },
  { country: "Spain", share: 1.6 },
  { country: "Bangladesh", share: 1.5 },
  { country: "Canada", share: 1.5 },
  { country: "Egypt", share: 1.4 },
  { country: "Pakistan", share: 1.3 }
];

const regionData = [
  { region: "Asia-Pacific", share: 59.4, color: "#7f9fbd" },
  { region: "North America", share: 11.4, color: "#9eb8d0" },
  { region: "Europe", share: 9.5, color: "#8fae9c" },
  { region: "Africa", share: 7.7, color: "#ccb990" },
  { region: "South & Central America", share: 4.4, color: "#cfb7af" },
  { region: "Other Regions (Inferred)", share: 7.6, color: "#b8c8d1" }
];

let sortMode = "share";

const els = {
  barChart: document.getElementById("barChart"),
  tableBody: document.getElementById("countryTableBody"),
  sortBtn: document.getElementById("sortBtn"),
  donut: document.getElementById("regionDonut"),
  legend: document.getElementById("regionLegend"),
  refreshBtn: document.getElementById("refreshBtn"),
  liveClock: document.getElementById("liveClock"),
  updatedAt: document.getElementById("updatedAt"),
  insightConcentration: document.getElementById("insightConcentration"),
  insightRegional: document.getElementById("insightRegional"),
  insightStory: document.getElementById("insightStory")
};

function formatPct(value) {
  return `${value.toFixed(1)}%`;
}

function sortedCountries() {
  if (sortMode === "alpha") {
    return [...countryData].sort((a, b) => a.country.localeCompare(b.country));
  }
  return [...countryData].sort((a, b) => b.share - a.share);
}

function renderBars(data) {
  const max = Math.max(...data.map((d) => d.share));
  els.barChart.innerHTML = "";

  data.forEach((item) => {
    const row = document.createElement("div");
    row.className = "bar-row";
    row.innerHTML = `
      <div class="bar-label">${item.country}</div>
      <div class="bar-track"><div class="bar-fill"></div></div>
      <div class="bar-value">${formatPct(item.share)}</div>
    `;
    els.barChart.appendChild(row);
    const fill = row.querySelector(".bar-fill");
    const width = (item.share / max) * 100;
    requestAnimationFrame(() => {
      fill.style.width = `${width}%`;
    });
  });
}

function renderTable(data) {
  els.tableBody.innerHTML = "";
  data.forEach((item, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${idx + 1}</td>
      <td>${item.country}</td>
      <td>${formatPct(item.share)}</td>
    `;
    els.tableBody.appendChild(tr);
  });
}

function renderDonut() {
  let pointer = 0;
  const segments = regionData.map((item) => {
    const start = pointer;
    pointer += item.share;
    return `${item.color} ${start}% ${pointer}%`;
  });
  els.donut.style.background = `conic-gradient(${segments.join(", ")})`;

  els.legend.innerHTML = "";
  regionData.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="legend-dot" style="background:${item.color}"></span>
      <span>${item.region}</span>
      <strong>${formatPct(item.share)}</strong>
    `;
    els.legend.appendChild(li);
  });
}

function animateValue(element, target, suffix = "%") {
  const duration = 850;
  const start = performance.now();
  const initial = 0;

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const value = initial + (target - initial) * progress;
    element.textContent =
      suffix === "%"
        ? `${value.toFixed(1)}${suffix}`
        : `${Math.round(value)}${suffix}`;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

function updateKpis() {
  const top3 = countryData.slice(0, 3).reduce((sum, d) => sum + d.share, 0);
  const top17 = countryData.reduce((sum, d) => sum + d.share, 0);
  const apac = regionData.find((r) => r.region === "Asia-Pacific").share;
  const count = countryData.length;

  animateValue(document.querySelector('[data-kpi="top3"]'), top3);
  animateValue(document.querySelector('[data-kpi="top17"]'), top17);
  animateValue(document.querySelector('[data-kpi="apac"]'), apac);
  animateValue(document.querySelector('[data-kpi="count"]'), count, "");
}

function updateTime() {
  const now = new Date();
  const options = {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  };
  const stamp = now.toLocaleString(undefined, options);
  els.liveClock.textContent = `Live clock: ${stamp}`;
  els.updatedAt.textContent = `Last updated: ${stamp}`;
}

function updateInsights() {
  const top3 = countryData.slice(0, 3).reduce((sum, d) => sum + d.share, 0);
  const asia = regionData[0].share;
  const africa = regionData.find((d) => d.region === "Africa").share;
  const latam = regionData.find((d) => d.region === "South & Central America").share;

  els.insightConcentration.textContent =
    `The top 3 economies account for ${formatPct(top3)} of projected 2026 growth contribution, signaling a highly concentrated global expansion profile.`;
  els.insightRegional.textContent =
    `Asia-Pacific alone contributes ${formatPct(asia)}, while Africa (${formatPct(africa)}) and South & Central America (${formatPct(latam)}) add meaningful incremental momentum.`;
  els.insightStory.textContent =
    "For LinkedIn: contrast concentration in the top 3 with the rise of second-wave contributors like Indonesia, Bangladesh, Egypt, and Pakistan.";
}

function renderAll() {
  const data = sortedCountries();
  renderBars(data);
  renderTable(data);
}

els.sortBtn.addEventListener("click", () => {
  sortMode = sortMode === "share" ? "alpha" : "share";
  els.sortBtn.textContent =
    sortMode === "share" ? "Sort: Highest Share" : "Sort: A-Z";
  renderAll();
});

els.refreshBtn.addEventListener("click", () => {
  updateTime();
  updateKpis();
});

setInterval(updateTime, 1000);

renderAll();
renderDonut();
updateKpis();
updateTime();
updateInsights();
