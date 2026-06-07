import { getSaleItemsBySale } from "../../../../offline/indexedDB.js";
import { getSalesByStore } from "../../../../offline/indexedDB.js";
import { addExpense, getExpensesByStore } from "../../../../offline/indexedDB.js";
import {
  getStores,
  getAllItems,
  getTaxes,
  savePricingProfile,
  getPricingProfiles
} from "../../../../offline/indexedDB.js";

import {
  addScheduledExpense,
  getScheduledExpensesByStore,
  updateScheduledExpense,
  deleteScheduledExpense
} from "../../../../offline/indexedDB.js";
import { getActiveStore } from "../../../../offline/indexedDB.js";
import { isPeriodClosed } from "../../../../offline/indexedDB.js";

export async function registerInventoryLossExpense({
  storeId,
  itemName,
  cost,
  quantity,
  reason = "Perda de Inventário"
}) {
  const amount = Number(cost || 0) * Number(quantity || 0);
  if (amount <= 0) return;

  await addExpense({
    id: crypto.randomUUID(),
    storeId,
    name: `${reason} - ${itemName}`,
    category: "stock-loss",
    type: "variable",
    expenseGroup: "stock",
    amount,
    createdAt: new Date().toISOString()
  });
}


// ===============================
// INIT
// ===============================

let storeSelect;

