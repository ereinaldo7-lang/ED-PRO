import { getAllEmployees } from "../../../offline/indexedDB.js";

const SS_EMPLOYEE_RATE = 0.11;     // 11% trabalhador
const SS_EMPLOYER_RATE = 0.2375;   // 23,75% empresa

// Tabela simplificada de IRS (exemplo técnico)
const IRS_BRACKETS = [
  { limit: 1000, rate: 0.10 },
  { limit: 2000, rate: 0.15 },
  { limit: Infinity, rate: 0.20 }
];

export async function init() {

  const monthSelect = document.getElementById("payrollMonth");
  const yearSelect = document.getElementById("payrollYear");
  const generateBtn = document.getElementById("generatePayrollBtn");
  const tableBody = document.getElementById("payrollTableBody");

  const totalGrossEl = document.getElementById("totalGross");
  const totalDeductionsEl = document.getElementById("totalDeductions");
  const totalNetEl = document.getElementById("totalNet");
  const totalCompanyCostEl = document.getElementById("totalCompanyCost");

  populateMonths(monthSelect);
  populateYears(yearSelect);

  generateBtn.addEventListener("click", async () => {

    const employees = await getAllEmployees();
    tableBody.innerHTML = "";

    let totalGross = 0;
    let totalDeductions = 0;
    let totalNet = 0;
    let totalCompanyCost = 0;

    employees.forEach(emp => {

      const payroll = calculateEmployeePayroll(emp);

      totalGross += payroll.gross;
      totalDeductions += payroll.totalDeductions;
      totalNet += payroll.net;
      totalCompanyCost += payroll.totalCompanyCost;

      tableBody.innerHTML += `
        <tr>
          <td>${emp.name}</td>
          <td>${formatCurrency(payroll.base)}</td>
          <td>${formatCurrency(payroll.bonus)}</td>
          <td>${formatCurrency(payroll.overtime)}</td>
          <td>${formatCurrency(payroll.mealAllowance)}</td>
          <td>${formatCurrency(payroll.gross)}</td>
          <td>${formatCurrency(payroll.ssEmployee)}</td>
          <td>${formatCurrency(payroll.irs)}</td>
          <td>${formatCurrency(payroll.totalDeductions)}</td>
          <td>${formatCurrency(payroll.net)}</td>
          <td>${formatCurrency(payroll.ssEmployer)}</td>
          <td>${formatCurrency(payroll.totalCompanyCost)}</td>
        </tr>
      `;
    });

    totalGrossEl.textContent = formatCurrency(totalGross);
    totalDeductionsEl.textContent = formatCurrency(totalDeductions);
    totalNetEl.textContent = formatCurrency(totalNet);
    totalCompanyCostEl.textContent = formatCurrency(totalCompanyCost);

  });

}

// ===============================
// CÁLCULO PRINCIPAL
// ===============================

function calculateEmployeePayroll(emp) {

  const base = Number(emp.salary || 0);
  const bonus = Number(emp.bonus || 0);
  const overtime = Number(emp.overtime || 0);
  const mealAllowance = Number(emp.mealAllowance || 0);

  const gross = base + bonus + overtime + mealAllowance;

  const ssEmployee = gross * SS_EMPLOYEE_RATE;

  const taxableIncome = gross - ssEmployee;
  const irs = calculateIRS(taxableIncome);

  const totalDeductions = ssEmployee + irs;
  const net = gross - totalDeductions;

  const ssEmployer = gross * SS_EMPLOYER_RATE;
  const totalCompanyCost = gross + ssEmployer;

  return {
    base,
    bonus,
    overtime,
    mealAllowance,
    gross,
    ssEmployee,
    irs,
    totalDeductions,
    net,
    ssEmployer,
    totalCompanyCost
  };
}

// ===============================
// IRS SIMPLIFICADO
// ===============================

function calculateIRS(taxableIncome) {
  for (let bracket of IRS_BRACKETS) {
    if (taxableIncome <= bracket.limit) {
      return taxableIncome * bracket.rate;
    }
  }
  return 0;
}

// ===============================
// PERÍODO
// ===============================

function populateMonths(select) {
  const months = [
    "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
    "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"
  ];

  const currentMonth = new Date().getMonth();

  months.forEach((m, i) => {
    const option = document.createElement("option");
    option.value = i + 1;
    option.textContent = m;
    if (i === currentMonth) option.selected = true;
    select.appendChild(option);
  });
}

function populateYears(select) {
  const currentYear = new Date().getFullYear();

  for (let i = currentYear - 3; i <= currentYear + 2; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i;
    if (i === currentYear) option.selected = true;
    select.appendChild(option);
  }
}

// ===============================
// UTILITÁRIOS
// ===============================

function formatCurrency(value) {
  return value.toFixed(2) + "kz";
}