import { getEmployees ,
 getAllPerformance,
 getAttendance ,
 getPayroll } from "/offline/indexedDB.js";
import { loadModule } from "/core/router.js";
export function init() {

  const root = document.querySelector(".hr-dashboard");
  if (!root) return;

  initHRNavigation();

  renderHRDashboard();

}

function initHRNavigation() {

  const root = document.querySelector(".hr-wrapper");
  const buttons = root.querySelectorAll(".hr-card");

  buttons.forEach(btn => {


btn.addEventListener("click", () => {

  const section = btn.dataset.hr;

  loadModule(section);

});

  });

}

async function loadHRModule(module){

const cleanModule = module
.trim()
.replaceAll("/","");

const container=document.querySelector("#app");

if(!container){

console.error("Container não encontrado");

return;

}

try{

const html=await fetch(
`/management/modules/${cleanModule}/${cleanModule}.html`
);

if(!html.ok){

throw new Error("Módulo não encontrado: "+cleanModule);

}

const content=await html.text();

container.innerHTML=content;

const js=await import(
`/management/modules/${cleanModule}/${cleanModule}.js`
);

if(js.init){

js.init();

}

}catch(err){

console.error("Erro HR:",err);

}

}
async function renderHRDashboard() {

  try {

    await Promise.all([
      renderEmployeesMetric(),
      renderPerformanceMetric(),
      renderAttendanceMetric(),
      renderPayrollMetric()
    ]);

  } catch (error) {

    console.error("Erro ao carregar dashboard HR:", error);

  }

}

async function renderEmployeesMetric() {

  const el = document.getElementById("hrTotalEmployees");
  if (!el) return;

  try {

    const employees = await getEmployees();

    const total = Array.isArray(employees) ? employees.length : 0;

    el.textContent = total;

  } catch (err) {

    console.error("Erro ao carregar colaboradores:", err);
    el.textContent = "-";

  }

}

async function renderPerformanceMetric() {

  const el = document.getElementById("hrAvgPerformance");
  if (!el) return;

  try {

    const data = await getAllPerformance();

    if (!data || data.length === 0) {

      el.textContent = "0";
      return;

    }

    const totalScore = data.reduce((sum, item) => {
      return sum + (item.score || 0);
    }, 0);

    const avg = (totalScore / data.length).toFixed(1);

    el.textContent = avg;

  } catch (err) {

    console.error("Erro ao carregar desempenho:", err);
    el.textContent = "-";

  }

}

async function renderAttendanceMetric() {

  const el = document.getElementById("hrAttendance");
  if (!el) return;

  try {

    const records = await getAttendance();

    if (!records || records.length === 0) {

      el.textContent = "0";
      return;

    }

    const present = records.filter(r => r.status === "present").length;

    el.textContent = present;

  } catch (err) {

    console.error("Erro ao carregar assiduidade:", err);
    el.textContent = "-";

  }

}

async function renderPayrollMetric(){

  const el = document.getElementById("hrPayrollTotal");
  if(!el) return;

  try{

    const payroll = await getPayroll();

    if(!Array.isArray(payroll) || payroll.length === 0){
      el.textContent = "0";
      return;
    }

    const total = payroll.reduce((sum,item)=>{
      return sum + (item.salary || 0);
    },0);

    el.textContent = total;

  }catch(err){

    console.error("Erro payroll:",err);
    el.textContent = "0";

  }

}