export async function init() {


  
const expenseName = document.getElementById("expense-name");
const expenseAmount = document.getElementById("expense-amount");
const documentInput = document.getElementById("expense-document");
const expenseCategory = document.getElementById("expense-category");
const expenseRepeat = document.getElementById("expense-repeat");
const addExpenseBtn = document.getElementById("btn-add-expense");
const expensesTable = document.getElementById("expenses-table");
  storeSelect = document.getElementById("finance-store");
  const tableBody = document.getElementById("finance-table-body");


  const goAccountingBtn = document.getElementById("go-accounting");

  
if (goAccountingBtn) {
  goAccountingBtn.addEventListener("click", () => {
    window.location.href = "#/accounting";
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

if (addExpenseBtn) {
  addExpenseBtn.addEventListener("click", async () => {

    const storeId = storeSelect.value;
if (!storeId) return;

const period = new Date().toISOString().slice(0,7);

const closed = await isPeriodClosed(storeId, period);

if (closed) {
  alert("Período fechado. Não é permitido alterar.");
  return;
}

    if (!storeSelect.value) return;

    const mode = document.querySelector('input[name="expense-mode"]:checked').value;
    const dueDate = document.getElementById("expense-due-date").value;
    const repeat = Number(document.getElementById("expense-repeat").value);
    

    let documentBase64 = null;

if (documentInput && documentInput.files.length > 0) {

  const file = documentInput.files[0];

  documentBase64 = await new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });

}


    if (!expenseName.value || !expenseAmount.value) {
      alert("Preenche nome e valor.");
      return;
    }

    // 🔹 DESPESA IMEDIATA
    if (!dueDate) {

     await addExpense({
  id: crypto.randomUUID(),
  storeId: storeSelect.value,
  name: expenseName.value,
  category: expenseCategory.value,
  type: mode,
  expenseGroup: "operational",
  amount: Number(expenseAmount.value),
  document: documentBase64,
  createdAt: new Date().toISOString()
});

      await refreshAll();
      return;
    }

    // 🔹 DESPESA PROGRAMADA
    await addScheduledExpense({
  id: crypto.randomUUID(),
  storeId: storeSelect.value,
  name: expenseName.value,
  category: expenseCategory.value,
  type: mode,
  expenseGroup: "operational",
  amount: Number(expenseAmount.value),
  dueDate,
  repeat,
  status: "pending",
  document: documentBase64,
  createdAt: new Date().toISOString()
});

    await renderExpenses();
    await renderExpenseAlerts();

  });
}

async function renderExpenses() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const scheduled = await getScheduledExpensesByStore(storeId);
  const paid = await getExpensesByStore(storeId);

  const fixedTable = document.getElementById("table-fixed");
  const variableTable = document.getElementById("table-variable");
  const operationalTable = document.getElementById("table-operational");
  const stockTable = document.getElementById("table-stock");

  fixedTable.innerHTML = "";
  variableTable.innerHTML = "";
  operationalTable.innerHTML = "";
  stockTable.innerHTML = "";

  const today = new Date().toISOString().split("T")[0];

  let pendingTotal = 0;
  let overdueTotal = 0;

  let totalToPay = 0;
  let totalPaid = 0;
  // =============================
  // 🔹 PROGRAMADAS
  // =============================
  scheduled.forEach(e => {

    let status = "Pendente";
    let rowClass = "";

   totalToPay += Number(e.amount);

    if (e.dueDate < today) {
      status = "Atrasada";
      overdueTotal += Number(e.amount);
      rowClass = "expense-overdue";
    } else {
      pendingTotal += Number(e.amount);
    }

    const tr = document.createElement("tr");
    tr.className = rowClass;

    if (e.type === "fixed") {

     tr.innerHTML = `
  <td>${e.name}</td>
  <td>${Number(e.amount).toFixed(2)}€</td>
  <td>${e.dueDate}</td>
  <td>${status}</td>
  <td>${e.repeat ? e.repeat + " meses" : "-"}</td>
  <td>
    <button class="btn-pay" data-id="${e.id}">Pagar</button>
  </td>
  <td>
    ${e.document 
      ? `<button class="btn-view-doc" data-doc="${e.document}">Ver</button>` 
      : "-"}
  </td>
`;

      fixedTable.appendChild(tr);

    } else {

      tr.innerHTML = `
        <td>${e.name}</td>
        <td>${Number(e.amount).toFixed(2)}€</td>
        <td>${e.dueDate}</td>
        <td>${status}</td>
        <td><button class="btn-pay" data-id="${e.id}">Pagar</button></td>
      `;

      variableTable.appendChild(tr);
    }

  });

  // =============================
  // 🔹 PAGAS
  // =============================
  paid.forEach(e => {

    const tr = document.createElement("tr");

    totalPaid += Number(e.amount);

    if (e.expenseGroup === "stock") {

      tr.innerHTML = `
        <td>${e.name}</td>
        <td>${Number(e.amount).toFixed(2)}€</td>
        <td>${new Date(e.createdAt).toLocaleDateString()}</td>
      `;

      stockTable.appendChild(tr);

    } else {

      tr.innerHTML = `
        <td>${e.name}</td>
        <td>${Number(e.amount).toFixed(2)}€</td>
        <td>${new Date(e.createdAt).toLocaleDateString()}</td>
      `;

      operationalTable.appendChild(tr);
    }

  });

  const pendingEl = document.getElementById("expense-pending-total");
const overdueEl = document.getElementById("expense-overdue-total");

if (pendingEl) {
  pendingEl.textContent = pendingTotal.toFixed(2);
}

if (overdueEl) {
  overdueEl.textContent = overdueTotal.toFixed(2);
}

const totalToPayEl = document.getElementById("expense-total-to-pay");
const totalPaidEl = document.getElementById("expense-total-paid");

if (totalToPayEl) {
  totalToPayEl.textContent = totalToPay.toFixed(2);
}

if (totalPaidEl) {
  totalPaidEl.textContent = totalPaid.toFixed(2);
}

await renderFixedMonthlyTotal();
}


async function renderFixedMonthlyTotal() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const scheduled = await getScheduledExpensesByStore(storeId);

  const monthly = scheduled
    .filter(e => e.type === "fixed")
    .reduce((acc, e) => acc + Number(e.amount), 0);

  document.getElementById("expense-fixed-monthly")
    .textContent = monthly.toFixed(2);
}

let financeChart;

