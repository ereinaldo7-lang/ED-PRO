import {
  addEvent,
  getEvents,
  updateEvent,
  deleteEvent,
  getAlerts
} from "../../../offline/indexedDB.js";

let events = [];
let alerts = [];


export async function init() {

  await loadData();

  initNavigation();

  initNewEvent();

  renderMetrics();

  renderDayView();

}



async function loadData() {

  events = await getEvents() || [];

  alerts = await getAlerts() || [];

}



function initNavigation() {

  const buttons = document.querySelectorAll(".agenda-card");

  buttons.forEach(btn => {

    btn.addEventListener("click", () => {

      document
        .querySelectorAll(".agenda-card")
        .forEach(b => b.classList.remove("active"));

      btn.classList.add("active");

      const view = btn.dataset.agenda;

      switchView(view);

    });

  });

}



function switchView(view) {

  document
    .querySelectorAll(".agenda-view")
    .forEach(v => v.classList.remove("active"));

  if (view === "day") {

    document.getElementById("agendaDayView").classList.add("active");
    renderDayView();

  }

  if (view === "week") {

    document.getElementById("agendaWeekView").classList.add("active");

  }

  if (view === "month") {

    document.getElementById("agendaMonthView").classList.add("active");

  }

  if (view === "alerts") {

    document.getElementById("agendaAlertsView").classList.add("active");

  }

}



function initNewEvent() {

  const btn = document.getElementById("newEventBtn");

  if (!btn) return;

  btn.addEventListener("click", async () => {

    const title = prompt("Título do evento");

    if (!title) return;

    const event = {

      id: crypto.randomUUID(),
      title,
      description: "",
      startDate: new Date().toISOString(),
      endDate: null,
      storeId: null,
      createdAt: Date.now()

    };

    await addEvent(event);

    await refresh();

  });

}



async function refresh() {

  await loadData();

  renderMetrics();

  renderDayView();

}



function renderMetrics() {

  const today = new Date().toDateString();

  const todayEvents = events.filter(e =>
    new Date(e.startDate).toDateString() === today
  );

  document.getElementById("metricTodayEvents").textContent =
    todayEvents.length;

  document.getElementById("metricWeekEvents").textContent = events.length;

  document.getElementById("metricMonthEvents").textContent = events.length;

  document.getElementById("metricAlerts").textContent = alerts.length;

}



function renderDayView() {

  const container = document.getElementById("agendaDayView");

  if (!container) return;

  container.innerHTML = "";

  const today = new Date().toDateString();

  const todayEvents = events.filter(e =>
    new Date(e.startDate).toDateString() === today
  );

  todayEvents.forEach(event => {

    const card = document.createElement("div");

    card.className = "agenda-event";

    card.innerHTML = `
      <strong>${event.title}</strong>
      <small>${event.startDate}</small>
    `;

    card.onclick = () => editEvent(event);

    container.appendChild(card);

  });

}



async function editEvent(event) {

  const title = prompt("Editar evento", event.title);

  if (!title) return;

  event.title = title;

  await updateEvent(event);

  await refresh();

}