import {
  getAllSales,
  getAllSaleItems,
  getAllItems,
  getStores,
  getInvoiceCounter,
  getActiveStore
} from "../../../offline/indexedDB.js";

import { formatCurrency } from "../../../utils/currency.js";
import { getExpensesByStore } from "../../../offline/indexedDB.js";
let salesByMonthChart;
let topProductsChart;
let stockByCategoryChart;
let revenueVsCostChart;

export async function init() {
  console.log("Dashboard carregado");

  const storeSelect = document.getElementById("dashboardStore");
  const stores = await getStores();

  stores.forEach(store => {
    const opt = document.createElement("option");
    opt.value = store.id;
    opt.textContent = store.name;
    storeSelect.appendChild(opt);
  });

  const activeStoreId = await getActiveStore();

if (activeStoreId && stores.find(s => s.id === activeStoreId)) {
  storeSelect.value = activeStoreId;
} else if (stores.length > 0) {
  storeSelect.value = stores[0].id;
}

if (storeSelect.value) {
  await renderDashboard(storeSelect.value);
}

  storeSelect.addEventListener("change", () => {
    renderDashboard(storeSelect.value);
  });
}

async function renderDashboard(storeId) {

  
  // ============================
  // BUSCAR DADOS FILTRADOS
  // ============================

  let sales = await getAllSales();
  let items = await getAllItems();

  sales = sales.filter(s => s.storeId === storeId);
  items = items.filter(i => i.storeId === storeId);

  // ============================
  // MÉTRICAS
  // ============================

  document.getElementById("metricSales").textContent = sales.length;

  const revenue = sales.reduce((sum, s) => sum + (s.total || 0), 0);
  document.getElementById("metricRevenue").textContent =
    formatCurrency(revenue);

  const invoiceCount = await getInvoiceCounter();
  document.getElementById("metricInvoices").textContent = invoiceCount;

  // ============================
  // STOCK BAIXO
  // ============================

  const lowStockList = document.getElementById("metricLowStock");
  lowStockList.innerHTML = "";

  items
    .filter(i => i.type === "product" && i.stock <= 5)
    .forEach(i => {
      const li = document.createElement("li");
      li.textContent = `${i.name} (Stock: ${i.stock})`;
      lowStockList.appendChild(li);
    });

  if (!lowStockList.children.length) {
    lowStockList.innerHTML = "<li>Nenhum alerta</li>";
  }

  // ============================
  // VENDAS POR MÊS
  // ============================

  const salesByMonth = {};

  sales.forEach(s => {
    const month = new Date(s.createdAt)
      .toLocaleString("pt-PT", { month: "short" });

    if (!salesByMonth[month]) salesByMonth[month] = 0;

    salesByMonth[month] += s.total || 0;
  });

  new Chart(document.getElementById("salesByMonthChart"), {
    type: "bar",
    data: {
      labels: Object.keys(salesByMonth),
      datasets: [{
        label: "Faturação",
        data: Object.values(salesByMonth),
        backgroundColor: "#f97316"
      }]
    }
  });

  // ============================
  // TOP PRODUTOS
  // ============================

 // buscar todos os sale items
let saleItems = await getAllSaleItems();

// pegar ids das vendas dessa loja
const saleIds = sales.map(s => s.id);

// filtrar apenas os sale items da loja
saleItems = saleItems.filter(si =>
  saleIds.includes(si.saleId)
);

// somar quantidades por produto
const filteredSaleItems = saleItems.filter(si =>
  sales.some(s => s.id === si.saleId)
);

const productSales = {};

filteredSaleItems.forEach(item => {
  if (!productSales[item.name]) {
    productSales[item.name] = 0;
  }

  productSales[item.name] += item.quantity;
});


const totalSold = Object.values(productSales)
  .reduce((sum, qty) => sum + qty, 0);

  const topProducts = Object.entries(productSales)
  .map(([name, qty]) => ({
    name,
    qty,
    percent: totalSold > 0
      ? ((qty / totalSold) * 100).toFixed(1)
      : 0
  }))
  .sort((a, b) => b.qty - a.qty)
  .slice(0, 5);


  new Chart(document.getElementById("topProductsChart"), {
    type: "bar",
    data: {
      labels: topProducts.map(p => p.name),
      datasets: [{
        label: "Quantidade Vendida",
        data: topProducts.map(p => p.qty),

        backgroundColor: "#22c55e"
      }]
    }
  });
const legendEl = document.getElementById("topProductsLegend");

if (legendEl) {
  legendEl.innerHTML = "";

  topProducts.forEach((p, index) => {
    const li = document.createElement("li");

    const medal =
      index === 0 ? "🥇" :
      index === 1 ? "🥈" :
      index === 2 ? "🥉" : "•";

    li.innerHTML = `
      ${medal} <strong>${p.name}</strong><br>
      ${p.qty} unidades — ${p.percent}% do total
    `;

    legendEl.appendChild(li);
  });
}

  // ============================
  // STOCK POR CATEGORIA
  // ============================

  const stockByCategory = {};

  items.forEach(item => {
    if (item.type === "product") {
      const category = item.categoryId || "Sem categoria";

      if (!stockByCategory[category]) {
        stockByCategory[category] = 0;
      }

      stockByCategory[category] += item.stock || 0;
    }
  });

  new Chart(document.getElementById("stockByCategoryChart"), {
    type: "pie",
    data: {
      labels: Object.keys(stockByCategory),
      datasets: [{
        data: Object.values(stockByCategory),
        backgroundColor: [
          "#f97316",
          "#3b82f6",
          "#22c55e",
          "#eab308",
          "#ef4444"
        ]
      }]
    }
  });

  // ============================
  // RECEITA VS CUSTO
  // ============================

  const expenses = await getExpensesByStore(storeId);

const totalCost = expenses.reduce((sum, e) => sum + e.amount, 0);
const profit = revenue - totalCost;

document.getElementById("metricProfit").textContent =
  formatCurrency(profit);

  new Chart(document.getElementById("revenueVsCostChart"), {
    type: "doughnut",
    data: {
      labels: ["Receita", "Custo"],
      datasets: [{
        data: [revenue, totalCost],
        backgroundColor: ["#22c55e", "#ef4444"]
      }]
    }
  });
}

document.querySelectorAll(".chart-card").forEach(card => {
  card.addEventListener("click", () => {
    card.classList.toggle("expanded");
  });
});