function renderChart(operational, stock) {

  const ctx = document.getElementById("finance-chart");

  if (!ctx) return;

  if (financeChart) {
    financeChart.destroy();
  }

  financeChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Operacional", "Stock"],
      datasets: [{
        label: "Total",
        data: [operational, stock]
      }]
    },
    options: {
      responsive: true
    }
  });
}

  const profileNameInput = document.getElementById("pp-name");
  const profitInput = document.getElementById("pp-profit");
  const taxSelect = document.getElementById("pp-tax");
  const taxIncludedInput = document.getElementById("pp-tax-included");

  // ✅ ID CORRIGIDO AQUI
  const saveProfileBtn = document.getElementById("btn-save-pricing-profile");

  const profileList = document.getElementById("pricing-profile-list");

  // 🔒 SEGURANÇA — evita erro no router
  if (!storeSelect || !tableBody) return;

  storeSelect.addEventListener("change", async () => {
 await renderProfiles();
await renderExpenses();
await renderDRE();
await renderAssets();
await renderBalance();
await renderCashFlow();
await renderStockAnalytics();
await renderProductPerformance();
});
await renderExpenseAlerts();
storeSelect.addEventListener("change", renderDRE);
  // ===============================
  // LOJAS
  // ===============================
    await loadStores();
    await loadTaxesForProfiles();
    await renderProfiles();
    await renderExpenses();
    await renderDRE();
    await renderAssets();
    await renderBalance();
    await renderCashFlow();
    await renderStockAnalytics();

  storeSelect.addEventListener("change", loadItems);

  // 🔒 proteção extra
  if (saveProfileBtn) {
    saveProfileBtn.addEventListener("click", saveProfile);
  }
