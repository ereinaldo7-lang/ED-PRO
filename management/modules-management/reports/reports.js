import {
  getAllSales,
  getStores,
  getAllSaleItems,
  getAllItems,
  getActiveStore
} from "../../../offline/indexedDB.js";

let currentFiltered = [];
let currentRevenue = 0;
let currentStoreMap = {};


export async function init() {
  const items = await getAllItems();

  let chart = null;
const ctx = document.getElementById("salesChart").getContext("2d");
let productChart = null;
const productCtx = document.getElementById("productChart").getContext("2d");

  console.log("Módulo Relatórios carregado");

  const storeFilter = document.getElementById("storeFilter");
  const startInput = document.getElementById("startDate");
  const endInput = document.getElementById("endDate");
  const table = document.getElementById("reportTable");

  const salesEl = document.getElementById("reportSales");
  const revenueEl = document.getElementById("reportRevenue");

  const stores = await getStores();
const activeStoreId = await getActiveStore();

const storeMap = {};

storeFilter.innerHTML = `<option value="">Todas as lojas</option>`;

stores.forEach(s => {
  storeMap[s.id] = s.name;

  const opt = document.createElement("option");
  opt.value = s.id;
  opt.textContent = s.name;
  storeFilter.appendChild(opt);
});

// 🔹 aplicar loja ativa automaticamente
if (activeStoreId && stores.find(s => s.id === activeStoreId)) {
  storeFilter.value = activeStoreId;
}

  currentStoreMap = storeMap;

  const allSales = await getAllSales();

  async function apply() {
    const storeId = storeFilter.value;
    const start = startInput.value ? new Date(startInput.value) : null;
    const end = endInput.value ? new Date(endInput.value) : null;

    const filtered = allSales.filter(s => {
      if (storeId && s.storeId !== storeId) return false;

      const d = new Date(s.createdAt);
      if (start && d < start) return false;
      if (end && d > end) return false;

      return true;
    });

    const saleItems = await getAllSaleItems();
const filteredIds = new Set(filtered.map(s => s.id));
const groupedProducts = groupByProduct(saleItems, filteredIds);
    table.innerHTML = "";
    let revenue = 0;

    filtered.forEach(s => {
      revenue += s.total;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${new Date(s.createdAt).toLocaleString()}</td>
        <td>${storeMap[s.storeId] || "—"}</td>
        <td>${s.total.toFixed(2)}</td>
      `;
      table.appendChild(tr);
    });

    salesEl.textContent = filtered.length;
    revenueEl.textContent = revenue.toFixed(2);

    // ===== GRÁFICO COMPARATIVO POR LOJA =====
const grouped = groupByDayAndStore(filtered);
const labels = grouped.map(g => g.day);
const datasets = buildDatasetsByStore(grouped, storeMap);

const alertsEl = document.getElementById("alertsList");
alertsEl.innerHTML = "";

// 🏆 Produto campeão
if (groupedProducts.length > 0) {
  const top = groupedProducts[0];
  renderAlert(
    alertsEl,
    `🏆 Produto campeão: ${top.name} (${top.total.toFixed(2)} faturados)`
  );
}

const soldProductNames = new Set(groupedProducts.map(p => p.name));

items
  .filter(i => i.type === "product" && !soldProductNames.has(i.name))
  .forEach(i => {
    renderAlert(
      alertsEl,
      `💤 Produto parado: ${i.name} (sem vendas no período)`
    );
  });

  items
  .filter(i => i.type === "product" && i.stock <= 5)
  .forEach(i => {
    renderAlert(
      alertsEl,
      `⚠️ Stock crítico: ${i.name} (stock: ${i.stock})`
    );
  });
if (chart) chart.destroy();

chart = new Chart(ctx, {
  type: "line",
  data: {
    labels,
    datasets
  },
  options: {
    responsive: true,
    plugins: {
      legend: { display: true }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  }
});
// ===== GRÁFICO POR PRODUTO =====


const labelsP = groupedProducts.map(g => g.name);
const dataP = groupedProducts.map(g => g.total);

if (productChart) productChart.destroy();

productChart = new Chart(productCtx, {
  type: "bar",
  data: {
    labels: labelsP,
    datasets: [{
      label: "Faturação por Produto",
      data: dataP
    }]
  },
  options: {
    responsive: true,
    plugins: {
      legend: { display: true }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  }
});



if (Object.keys(storeMap).length > 1) {
  const revenueByStore = {};

  filtered.forEach(s => {
    revenueByStore[s.storeId] =
      (revenueByStore[s.storeId] || 0) + s.total;
  });

  const sortedStores = Object.entries(revenueByStore)
    .sort((a, b) => a[1] - b[1]);

  if (sortedStores.length > 0) {
    const [storeId, total] = sortedStores[0];
    renderAlert(
      alertsEl,
      `📉 Loja com menor faturação: ${storeMap[storeId]} (${total.toFixed(2)})`
    );
  }
}
currentFiltered = filtered;
currentRevenue = revenue;

}

document.getElementById("exportCsv").onclick = () => {
  let csv = "Data,Loja,Total\n";

 currentFiltered.forEach(s => {
  const date = new Date(s.createdAt).toLocaleString();
  const store = currentStoreMap[s.storeId] || "";
  csv += `"${date}","${store}",${s.total}\n`;
});

csv += `\nTotal de vendas,${currentFiltered.length}\n`;
csv += `Faturação total,${currentRevenue.toFixed(2)}\n`;


  downloadFile(
    "relatorio_vendas.csv",
    csv,
    "text/csv;charset=utf-8;"
  );
};

  document.getElementById("applyFilters").onclick = apply;

  apply();
  
}

function renderAlert(listEl, text) {
  const li = document.createElement("li");
  li.textContent = text;
  listEl.appendChild(li);
}

function groupByProduct(saleItems, filteredSalesIds) {
  const map = {};

  saleItems.forEach(i => {
    if (!filteredSalesIds.has(i.saleId)) return;

    if (!map[i.name]) {
      map[i.name] = 0;
    }
    map[i.name] += i.subtotal;
  });

  return Object.entries(map)
    .sort((a, b) => b[1] - a[1]) // mais vendidos primeiro
    .map(([name, total]) => ({ name, total }));
}


function groupByDay(sales) {
  const map = {};

  sales.forEach(s => {
    const day = s.createdAt.slice(0, 10); // YYYY-MM-DD
    map[day] = (map[day] || 0) + s.total;
  });

  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, total]) => ({ date, total }));
}
function groupByDayAndStore(sales) {
  const map = {};

  sales.forEach(s => {
    const day = s.createdAt.slice(0, 10); // YYYY-MM-DD
    if (!map[day]) map[day] = {};
    map[day][s.storeId] = (map[day][s.storeId] || 0) + s.total;
  });

  const days = Object.keys(map).sort();

  return days.map(day => ({
    day,
    totalsByStore: map[day]
  }));
}
function buildDatasetsByStore(grouped, storeMap) {
  const storeIds = Object.keys(storeMap);

  return storeIds.map(storeId => ({
    label: storeMap[storeId],
    data: grouped.map(g => g.totalsByStore[storeId] || 0),
    fill: false,
    tension: 0.3
  }));
}
function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
document.getElementById("exportPdf").onclick = () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  let y = 15;

  doc.setFontSize(16);
  doc.text("Relatório de Vendas", 105, y, { align: "center" });
  y += 10;

  doc.setFontSize(10);
  doc.text(`Total de vendas: ${currentFiltered.length}`, 10, y);
  y += 6;
  doc.text(`Faturação: ${currentRevenue.toFixed(2)}`, 10, y);
  y += 8;

  doc.line(10, y, 200, y);
  y += 6;

  // Cabeçalho da tabela
  doc.text("Data", 10, y);
  doc.text("Loja", 80, y);
  doc.text("Total", 170, y);
  y += 4;
  doc.line(10, y, 200, y);
  y += 6;

  // Linhas
  currentFiltered.forEach(s => {
    doc.text(new Date(s.createdAt).toLocaleString(), 10, y);
    doc.text(currentStoreMap[s.storeId] || "—", 80, y);
    doc.text(s.total.toFixed(2), 170, y);
    y += 6;

    if (y > 280) {
      doc.addPage();
      y = 15;
    }
  });

  doc.save("relatorio_vendas.pdf");
};

