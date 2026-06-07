import { 
  getEmployeesByStore, 
  getActiveStore,
  updateEmployee
} from "../../../offline/indexedDB.js";

async function getEmployees() {

  const storeId = await getActiveStore();
  if (!storeId) return [];

  return await getEmployeesByStore(storeId) || [];
}



export function init() {

  
  const root = document.querySelector(".org-container");
  if (!root) return;

  const storageKey = "wena_org_structure";

 let state = JSON.parse(localStorage.getItem(storageKey)) || {
  departments: [],
  positions: []
};

let employeesCache = [];

async function loadEmployees() {
  employeesCache = await getEmployees();
}
  function saveState() {
    localStorage.setItem(storageKey, JSON.stringify(state));
    renderAll();
  }

  function generateId() {
    return crypto.randomUUID();
  }

  // ========================
  // ELEMENTOS
  // ========================

const departmentForm = document.getElementById("departmentForm");
const positionForm = document.getElementById("positionForm");
const employeeForm = document.getElementById("employeeForm");

const filterDept = document.getElementById("filterDept");
  
filterDept.addEventListener("change", renderEmployees);
  // ========================
  // DEPARTAMENTOS
  // ========================

  departmentForm.addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("deptName").value.trim();
    const desc = document.getElementById("deptDesc").value.trim();
    if (!name) return;

    state.departments.push({
      id: generateId(),
      name,
      description: desc
    });

    departmentForm.reset();
    saveState();
  });

  // ========================
  // CARGOS
  // ========================

  positionForm.addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("positionName").value.trim();
    const deptId = document.getElementById("positionDept").value;
    const desc = document.getElementById("positionDesc").value.trim();

    if (!name || !deptId) return;

    state.positions.push({
      id: generateId(),
      name,
      departmentId: deptId,
      description: desc
    });

    positionForm.reset();
    saveState();
  });

  // ========================
  // COLABORADORES
  // ========================

  if (employeeForm) {

  employeeForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const employeeId = document.getElementById("employeeSelect").value;
    const positionId = document.getElementById("employeePosition").value;
    const supervisorId = document.getElementById("employeeSupervisor").value || null;

    if (employeeId === supervisorId) {
  alert("Um colaborador não pode ser supervisor de si mesmo.");
  return;
}
    if (!employeeId || !positionId) {
      alert("Selecione colaborador e cargo.");
      return;
    }

   const employees = employeesCache;
    const emp = employees.find(e => e.id === employeeId);

    if (!emp) return;

    const position = state.positions.find(p => p.id === positionId);
    const dept = state.departments.find(d => d.id === position?.departmentId);

    if (!position) return;

    emp.job.role = position.name;
    emp.job.department = dept?.name || "";
    emp.supervisorId = supervisorId;

    await updateEmployee(emp);

    employeeForm.reset();

    await renderAll();

  });

}
  async function loadEmployeeOptions() {

  const select = document.getElementById("employeeSelect");
  const supervisorSelect = document.getElementById("employeeSupervisor");

 const employees = employeesCache;

  select.innerHTML = `<option value="">Selecionar colaborador</option>`;
  supervisorSelect.innerHTML = `<option value="">Sem Supervisor</option>`;

  employees.forEach(emp => {

    const name = emp.personal?.fullName || "Sem nome";

    select.appendChild(new Option(name, emp.id));
    supervisorSelect.appendChild(new Option(name, emp.id));

  });

}
async function buildTree(parentId = null) {

  const employees = employeesCache;
  const children = employees.filter(e => (e.supervisorId || null) === parentId);

  if (!children.length) return "";

 let html = "<ul class='org-level'>";

  for (const emp of children) {

    const name = emp.personal?.fullName || "Sem nome";
    const role = emp.job?.role || "";
    const dept = emp.job?.department || "";

    html += `
  <li class="org-node">
   <div class="node-card"

      <div class="node-name">${name}</div>

      <div class="node-role">${role || "Sem cargo"}</div>

      <div class="node-dept">${dept || ""}</div>

    </div>
`;

    html += await buildTree(emp.id);

    html += "</li>";

  }

  html += "</ul>";

  return html;
}

