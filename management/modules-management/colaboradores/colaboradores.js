import {
  addEmployee,
  getEmployeesByStore,
  deleteEmployee,
  getActiveStore
} from "../../../offline/indexedDB.js";

let employees = [];
let activeStoreId = null;
let employeesBody = null;

function getOrgStructure() {

  const data = JSON.parse(localStorage.getItem("wena_org_structure"));

  if (!data) {
    return { departments: [], positions: [] };
  }

  return data;
}

function loadOrgOptions() {

  const { departments, positions } = getOrgStructure();

  const deptSelect = document.getElementById("empDepartment");
  const roleSelect = document.getElementById("empRole");

  deptSelect.innerHTML = "";
  roleSelect.innerHTML = "";

  departments.forEach(d => {
    deptSelect.appendChild(new Option(d.name, d.name));
  });

  positions.forEach(p => {
    roleSelect.appendChild(new Option(p.name, p.name));
  });
}
export async function init() {

  employeesBody = document.getElementById("employeesBody");
  activeStoreId = await getActiveStore();
  if (!activeStoreId) return;


  loadOrgOptions();
  await loadEmployees();

  // Botão fechar perfil (seguro)
  const closeBtn = document.getElementById("closeProfile");
  if (closeBtn) {
    closeBtn.addEventListener("click", closeProfile);
  }

  document.getElementById("addEmployeeBtn")
    .addEventListener("click", openModal);

  document.getElementById("closeModal")
    .addEventListener("click", closeModal);

  document.getElementById("saveEmployee")
    .addEventListener("click", saveEmployee);

  document.getElementById("searchEmployee")
    .addEventListener("input", handleSearch);

  document.getElementById("filterStatus")
    .addEventListener("change", handleFilter);
}

async function loadEmployees() {
  employees = await getEmployeesByStore(activeStoreId) || [];
  renderTable(employees);
}

function renderTable(data) {

  employeesBody.innerHTML = "";

  data.forEach(emp => {

    const tr = document.createElement("tr");
    tr.style.cursor = "pointer";
    tr.onclick = () => openProfile(emp);

    const tdNumber = createCell(emp.employeeNumber);
    const tdName = createCell(emp.personal?.fullName || "-");
    const tdRole = createCell(emp.job?.role || "-");
    const tdDepartment = createCell(emp.job?.department || "-");

    const salary = emp.job?.baseSalary || 0;
    const tdSalary = createCell(salary.toFixed(2) + " €");

    const tdStatus = createCell(emp.job?.status || "active");

    const tdActions = document.createElement("td");

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Eliminar";
    deleteBtn.className = "delete-btn";

    deleteBtn.onclick = async (e) => {
      e.stopPropagation(); // impede abrir perfil
      await deleteEmployee(emp.id);
      await loadEmployees();
    };

    tdActions.appendChild(deleteBtn);

    tr.appendChild(tdNumber);
    tr.appendChild(tdName);
    tr.appendChild(tdRole);
    tr.appendChild(tdDepartment);
    tr.appendChild(tdSalary);
    tr.appendChild(tdStatus);
    tr.appendChild(tdActions);

    employeesBody.appendChild(tr);
  });
}

function createCell(text) {
  const td = document.createElement("td");
  td.textContent = text;
  return td;
}

function handleSearch(e) {
  const term = e.target.value.toLowerCase();

  const filtered = employees.filter(emp =>
    emp.personal?.fullName?.toLowerCase().includes(term)
  );

  renderTable(filtered);
}

function handleFilter(e) {
  const status = e.target.value;
  if (!status) return renderTable(employees);

  renderTable(
    employees.filter(emp =>
      emp.job?.status === status
    )
  );
}

function generateEmployeeNumber() {
  const numbers = employees.map(e => {
    const raw = e.employeeNumber?.replace("EMP-", "");
    return parseInt(raw) || 0;
  });

  const max = Math.max(0, ...numbers);
  return "EMP-" + String(max + 1).padStart(4, "0");
}

function openModal() {
  document.getElementById("employeeModal")
    .classList.remove("hidden");
}

function closeModal() {
  document.getElementById("employeeModal")
    .classList.add("hidden");
}

function validateEmployee(fullName, salary, email) {

  if (!fullName || fullName.length < 3) {
    alert("Nome inválido.");
    return false;
  }

  if (isNaN(salary) || salary <= 0) {
    alert("Salário inválido.");
    return false;
  }

  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    alert("Email inválido.");
    return false;
  }

  return true;
}

async function saveEmployee() {

  const fullName = document.getElementById("empFullName").value.trim();
  const salary = parseFloat(document.getElementById("empSalary").value);
  const email = document.getElementById("empEmail").value;

  if (!validateEmployee(fullName, salary, email)) return;

  const employee = {

    id: crypto.randomUUID(),
    storeId: activeStoreId,
    employeeNumber: generateEmployeeNumber(),

    personal: {
      fullName,
      birthDate: document.getElementById("empBirthDate").value,
      gender: document.getElementById("empGender").value,
      nationality: document.getElementById("empNationality").value,
      nif: document.getElementById("empNif").value,
      socialSecurity: document.getElementById("empSocialSecurity").value,
      idNumber: document.getElementById("empIdNumber").value,
      idValidity: document.getElementById("empIdValidity").value,
      phone: document.getElementById("empPhone").value,
      email,
      address: document.getElementById("empAddress").value,
      emergencyContact: document.getElementById("empEmergency").value
    },

    job: {
      contractType: document.getElementById("empContractType").value,
      admissionDate: document.getElementById("empAdmissionDate").value,
      endDate: document.getElementById("empEndDate").value,
      role: document.getElementById("empRole").value,
      department: document.getElementById("empDepartment").value,
      baseSalary: salary,
      workRegime: document.getElementById("empWorkRegime").value,
      status: "active"
    },

    createdAt: new Date().toISOString()
  };

  await addEmployee(employee);

  closeModal();
  await loadEmployees();
}

/* =========================
   PERFIL DO COLABORADOR
========================= */

function openProfile(emp) {

  document.getElementById("profileName").textContent =
    emp.personal?.fullName || "-";

  document.getElementById("profileNif").textContent =
    emp.personal?.nif || "-";

  document.getElementById("profileEmail").textContent =
    emp.personal?.email || "-";

  document.getElementById("profilePhone").textContent =
    emp.personal?.phone || "-";

  document.getElementById("profileRole").textContent =
    emp.job?.role || "-";

  document.getElementById("profileDepartment").textContent =
    emp.job?.department || "-";

  const salary = emp.job?.baseSalary || 0;
  document.getElementById("profileSalary").textContent =
    salary.toFixed(2) + " €";

  document.getElementById("employeeProfilePanel")
    .classList.remove("hidden");
}

function closeProfile() {
  document.getElementById("employeeProfilePanel")
    .classList.add("hidden");
}