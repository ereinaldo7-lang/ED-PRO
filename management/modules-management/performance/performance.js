const DB_NAME = "wela_management_db";
const DB_VERSION = 30;

const STORE_PERFORMANCE = "hr_performance";
const STORE_EMPLOYEES = "employees";

let db;

document.addEventListener("DOMContentLoaded", () => {
  initHRPerformance();
});

function initHRPerformance() {

  const root = document.querySelector(".hr-performance-container");
  if (!root) return;

  openDatabase();
}

function openDatabase() {

  const request = indexedDB.open(DB_NAME, DB_VERSION);

  request.onupgradeneeded = (event) => {

    db = event.target.result;

    if (!db.objectStoreNames.contains(STORE_PERFORMANCE)) {

      db.createObjectStore(STORE_PERFORMANCE, {
        keyPath: "id"
      });

    }

  };

  request.onsuccess = (event) => {

    db = event.target.result;

    loadEmployees();
    renderPerformance();
    renderStats();
    setupForm();

  };

  request.onerror = () => {
    console.error("Erro ao abrir IndexedDB");
  };

}

function generateId() {
  return crypto.randomUUID();
}

function setupForm() {

  const form = document.getElementById("performanceForm");

  if (!form) return;

  form.addEventListener("submit", (e) => {

    e.preventDefault();

    const employeeId = document.getElementById("employeeSelect").value;
    const period = document.getElementById("evaluationPeriod").value;
    const score = Number(document.getElementById("performanceScore").value);
    const goals = document.getElementById("performanceGoals").value;
    const feedback = document.getElementById("managerFeedback").value;

    if (!employeeId || !period) return;

    const tx = db.transaction(STORE_PERFORMANCE, "readwrite");
    const store = tx.objectStore(STORE_PERFORMANCE);

    const record = {
      id: generateId(),
      employeeId,
      period,
      score,
      goals,
      feedback,
      createdAt: new Date().toISOString()
    };

    store.add(record);

    tx.oncomplete = () => {

      form.reset();

      renderPerformance();
      renderStats();

    };

  });

}

function loadEmployees() {

  const select = document.getElementById("employeeSelect");
  if (!select) return;

  const tx = db.transaction(STORE_EMPLOYEES, "readonly");
  const store = tx.objectStore(STORE_EMPLOYEES);

  const request = store.getAll();

  request.onsuccess = () => {

    select.innerHTML = '<option value="">Selecionar colaborador</option>';

    request.result.forEach(emp => {

      const option = document.createElement("option");

      option.value = emp.id;
      option.textContent = emp.name || emp.employeeName;

      select.appendChild(option);

    });

  };

}

function renderPerformance() {

  const list = document.getElementById("performanceList");
  if (!list) return;

  list.innerHTML = "";

  const tx = db.transaction(STORE_PERFORMANCE, "readonly");
  const store = tx.objectStore(STORE_PERFORMANCE);

  const request = store.getAll();

  request.onsuccess = () => {

    const data = request.result;

    data.forEach(item => {

      const li = document.createElement("li");

      li.innerHTML = `
        <strong>${item.period}</strong> 
        | Score: ${item.score}
      `;

      list.appendChild(li);

    });

  };

}

function renderStats() {

  const stats = document.getElementById("performanceStats");
  if (!stats) return;

  const tx = db.transaction(STORE_PERFORMANCE, "readonly");
  const store = tx.objectStore(STORE_PERFORMANCE);

  const request = store.getAll();

  request.onsuccess = () => {

    const data = request.result;

    const total = data.length;

    const avg = total
      ? (data.reduce((a, b) => a + (b.score || 0), 0) / total).toFixed(2)
      : 0;

    const highPerformance = data.filter(p => p.score >= 80).length;

    stats.innerHTML = `
      <p>Total de Avaliações: ${total}</p>
      <p>Média de Desempenho: ${avg}</p>
      <p>Alta Performance (>=80): ${highPerformance}</p>
    `;

  };

}