async function renderTree() {

  const tree = await buildTree(null);

  document.getElementById("orgTree").innerHTML = tree || "<p>Sem hierarquia definida</p>";

}

  // ========================
  // RENDER
  // ========================

  async function renderEmployees() {

  const list = document.getElementById("employeeList");
  const employees = employeesCache;

  list.innerHTML = "";

  const selectedDept = filterDept.value;

  employees.forEach(emp => {

    const dept = emp.job?.department;
    const role = emp.job?.role;

    const deptObj = state.departments.find(d => d.name === dept);

if (selectedDept && deptObj?.id !== selectedDept) return;

    const li = document.createElement("li");

li.textContent =
  `${emp.personal?.fullName || ""} | Cargo: ${role || "—"} | Departamento: ${dept || "—"}`;
    list.appendChild(li);
  });
}

function renderDepartments() {

  const list = document.getElementById("departmentList");
  const selectDept = document.getElementById("positionDept");

  list.innerHTML = "";
  selectDept.innerHTML = "";
  filterDept.innerHTML = `<option value="">Todos</option>`;

  state.departments.forEach(dept => {

    const li = document.createElement("li");

  li.innerHTML = `
<span class="item-name">${dept.name}</span>
<div class="item-actions">
<button class="edit-dept" data-id="${dept.id}">
<i class="fa-solid fa-pen"></i>
</button>
<button class="delete-dept" data-id="${dept.id}">
<i class="fa-solid fa-trash"></i>
</button>
</div>
`;

    list.appendChild(li);

    selectDept.appendChild(new Option(dept.name, dept.id));
    filterDept.appendChild(new Option(dept.name, dept.id));

  });

}

document.addEventListener("click", (e) => {

  if (e.target.classList.contains("delete-dept")) {

  const id = e.target.dataset.id;

  const used = state.positions.some(p => p.departmentId === id);

  if (used) {
    alert("Existem cargos ligados a este departamento.");
    return;
  }

  state.departments = state.departments.filter(d => d.id !== id);

  saveState();
}
  if (e.target.classList.contains("edit-dept")) {

    const id = e.target.dataset.id;

    const dept = state.departments.find(d => d.id === id);

    const newName = prompt("Novo nome do departamento:", dept.name);

    if (!newName) return;

    dept.name = newName;

    saveState();
  }

  if (e.target.classList.contains("delete-pos")) {

  const id = e.target.dataset.id;

  const pos = state.positions.find(p => p.id === id);

  const used = employeesCache.some(e => e.job?.role === pos?.name);

  if (used) {
    alert("Existem colaboradores neste cargo.");
    return;
  }

  state.positions = state.positions.filter(p => p.id !== id);

  saveState();

}
if (e.target.classList.contains("edit-pos")) {

  const id = e.target.dataset.id;

  const pos = state.positions.find(p => p.id === id);

  const newName = prompt("Novo nome do cargo:", pos.name);
  if (!newName) return;

  const deptList = state.departments
    .map((d,i)=>`${i+1}. ${d.name}`)
    .join("\n");

  const deptIndex = prompt(
    `Escolha o departamento:\n${deptList}`,
    state.departments.findIndex(d=>d.id===pos.departmentId)+1
  );

  const dept = state.departments[deptIndex-1];
  if (!dept) return;

  pos.name = newName;
  pos.departmentId = dept.id;

  saveState();

}
});

  function renderPositions() {

  const list = document.getElementById("positionList");
  const employeePosition = document.getElementById("employeePosition");

  list.innerHTML = "";
  employeePosition.innerHTML = "";

  state.positions.forEach(pos => {

    const dept = state.departments.find(d => d.id === pos.departmentId);

    const li = document.createElement("li");

li.innerHTML = `
<span class="item-name">
  ${pos.name} (${dept?.name || "Sem Dept"})
</span>

<div class="item-actions">

  <button class="edit-pos" data-id="${pos.id}">
    <i class="fa-solid fa-pen"></i>
  </button>

  <button class="delete-pos" data-id="${pos.id}">
    <i class="fa-solid fa-trash"></i>
  </button>

</div>
`;

    list.appendChild(li);

    employeePosition.appendChild(new Option(pos.name, pos.id));

  });

}

  

 function renderStats() {

  const employees = employeesCache;

  const withRole = employees.filter(e => e.job?.role).length;

  document.getElementById("orgStats").innerHTML = `
    <p>Departamentos: ${state.departments.length}</p>
    <p>Cargos: ${state.positions.length}</p>
    <p>Colaboradores: ${employees.length}</p>
    <p>Com cargo definido: ${withRole}</p>
  `;
}
 async function renderAll() {

  await loadEmployees();

  renderDepartments();
  renderPositions();
  await loadEmployeeOptions();
  await renderEmployees();
  await renderTree();
  renderStats();

}

  renderAll();
  
}