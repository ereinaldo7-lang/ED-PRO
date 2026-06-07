import {
  addTask,
  getTasks,
  updateTask,
  deleteTask,
  getTaskBoards,
  getTaskColumns
} from "../../../offline/indexedDB.js";

let tasks = [];
let boards = [];
let columns = [];


export async function init() {

  await loadData();

  initNavigation();

  initNewTaskButton();

  initFilters();

  renderMetrics();

  renderKanban();

}



async function loadData() {

  tasks = await getTasks() || [];

  boards = await getTaskBoards() || [];

  columns = await getTaskColumns() || [];

}



function initNavigation() {

  const buttons = document.querySelectorAll(".task-card");

  buttons.forEach(btn => {

    btn.addEventListener("click", () => {

      document
        .querySelectorAll(".task-card")
        .forEach(b => b.classList.remove("active"));

      btn.classList.add("active");

      const view = btn.dataset.task;

      switchView(view);

    });

  });

}



function switchView(view) {

  document
    .querySelectorAll(".task-view")
    .forEach(v => v.classList.remove("active"));

  if (view === "board") {

    document.getElementById("kanbanView").classList.add("active");
    renderKanban();

  }

  if (view === "list") {

    document.getElementById("listView").classList.add("active");
    renderList();

  }

  if (view === "calendar") {

    document.getElementById("calendarView").classList.add("active");
    renderCalendar();

  }

  if (view === "reports") {

    document.getElementById("reportsView").classList.add("active");
    renderReports();

  }

}



function initNewTaskButton() {

  const btn = document.getElementById("newTaskBtn");

  if (!btn) return;

  btn.addEventListener("click", async () => {

    const title = prompt("Título da tarefa");

    if (!title) return;

    const task = {

      id: crypto.randomUUID(),
      title,
      description: "",
      status: "todo",
      priority: "medium",
      createdAt: Date.now(),
      dueDate: null

    };

    await addTask(task);

    await refresh();

  });

}



function initFilters() {

  const search = document.getElementById("taskSearch");

  if (!search) return;

  search.addEventListener("input", renderList);

}



async function refresh() {

  await loadData();

  renderMetrics();

  renderKanban();

  renderList();

}



function renderMetrics() {

  const total = tasks.length;

  const progress = tasks.filter(t => t.status === "progress").length;

  const completed = tasks.filter(t => t.status === "done").length;

  const overdue = tasks.filter(t => {
    if (!t.dueDate) return false;
    return t.dueDate < Date.now() && t.status !== "done";
  }).length;


  document.getElementById("metricTotalTasks").textContent = total;
  document.getElementById("metricInProgress").textContent = progress;
  document.getElementById("metricCompleted").textContent = completed;
  document.getElementById("metricOverdue").textContent = overdue;

}



function renderKanban() {

  const container = document.getElementById("kanbanView");

  if (!container) return;

  container.innerHTML = "";

  const statuses = ["todo", "progress", "done"];

  statuses.forEach(status => {

    const column = document.createElement("div");
    column.className = "kanban-column";

    const title = document.createElement("h3");
    title.textContent = status;

    column.appendChild(title);

    const list = document.createElement("div");
    list.className = "kanban-tasks";

    const filtered = tasks.filter(t => t.status === status);

    filtered.forEach(task => {

      const card = document.createElement("div");
      card.className = "kanban-task";

      card.innerHTML = `
        <strong>${task.title}</strong>
        <small>${task.priority}</small>
      `;

      card.addEventListener("click", () => editTask(task));

      list.appendChild(card);

    });

    column.appendChild(list);

    container.appendChild(column);

  });

}



function renderList() {

  const container = document.getElementById("listView");

  if (!container) return;

  const search = document.getElementById("taskSearch").value.toLowerCase();

  const filtered = tasks.filter(t =>
    t.title.toLowerCase().includes(search)
  );

  container.innerHTML = "";

  filtered.forEach(task => {

    const row = document.createElement("div");

    row.className = "task-row";

    row.innerHTML = `
      <span>${task.title}</span>
      <span>${task.status}</span>
      <span>${task.priority}</span>
      <button data-id="${task.id}">Editar</button>
    `;

    row.querySelector("button").onclick = () => editTask(task);

    container.appendChild(row);

  });

}



function renderCalendar() {

  const container = document.getElementById("calendarView");

  if (!container) return;

  container.innerHTML = "<p>Calendário em desenvolvimento</p>";

}



function renderReports() {

  const container = document.getElementById("reportsView");

  if (!container) return;

  const completed = tasks.filter(t => t.status === "done").length;

  const open = tasks.filter(t => t.status !== "done").length;

  container.innerHTML = `
    <div class="task-report">
      <h3>Relatório</h3>
      <p>Tarefas abertas: ${open}</p>
      <p>Tarefas concluídas: ${completed}</p>
    </div>
  `;

}



async function editTask(task) {

  const title = prompt("Editar tarefa", task.title);

  if (!title) return;

  task.title = title;

  await updateTask(task);

  await refresh();

}