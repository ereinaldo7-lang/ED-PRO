import { getAllEmployees } from "../../../offline/indexedDB.js";
import { saveAttendance, getAttendanceByEmployeeAndMonth } from "../../../offline/indexedDB.js";

const STANDARD_DAILY_HOURS = 8;
const WORK_START_HOUR = 9;

export async function init() {

  const employeeSelect = document.getElementById("attendanceEmployee");
  const monthSelect = document.getElementById("attendanceMonth");
  const yearSelect = document.getElementById("attendanceYear");

  const clockInBtn = document.getElementById("clockInBtn");
  const clockOutBtn = document.getElementById("clockOutBtn");

  const tableBody = document.getElementById("attendanceTableBody");

  const totalWorkedHoursEl = document.getElementById("totalWorkedHours");
  const totalOvertimeEl = document.getElementById("totalOvertime");
  const totalAbsencesEl = document.getElementById("totalAbsences");
  const totalDelaysEl = document.getElementById("totalDelays");

  await populateEmployees(employeeSelect);
  populateMonths(monthSelect);
  populateYears(yearSelect);

  clockInBtn.addEventListener("click", async () => {
    await registerClock(employeeSelect.value, "in");
    loadAttendance();
  });

  clockOutBtn.addEventListener("click", async () => {
    await registerClock(employeeSelect.value, "out");
    loadAttendance();
  });

  employeeSelect.addEventListener("change", loadAttendance);
  monthSelect.addEventListener("change", loadAttendance);
  yearSelect.addEventListener("change", loadAttendance);

  async function loadAttendance() {

    const employeeId = employeeSelect.value;
    const month = monthSelect.value;
    const year = yearSelect.value;

    if (!employeeId) return;

    const records = await getAttendanceByEmployeeAndMonth(employeeId, month, year);

    tableBody.innerHTML = "";

    let totalWorkedMinutes = 0;
    let totalOvertimeMinutes = 0;
    let totalAbsences = 0;
    let totalDelays = 0;

    records.forEach(record => {

      const workedMinutes = calculateWorkedMinutes(record.clockIn, record.clockOut);
      const overtimeMinutes = Math.max(0, workedMinutes - (STANDARD_DAILY_HOURS * 60));

      if (!record.clockIn) totalAbsences++;
      if (record.clockIn && new Date(record.clockIn).getHours() > WORK_START_HOUR) totalDelays++;

      totalWorkedMinutes += workedMinutes;
      totalOvertimeMinutes += overtimeMinutes;

      tableBody.innerHTML += `
        <tr>
          <td>${formatDate(record.date)}</td>
          <td>${formatTime(record.clockIn)}</td>
          <td>${formatTime(record.clockOut)}</td>
          <td>${minutesToHours(workedMinutes)}</td>
          <td>${record.status || "Presente"}</td>
        </tr>
      `;
    });

    totalWorkedHoursEl.textContent = minutesToHours(totalWorkedMinutes);
    totalOvertimeEl.textContent = minutesToHours(totalOvertimeMinutes);
    totalAbsencesEl.textContent = totalAbsences;
    totalDelaysEl.textContent = totalDelays;
  }

}

// =======================
// REGISTO DE PONTO
// =======================

async function registerClock(employeeId, type) {

  const now = new Date();
  const dateStr = now.toISOString().split("T")[0];

  let record = {
    employeeId,
    date: dateStr,
    clockIn: null,
    clockOut: null,
    status: "Presente"
  };

  if (type === "in") record.clockIn = now.toISOString();
  if (type === "out") record.clockOut = now.toISOString();

  await saveAttendance(record);
}

// =======================
// CÁLCULOS
// =======================

function calculateWorkedMinutes(clockIn, clockOut) {
  if (!clockIn || !clockOut) return 0;
  return (new Date(clockOut) - new Date(clockIn)) / 60000;
}

function minutesToHours(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return `${h}h ${m}m`;
}

// =======================
// UTILITÁRIOS
// =======================

async function populateEmployees(select) {
  const employees = await getAllEmployees();
  employees.forEach(emp => {
    const option = document.createElement("option");
    option.value = emp.id;
    option.textContent = emp.name;
    select.appendChild(option);
  });
}

function populateMonths(select) {
  const months = [
    "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
    "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"
  ];
  months.forEach((m, i) => {
    const option = document.createElement("option");
    option.value = i + 1;
    option.textContent = m;
    select.appendChild(option);
  });
}

function populateYears(select) {
  const currentYear = new Date().getFullYear();
  for (let i = currentYear - 2; i <= currentYear + 2; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i;
    select.appendChild(option);
  }
}

function formatTime(dateStr) {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString();
}