async function refreshAll() {
  await renderExpenses();
  await renderDRE();
  await renderAssets();
  await renderBalance();
  await renderCashFlow();
  await renderStockAnalytics();
  await renderProductPerformance();
  await renderKPIs();
  await renderMonthlyChart();
  await renderExpiryRisk();
}
  // ===============================
  // LOJAS
  // ===============================
  async function loadStores() {

  const stores = await getStores();
  const activeStoreId = await getActiveStore();

  storeSelect.innerHTML = `
    <option value="">Selecione a loja</option>
  `;

  stores.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.name;
    storeSelect.appendChild(opt);
  });

  // 🔹 aplicar loja ativa automaticamente
  if (activeStoreId && stores.find(s => s.id === activeStoreId)) {
    storeSelect.value = activeStoreId;
  }

}

  // ===============================
  // ITENS POR LOJA
  // ===============================
  async function loadItems() {
    const storeId = storeSelect.value;
    if (!storeId) return;

    const items = await getAllItems();
    const storeItems = items.filter(i => i.storeId === storeId);

    tableBody.innerHTML = "";

    storeItems.forEach(item => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${item.name}</td>
        <td>${item.type}</td>
        <td>${item.price ?? "-"}</td>
      `;

      tableBody.appendChild(tr);
    });
  }

  // ===============================
  // TAXAS PARA PERFIS
  // ===============================
  async function loadTaxesForProfiles() {
    const taxes = await getTaxes();

    taxSelect.innerHTML = `<option value="">Sem imposto</option>`;

    taxes.forEach(t => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = `${t.name} (${t.rate}%)`;
      taxSelect.appendChild(opt);
    });
  }

  // ===============================
  // GUARDAR PERFIL
  // ===============================
  async function saveProfile() {

    if (!profileNameInput.value) {
      alert("Nome do perfil é obrigatório");
      return;
    }

    const profile = {
      id: crypto.randomUUID(),
      name: profileNameInput.value,
      profitPercent: Number(profitInput.value) || 0,
      taxId: taxSelect.value || null,
      taxIncluded: taxIncludedInput.checked
    };

    await savePricingProfile(profile);

    // reset form
    profileNameInput.value = "";
    profitInput.value = "";
    taxSelect.value = "";
    taxIncludedInput.checked = false;

    await renderProfiles();
    await renderKPIs();
    await renderMonthlyChart();
  }

  // ===============================
  // LISTAR PERFIS
  // ===============================
  async function renderProfiles() {

    const profiles = await getPricingProfiles();
    profileList.innerHTML = "";

    if (!profiles.length) {
      profileList.innerHTML = "<li>Nenhum perfil criado</li>";
      return;
    }

    profiles.forEach(p => {

      const li = document.createElement("li");

      li.textContent =
        `${p.name} — lucro ${p.profitPercent}%` +
        (p.taxIncluded ? " (imposto incluído)" : "");

      profileList.appendChild(li);

    });
  }

  // ===============================
// ALERTAS DE DESPESAS
// ===============================
async function renderExpenseAlerts() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const container = document.getElementById("expense-alerts");
  if (!container) return;

  container.innerHTML = "";

  const scheduled = await getScheduledExpensesByStore(storeId);

  const today = new Date().toISOString().split("T")[0];

  const dueExpenses = scheduled.filter(e =>
    e.status === "pending" && e.dueDate <= today
  );

  if (!dueExpenses.length) {
    container.innerHTML = "<p>Sem despesas vencidas.</p>";
    return;
  }

  dueExpenses.forEach(expense => {

    const div = document.createElement("div");
    div.className = "expense-alert";

    div.innerHTML = `
      <strong>${expense.name}</strong> - ${expense.amount.toFixed(2)}€
      <br>
      Vencimento: ${expense.dueDate}
      <br><br>
      <button data-id="${expense.id}" class="btn-pay">Pagar</button>
      <button data-id="${expense.id}" class="btn-postpone">Adiar</button>
      <hr>
    `;

    container.appendChild(div);
  });
}



async function renderAssets() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  // ======================
  // 1️⃣ CAIXA
  // ======================
  const sales = await getSalesByStore(storeId);

  let cash = 0;

  sales.forEach(s => {
    cash += Number(s.total);
  });

  // ======================
  // 2️⃣ ESTOQUE
  // ======================
  const items = await getAllItems();
  const storeItems = items.filter(i => i.storeId === storeId);

  let stockValue = 0;

  storeItems.forEach(i => {
    if (i.type === "product") {
      stockValue += (Number(i.cost) || 0) * (Number(i.stock) || 0);
    }
  });

  const totalAssets = cash + stockValue;

  document.getElementById("asset-cash").textContent = cash.toFixed(2);
  document.getElementById("asset-stock").textContent = stockValue.toFixed(2);
  document.getElementById("asset-total").textContent = totalAssets.toFixed(2);
}
async function renderBalance() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  // Ativos
  const assetCash = Number(document.getElementById("asset-cash").textContent) || 0;
  const assetStock = Number(document.getElementById("asset-stock").textContent) || 0;

  const totalAssets = assetCash + assetStock;

  // Passivos (por enquanto 0)
  const totalLiabilities = 0;

  // Patrimônio Líquido = Lucro Líquido acumulado
  const netProfit = Number(document.getElementById("dre-net").textContent) || 0;

  const equity = netProfit;

  document.getElementById("balance-assets").textContent = totalAssets.toFixed(2);
  document.getElementById("balance-liabilities").textContent = totalLiabilities.toFixed(2);
  document.getElementById("balance-equity").textContent = equity.toFixed(2);
}

async function renderCashFlow() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const sales = await getSalesByStore(storeId);
  const expenses = await getExpensesByStore(storeId);

  let totalIn = 0;
  let totalOut = 0;

  // ENTRADAS = Vendas
  sales.forEach(s => {
    totalIn += Number(s.total);
  });

  // SAÍDAS = TODAS DESPESAS (operacional + stock)
  expenses.forEach(e => {
    totalOut += Number(e.amount);
  });

  const balance = totalIn - totalOut;

  document.getElementById("cashflow-in").textContent = totalIn.toFixed(2);
  document.getElementById("cashflow-out").textContent = totalOut.toFixed(2);
  document.getElementById("cashflow-balance").textContent = balance.toFixed(2);
}

async function renderStockAnalytics() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const items = await getAllItems();
  const storeItems = items.filter(i => i.storeId === storeId && i.type === "product");

  const sales = await getSalesByStore(storeId);

  let stockValue = 0;
  let cmv = 0;

  const soldMap = {};

  // Valor atual do estoque
  storeItems.forEach(i => {
    stockValue += (Number(i.cost) || 0) * (Number(i.stock) || 0);
  });

  // CMV e controle de vendas
  for (const s of sales) {

    const saleItems = await getSaleItemsBySale(s.id);

    saleItems.forEach(si => {

      cmv += (Number(si.cost) || 0) * (Number(si.quantity) || 0);

      if (!soldMap[si.itemId]) {
        soldMap[si.itemId] = 0;
      }

      soldMap[si.itemId] += Number(si.quantity);
    });
  }

  // Produtos parados
  let deadStock = 0;

  storeItems.forEach(i => {
    if (!soldMap[i.id]) {
      deadStock++;
    }
  });

  // Giro simplificado
  let turnover = 0;

  if (stockValue > 0) {
    turnover = cmv / stockValue;
  }

  document.getElementById("stock-value").textContent = stockValue.toFixed(2);
  document.getElementById("stock-cmv").textContent = cmv.toFixed(2);
  document.getElementById("stock-turnover").textContent = turnover.toFixed(2);
  document.getElementById("stock-dead").textContent = deadStock;
}

async function renderDRE() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const periodInput = document.getElementById("period-selector");
  const selectedPeriod = periodInput?.value;

  const sales = await getSalesByStore(storeId);
  const expenses = await getExpensesByStore(storeId);

  let revenue = 0;
  let cmv = 0;
  let operational = 0;

  for (const s of sales) {

    const saleDate = new Date(s.createdAt);

    if (selectedPeriod) {
      const [year, month] = selectedPeriod.split("-");
      if (
        saleDate.getFullYear() != year ||
        (saleDate.getMonth() + 1) != month
      ) continue;
    }

    revenue += Number(s.total);

    const saleItems = await getSaleItemsBySale(s.id);

    saleItems.forEach(i => {
      cmv += (Number(i.cost) || 0) * (Number(i.quantity) || 0);
    });
  }

  expenses.forEach(e => {

    const expenseDate = new Date(e.createdAt);

    if (selectedPeriod) {
      const [year, month] = selectedPeriod.split("-");
      if (
        expenseDate.getFullYear() != year ||
        (expenseDate.getMonth() + 1) != month
      ) return;
    }

    if (e.expenseGroup !== "stock") {
      operational += Number(e.amount);
    }
  });

  const gross = revenue - cmv;
  const net = gross - operational;

  document.getElementById("dre-revenue").textContent = revenue.toFixed(2);
  document.getElementById("dre-cmv").textContent = cmv.toFixed(2);
  document.getElementById("dre-gross").textContent = gross.toFixed(2);
  document.getElementById("dre-operational").textContent = operational.toFixed(2);
  document.getElementById("dre-net").textContent = net.toFixed(2);

  await renderComparison(selectedPeriod, storeId);
}

async function renderComparison(period, storeId) {

  if (!period) return;

  const [year, month] = period.split("-");
  const previousMonth = month == 1 ? 12 : Number(month) - 1;
  const previousYear = month == 1 ? Number(year) - 1 : Number(year);

  const sales = await getSalesByStore(storeId);

  let currentRevenue = 0;
  let previousRevenue = 0;

  sales.forEach(s => {

    const d = new Date(s.createdAt);

    if (d.getFullYear() == year && (d.getMonth() + 1) == month) {
      currentRevenue += Number(s.total);
    }

    if (d.getFullYear() == previousYear && (d.getMonth() + 1) == previousMonth) {
      previousRevenue += Number(s.total);
    }
  });

  const growthEl = document.getElementById("monthly-growth");
  if (!growthEl) return;

  growthEl.classList.remove("growth-positive", "growth-negative", "growth-neutral");

  // 🔹 Caso 1: Não existe mês anterior
  if (previousRevenue === 0 && currentRevenue === 0) {
    growthEl.textContent = "Sem dados";
    growthEl.classList.add("growth-neutral");
    return;
  }

  // 🔹 Caso 2: Primeiro mês com vendas
  if (previousRevenue === 0 && currentRevenue > 0) {
    growthEl.textContent = "↑ Novo crescimento";
    growthEl.classList.add("growth-positive");
    return;
  }

  // 🔹 Crescimento normal
  let growth = ((currentRevenue - previousRevenue) / previousRevenue) * 100;

  if (growth > 0) {
    growthEl.textContent = `↑ ${growth.toFixed(2)}%`;
    growthEl.classList.add("growth-positive");
  } 
  else if (growth < 0) {
    growthEl.textContent = `↓ ${Math.abs(growth).toFixed(2)}%`;
    growthEl.classList.add("growth-negative");
  } 
  else {
    growthEl.textContent = "0%";
    growthEl.classList.add("growth-neutral");
  }
}
document.getElementById("period-selector")
  ?.addEventListener("change", async () => {
    await renderDRE();
  });

  async function renderProductPerformance() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const sales = await getSalesByStore(storeId);
  const items = await getAllItems();

  const performanceMap = {};

  for (const s of sales) {

    const saleItems = await getSaleItemsBySale(s.id);

    saleItems.forEach(si => {

      if (!performanceMap[si.itemId]) {
        performanceMap[si.itemId] = {
          quantity: 0,
          revenue: 0,
          cmv: 0
        };
      }

      performanceMap[si.itemId].quantity += Number(si.quantity);
      performanceMap[si.itemId].revenue += Number(si.subtotal);
      performanceMap[si.itemId].cmv += (Number(si.cost) || 0) * Number(si.quantity);
    });
  }

  const tbody = document.getElementById("product-performance-body");
  tbody.innerHTML = "";

  const sortedProducts = Object.entries(performanceMap)
  .map(([itemId, data]) => {

    const item = items.find(i => i.id === itemId);
    if (!item) return null;

    const profit = data.revenue - data.cmv;
    const margin = data.revenue > 0
      ? (profit / data.revenue) * 100
      : 0;

    return {
      item,
      quantity: data.quantity,
      revenue: data.revenue,
      cmv: data.cmv,
      profit,
      margin
    };
  })
  .filter(p => p !== null)
  .sort((a, b) => a.profit - b.profit); // 🔥 ORDEM: pior primeiro


sortedProducts.forEach(p => {

  const tr = document.createElement("tr");

  if (p.profit < 0) {
    tr.classList.add("loss-product");
  } 
  else if (p.margin < 10) {
    tr.classList.add("low-margin-product");
  }

  tr.innerHTML = `
    <td>${p.item.name}</td>
    <td>${p.quantity}</td>
    <td>${p.revenue.toFixed(2)}</td>
    <td>${p.cmv.toFixed(2)}</td>
    <td>${p.profit.toFixed(2)}</td>
    <td>${p.margin.toFixed(2)}%</td>
  `;

  tbody.appendChild(tr);
});
  }

 async function renderKPIs() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const [sales, expenses] = await Promise.all([
    getSalesByStore(storeId),
    getExpensesByStore(storeId)
  ]);

  let revenue = 0;
  let cmv = 0;
  let operational = 0;

  // Receita total
  sales.forEach(s => {
    revenue += Number(s.total);
  });

  // Buscar todos saleItems de uma vez
  const allSaleItems = [];

  for (const s of sales) {
    const items = await getSaleItemsBySale(s.id);
    allSaleItems.push(...items);
  }

  // CMV total
  allSaleItems.forEach(i => {
    cmv += (Number(i.cost) || 0) * Number(i.quantity);
  });

  // Despesas operacionais
  expenses
    .filter(e => e.expenseGroup !== "stock")
    .forEach(e => {
      operational += Number(e.amount);
    });

  const gross = revenue - cmv;
  const net = gross - operational;

  const grossMargin = revenue > 0 ? (gross / revenue) * 100 : 0;
  const netMargin = revenue > 0 ? (net / revenue) * 100 : 0;

  const ticket = sales.length > 0 ? revenue / sales.length : 0;

  document.getElementById("kpi-gross-margin").textContent =
    grossMargin.toFixed(2) + "%";

  document.getElementById("kpi-net-margin").textContent =
    netMargin.toFixed(2) + "%";

  document.getElementById("kpi-ticket").textContent =
    ticket.toFixed(2);
}

let monthlyChart;

async function renderMonthlyChart() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const sales = await getSalesByStore(storeId);
  const expenses = await getExpensesByStore(storeId);

  const monthlyData = {};

  // Agrupar vendas por mês
  for (const s of sales) {

    const date = new Date(s.createdAt);
    const key = `${date.getFullYear()}-${date.getMonth()+1}`;

    if (!monthlyData[key]) {
      monthlyData[key] = {
        revenue: 0,
        cmv: 0,
        operational: 0
      };
    }

    monthlyData[key].revenue += Number(s.total);

    const saleItems = await getSaleItemsBySale(s.id);

    saleItems.forEach(i => {
      monthlyData[key].cmv += (Number(i.cost) || 0) * Number(i.quantity);
    });
  }

  // Agrupar despesas operacionais por mês
  expenses.forEach(e => {

    if (e.expenseGroup === "stock") return;

    const date = new Date(e.createdAt);
    const key = `${date.getFullYear()}-${date.getMonth()+1}`;

    if (!monthlyData[key]) {
      monthlyData[key] = {
        revenue: 0,
        cmv: 0,
        operational: 0
      };
    }

    monthlyData[key].operational += Number(e.amount);
  });

  const labels = Object.keys(monthlyData).sort();
  const revenueData = [];
  const netData = [];

  labels.forEach(key => {
    const m = monthlyData[key];
    const gross = m.revenue - m.cmv;
    const net = gross - m.operational;

    revenueData.push(m.revenue);
    netData.push(net);
  });

  const ctx = document.getElementById("monthly-performance-chart");

  if (monthlyChart) monthlyChart.destroy();

  monthlyChart = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Receita",
          data: revenueData,
          tension: 0.3
        },
        {
          label: "Lucro Líquido",
          data: netData,
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true
    }
  });
}
// ===============================
// TOGGLE LISTA PRODUTOS
// ===============================
const toggleBtn = document.getElementById("toggle-product-list");
const productWrapper = document.getElementById("product-list-wrapper");

if (toggleBtn && productWrapper) {

  toggleBtn.addEventListener("click", () => {

    if (productWrapper.style.display === "none") {
      productWrapper.style.display = "block";
      toggleBtn.textContent = "Ocultar Lista de Produtos";
    } else {
      productWrapper.style.display = "none";
      toggleBtn.textContent = "Mostrar Lista de Produtos";
    }

  });
}
  // ===============================
// TOGGLE PERFIS DE PREÇO
// ===============================
const togglePricingBtn = document.getElementById("toggle-pricing-profiles");
const pricingSection = document.getElementById("pricing-profiles");

if (togglePricingBtn && pricingSection) {

  togglePricingBtn.addEventListener("click", () => {

    if (pricingSection.style.display === "none") {
      pricingSection.style.display = "block";
      togglePricingBtn.textContent = "Ocultar Perfis de Preço";
    } else {
      pricingSection.style.display = "none";
      togglePricingBtn.textContent = "Mostrar Perfis de Preço";
    }

  });

}

// ===============================
// TOGGLES UNIVERSAIS
// ===============================

document.addEventListener("click", (e) => {
  

  if (!e.target.classList.contains("section-toggle")) return;

  const targetId = e.target.getAttribute("data-target");
  const section = document.getElementById(targetId);

  if (!section) return;

  if (section.style.display === "none") {
    section.style.display = "block";
    e.target.textContent = e.target.textContent.replace("Mostrar", "Ocultar");
  } else {
    section.style.display = "none";
    e.target.textContent = e.target.textContent.replace("Ocultar", "Mostrar");
  }

});


document.addEventListener("click", (e) => {

  if (!e.target.classList.contains("btn-view-doc")) return;

  const base64 = e.target.getAttribute("data-doc");
  if (!base64) return;

  const win = window.open();
  win.document.write(`
    <iframe src="${base64}" 
      frameborder="0" 
      style="width:100%; height:100%;">
    </iframe>
  `);
});

document.addEventListener("click", async (e) => {

  if (!e.target.classList.contains("btn-pay")) return;

  const id = e.target.getAttribute("data-id");
  if (!id) return;

  const storeId = storeSelect.value;
  if (!storeId) return;

  const period = new Date().toISOString().slice(0,7);

const closed = await isPeriodClosed(storeId, period);

if (closed) {
  alert("Período fechado. Não é permitido alterar.");
  return;
}

  const scheduled = await getScheduledExpensesByStore(storeId);
  const expense = scheduled.find(exp => exp.id === id);
  if (!expense) return;

  // 1️⃣ Criar despesa real (paga)
  await addExpense({
    id: crypto.randomUUID(),
    storeId: expense.storeId,
    name: expense.name,
    category: expense.category,
    type: expense.type,
    expenseGroup: expense.expenseGroup,
    amount: expense.amount,
    document: expense.document || null,
    createdAt: new Date().toISOString()
  });

  // 2️⃣ Remover da lista programada
  await deleteScheduledExpense(id);

  // 3️⃣ Atualizar interface
  await renderExpenses();
  await renderExpenseAlerts();
  await renderCashFlow();
  await renderDRE();
});


document.addEventListener("click", async (e) => {

  if (!e.target.classList.contains("btn-postpone")) return;

  const id = e.target.getAttribute("data-id");
  if (!id) return;

  const storeId = storeSelect.value;
  if (!storeId) return;

  const scheduled = await getScheduledExpensesByStore(storeId);
  const expense = scheduled.find(exp => exp.id === id);
  if (!expense) return;

  // 🔹 Perguntar nova data
  const newDate = prompt("Nova data de vencimento (YYYY-MM-DD):", expense.dueDate);
  if (!newDate) return;

  // 🔹 Atualizar objeto completo
  const updatedExpense = {
    ...expense,
    dueDate: newDate
  };

  await updateScheduledExpense(updatedExpense);

  // 🔹 Atualizar interface
  await renderExpenses();
  await renderExpenseAlerts();

});


async function renderExpiryRisk() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const items = await getAllItems();
  const storeItems = items.filter(
    i => i.storeId === storeId && i.type === "product"
  );

  let riskValue = 0;

  const today = new Date();

  storeItems.forEach(i => {

    if (!i.expiryDate) return;

    const expiry = new Date(i.expiryDate);

    const diffDays =
      (expiry - today) / (1000 * 60 * 60 * 24);

    if (diffDays <= 7 && diffDays >= 0) {

      riskValue +=
        (i.cost || 0) * (i.stock || 0);
    }
  });

  document.getElementById("expiry-risk-value")
    .textContent = riskValue.toFixed(2);
}
}

