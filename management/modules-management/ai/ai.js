import {
  saveInsight,
  getInsights,
  saveForecast,
  getForecasts,
  saveAutomation,
  getAutomations,
  saveAssistantLog,
  getAssistantLogs
} from "../../../offline/indexedDB.js";


let insights = [];
let forecasts = [];
let automations = [];
let assistantLogs = [];


export async function init() {

  await loadData();

  initNavigation();

  initAnalysisButton();

  renderMetrics();

  renderAnalysis();

}



async function loadData() {

  insights = await getInsights() || [];

  forecasts = await getForecasts() || [];

  automations = await getAutomations() || [];

  assistantLogs = await getAssistantLogs() || [];

}



function initNavigation() {

  const buttons = document.querySelectorAll(".ai-card");

  buttons.forEach(btn => {

    btn.addEventListener("click", () => {

      document
        .querySelectorAll(".ai-card")
        .forEach(b => b.classList.remove("active"));

      btn.classList.add("active");

      const view = btn.dataset.ai;

      switchView(view);

    });

  });

}



function switchView(view) {

  document
    .querySelectorAll(".ai-view")
    .forEach(v => v.classList.remove("active"));

  if (view === "analysis") {

    document.getElementById("aiAnalysisView").classList.add("active");

    renderAnalysis();

  }

  if (view === "forecast") {

    document.getElementById("aiForecastView").classList.add("active");

  }

  if (view === "automation") {

    document.getElementById("aiAutomationView").classList.add("active");

  }

  if (view === "assistant") {

    document.getElementById("aiAssistantView").classList.add("active");

  }

}



function initAnalysisButton() {

  const btn = document.getElementById("runAnalysisBtn");

  if (!btn) return;

  btn.addEventListener("click", async () => {

    const insight = {

      id: crypto.randomUUID(),

      type: "analysis",

      title: "Análise de desempenho",

      description: "Sistema executou análise automática",

      createdAt: Date.now()

    };

    await saveInsight(insight);

    await refresh();

  });

}



async function refresh() {

  await loadData();

  renderMetrics();

  renderAnalysis();

}



function renderMetrics() {

  document.getElementById("metricInsights").textContent =
    insights.length;

  document.getElementById("metricForecasts").textContent =
    forecasts.length;

  document.getElementById("metricAutomations").textContent =
    automations.length;

}



function renderAnalysis() {

  const container = document.getElementById("aiAnalysisView");

  container.innerHTML = "";

  insights.forEach(i => {

    const card = document.createElement("div");

    card.className = "ai-insight";

    card.innerHTML = `
      <strong>${i.title}</strong>
      <p>${i.description}</p>
    `;

    container.appendChild(card);

  });

}