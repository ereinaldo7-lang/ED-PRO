
import { getExpensesByStore } from "../../../offline/indexedDB.js";
import {
  getOpenCashSession,
  openCashSession,
  closeCashSession,
  addCashMovement,
  getCashMovementsBySession,
  getSalesByStore
} from "../../../offline/indexedDB.js";

import { 
  getAllCashSessions,
  getBusiness,
  getStores
} from "../../../offline/indexedDB.js";

import { getActiveStore } from "../../../offline/indexedDB.js";

export async function init() {

  const storeSelect = document.getElementById("cashStoreSelect");
  const openBtn = document.getElementById("openCashBtn");
  const closeBtn = document.getElementById("closeCashBtn");
  const statusEl = document.getElementById("cashStatus");
  const movementsEl = document.getElementById("cashMovements");

const params = new URLSearchParams(window.location.hash.split("?")[1]);
let currentStoreId = params.get("storeId") || null;

async function atualizarPainelCaixa() {

  const statusEl = document.getElementById("cashStatus");
  const totalEl = document.getElementById("cashTotal");
  const multicaixaEl = document.getElementById("cashMulticaixa");
const transferEl = document.getElementById("cashTransfer");
const saidasEl = document.getElementById("cashSaidas");
const saldoEl = document.getElementById("cashSaldo");

  const movementsEl = document.getElementById("cashMovements");

  const session = await getOpenCashSession(currentStoreId);

  if (!session) {
    statusEl.textContent = "FECHADO";
    statusEl.style.color = "red";
    totalEl.textContent = "0.00";
    movementsEl.innerHTML = "";
    return;
  }

  statusEl.textContent = "ABERTO";
  statusEl.style.color = "green";

  const movements = await getCashMovementsBySession(session.id);
const sales = await getSalesByStore(session.storeId);

  let totalEntradas = 0;
let totalSaidas = 0;
let totalDinheiro = 0;
let totalMulticaixa = 0;
let totalTransferencia = 0;
let totalKilape = 0;



  movementsEl.innerHTML = "";

  movements.forEach(m => {

  if (m.type === "entrada") {

    totalEntradas += m.amount;

    switch (m.method) {

      case "cash":
        totalDinheiro += m.amount;
        break;

      case "card":
        totalMulticaixa += m.amount;
        break;

      case "transfer":
        totalTransferencia += m.amount;
        break;

      case "kilape":
        // se quiseres depois podes tratar separado
        break;
    }
  }

  if (m.type === "saida") {
    totalSaidas += m.amount;
  }


  const div = document.createElement("div");
  div.style.display = "flex";
  div.style.justifyContent = "space-between";
  div.style.borderBottom = "1px solid #eee";
  div.style.padding = "6px 0";

  div.innerHTML = `
    <span>
      ${m.description || m.type}
      <br>
      <small>${new Date(m.createdAt).toLocaleString()}</small>
    </span>
    <strong>${m.amount.toFixed(2)}</strong>
  `;

  movementsEl.appendChild(div);
});


  totalEl.textContent = totalEntradas.toFixed(2);
multicaixaEl.textContent = totalMulticaixa.toFixed(2);
transferEl.textContent = totalTransferencia.toFixed(2);
saidasEl.textContent = totalSaidas.toFixed(2);
saldoEl.textContent = (totalEntradas - totalSaidas).toFixed(2);

    await renderCashHistory();
}

async function renderCashHistory() {

  const historyEl = document.getElementById("cashHistory");
  if (!historyEl) return;

  const sessions = await getAllCashSessions();

  historyEl.innerHTML = "";

  const closedSessions = sessions
    .filter(s => s.status === "closed" && s.storeId === currentStoreId)
    .sort((a, b) => new Date(b.closedAt) - new Date(a.closedAt));

  for (const session of closedSessions) {

    const container = document.createElement("div");
    container.style.border = "1px solid #ddd";
    container.style.padding = "12px";
    container.style.marginBottom = "10px";
    container.style.borderRadius = "8px";
    container.style.background = "#2a2a2a";
    container.style.cursor = "pointer";

    container.innerHTML = `
  <div class="cash-history-header">
    <div>
      <strong>Fechado:</strong> ${new Date(session.closedAt).toLocaleString()} <br>
      <strong>Total:</strong> ${session.closing?.totalEntradas?.toFixed(2) || "0.00"}
    </div>
    <div>Ver detalhes</div>
  </div>

  <div id="details-${session.id}" style="display:none; margin-top:10px;"></div>

  <button id="pdf-${session.id}" 
          style="margin-top:8px; display:none;">
    📄 Exportar PDF
  </button>
`;


    container.addEventListener("click", async () => {

      
      const detailsEl = document.getElementById(`details-${session.id}`);
      if (!detailsEl) return;

      if (detailsEl.style.display === "block") {
        detailsEl.style.display = "none";
        return;
      }

      // 🔥 Buscar dados
      const movements = await getCashMovementsBySession(session.id);
      const allSales = await getSalesByStore(session.storeId);

   let totalEntradas = 0;
let totalSaidas = 0;

let totalDinheiro = 0;
let totalMulticaixa = 0;
let totalTransferencia = 0;
let totalKilape = 0;


     movements.forEach(m => {

  if (m.type === "entrada") {

    totalEntradas += m.amount;

    switch (m.method) {

      case "cash":
        totalDinheiro += m.amount;
        break;

      case "card":
        totalMulticaixa += m.amount;
        break;

      case "transfer":
        totalTransferencia += m.amount;
        break;

      case "kilape":
        totalKilape += m.amount;
        break;

        
    }
  }

  if (m.type === "saida") {
    totalSaidas += m.amount;
  }

});


      const salesInSession = allSales.filter(s => {
        const saleDate = new Date(s.createdAt);
        const opened = new Date(session.openedAt);
        const closed = new Date(session.closedAt);
        return saleDate >= opened && saleDate <= closed;
      });

      detailsEl.innerHTML = `
        <div style="margin-bottom:10px;">
          <strong>Abertura:</strong> ${new Date(session.openedAt).toLocaleString()}<br>
          <strong>Fecho:</strong> ${new Date(session.closedAt).toLocaleString()}<br><br>

          <strong>Total Entradas:</strong> ${totalEntradas.toFixed(2)}<br>
<strong>Total Saídas:</strong> ${totalSaidas.toFixed(2)}<br>
<strong>Saldo Final:</strong> ${(totalEntradas - totalSaidas).toFixed(2)}<br><br>

<strong>💵 Dinheiro:</strong> ${totalDinheiro.toFixed(2)}<br>
<strong>💳 Multicaixa:</strong> ${totalMulticaixa.toFixed(2)}<br>
<strong>🏦 Transferência:</strong> ${totalTransferencia.toFixed(2)}<br>
<strong>🪙 Kilape:</strong> ${totalKilape.toFixed(2)}

        </div>

        <hr>

        <h4>Pagamentos</h4>
        ${movements.map(m => `
          <div style="display:flex;justify-content:space-between;padding:4px 0;">
            <div>
              ${m.description}<br>
              <small>${new Date(m.createdAt).toLocaleString()}</small>
            </div>
            <div>${m.amount.toFixed(2)}</div>
          </div>
        `).join("")}

        <hr>

        <h4>Vendas do Período</h4>
        ${salesInSession.map(s => `
          <div style="display:flex;justify-content:space-between;padding:4px 0;">
            <div>
              Venda<br>
              <small>${new Date(s.createdAt).toLocaleString()}</small>
            </div>
            <div>${s.total.toFixed(2)}</div>
          </div>
        `).join("")}
      `;

      detailsEl.style.display = "block";
      const pdfBtn = document.getElementById(`pdf-${session.id}`);
if (pdfBtn) pdfBtn.style.display = "inline-block";

    });

    historyEl.appendChild(container);
   const pdfBtn = document.getElementById(`pdf-${session.id}`);

if (pdfBtn) 
  pdfBtn.addEventListener("click", async () => {

   const { jsPDF } = window.jspdf;
const doc = new jsPDF();

const business = await getBusiness();
const stores = await getStores();
const store = stores.find(s => s.id === session.storeId);

const movements = await getCashMovementsBySession(session.id);

let totalEntradas = 0;
let totalSaidas = 0;
let totalCash = 0;
let totalCard = 0;
let totalTransfer = 0;
let totalKilape = 0;

movements.forEach(m => {

  if (m.type === "entrada") {

    totalEntradas += m.amount;

    switch (m.method) {
      case "cash": totalCash += m.amount; break;
      case "card": totalCard += m.amount; break;
      case "transfer": totalTransfer += m.amount; break;
      case "kilape": totalKilape += m.amount; break;
    }
  }

  if (m.type === "saida") totalSaidas += m.amount;
});

let y = 20;

// ===== TÍTULO =====
doc.setFontSize(20);
doc.setTextColor(40,40,40);
doc.text("RELATÓRIO DE CAIXA", 105, y, { align: "center" });
y += 10;

doc.setDrawColor(200);
doc.line(14, y, 196, y);
y += 8;

// ===== DADOS DO NEGÓCIO =====
doc.setFontSize(12);
doc.setTextColor(0,0,0);
doc.text(business?.name || "Negócio", 14, y);
y += 6;

doc.setFontSize(10);
doc.text(`Loja: ${store?.name || ""}`, 14, y);
y += 5;
doc.text(`Responsável: ${business?.owner || ""}`, 14, y);
y += 5;
doc.text(`Abertura: ${new Date(session.openedAt).toLocaleString()}`, 14, y);
y += 5;
doc.text(`Fecho: ${new Date(session.closedAt).toLocaleString()}`, 14, y);
y += 10;

// ===== RESUMO FINANCEIRO =====
doc.setFontSize(12);
doc.text("Resumo Financeiro", 14, y);
y += 6;

doc.setFontSize(10);
doc.text(`Total Entradas: ${totalEntradas.toFixed(2)}`, 14, y);
y += 5;
doc.text(`Total Saídas: ${totalSaidas.toFixed(2)}`, 14, y);
y += 5;
doc.text(`Saldo Final: ${(totalEntradas - totalSaidas).toFixed(2)}`, 14, y);
y += 8;

doc.text(`Dinheiro: ${totalCash.toFixed(2)}`, 14, y);
y += 5;
doc.text(`Multicaixa: ${totalCard.toFixed(2)}`, 14, y);
y += 5;
doc.text(`Transferência: ${totalTransfer.toFixed(2)}`, 14, y);
y += 5;
doc.text(`Kilape: ${totalKilape.toFixed(2)}`, 14, y);
y += 10;

// ===== MOVIMENTOS =====
doc.setFontSize(12);
doc.text("Movimentos", 14, y);
y += 6;

doc.setFontSize(9);

movements.forEach(m => {

  const linha = `${new Date(m.createdAt).toLocaleDateString()} | ${m.description} | ${m.amount.toFixed(2)}`;

  doc.text(linha, 14, y);
  y += 5;

  if (y > 270) {
    doc.addPage();
    y = 20;
  }
});

// ===== ASSINATURA =====
y += 10;
doc.line(14, y, 80, y);
doc.text("Assinatura Responsável", 14, y + 5);

doc.save(`Relatorio-Caixa-${session.id}.pdf`);
  });
}
}


if (!storeSelect) return;

// ===============================
  // CARREGAR LOJAS
  // ===============================
 const stores = await getStores();
const activeStoreId = await getActiveStore();

storeSelect.innerHTML = "";

stores.forEach(s => {
  const opt = document.createElement("option");
  opt.value = s.id;
  opt.textContent = s.name;
  storeSelect.appendChild(opt);
});

// 🔹 prioridade 1: storeId vindo da URL
if (currentStoreId && stores.find(s => s.id === currentStoreId)) {
  storeSelect.value = currentStoreId;
}

// 🔹 prioridade 2: loja ativa
else if (activeStoreId && stores.find(s => s.id === activeStoreId)) {
  storeSelect.value = activeStoreId;
  currentStoreId = activeStoreId;
}

// 🔹 fallback: primeira loja
else if (stores.length) {
  storeSelect.value = stores[0].id;
  currentStoreId = stores[0].id;
}

  

 storeSelect.onchange = async () => {
  currentStoreId = storeSelect.value;

  await atualizarPainelCaixa();

  const fluxo = await calcularFluxoCaixaGeral(currentStoreId);

  document.getElementById("cashFlowEntradas").textContent =
    fluxo.totalEntradas.toFixed(2);

  document.getElementById("cashFlowSaidas").textContent =
    fluxo.totalSaidas.toFixed(2);

  document.getElementById("cashFlowSaldo").textContent =
    fluxo.saldo.toFixed(2);

  await renderCashFlowChart(currentStoreId); // 👈 AQUI ENTRA O GRÁFICO
};


  // ===============================
  // ABRIR CAIXA
  // ===============================
  if (openBtn) {
    openBtn.addEventListener("click", async () => {

      const existing = await getOpenCashSession(currentStoreId);

      if (existing) {
        alert("Já existe caixa aberto nesta loja.");
        return;
      }

      await openCashSession({
        id: crypto.randomUUID(),
        storeId: currentStoreId,
        openedAt: new Date().toISOString(),
        status: "open"
      });

      alert("Caixa aberto com sucesso!");
      await atualizarPainelCaixa();
    });
  }

  // ===============================
  // FECHAR CAIXA
  // ===============================
 if (closeBtn) {
  closeBtn.addEventListener("click", async () => {

    const session = await getOpenCashSession(currentStoreId);

    if (!session) {
      alert("Nenhum caixa aberto.");
      return;
    }

    const movements = await getCashMovementsBySession(session.id);
// 🔥 BUSCAR VENDAS DA LOJA
const allSales = await getSalesByStore(session.storeId);

    let totalEntradas = 0;
    let totalMulticaixa = 0;
    let totalTransfer = 0;
    let totalDinheiro = 0;
    let totalKilape = 0;

    movements.forEach(m => {

      if (m.type === "entrada") {

        totalEntradas += m.amount;

       switch (m.method) {

  case "cash":
    totalDinheiro += m.amount;
    break;

  case "card":
    totalMulticaixa += m.amount;
    break;

 case "transfer":
  totalTransfer += m.amount;
  break;

  case "kilape":
    totalKilape += m.amount;
    break;

}


      }

    });

    const resumo = {
      totalEntradas,
      multicaixa: totalMulticaixa,
      transferencia: totalTransfer
    };

    let mensagem = `
Resumo do Caixa:

Total Entradas: ${totalEntradas.toFixed(2)}
Multicaixa: ${totalMulticaixa.toFixed(2)}
Transferência: ${totalTransfer.toFixed(2)}
`;

    alert(mensagem);

    await closeCashSession(session.id, {
      totalEntradas,
      breakdown: resumo
    });

    alert("Caixa fechado com sucesso!");

    await atualizarPainelCaixa();
    await renderCashHistory();
  });
}

  // ===============================
  // VERIFICAR SESSÃO
  // ===============================
  async function verificarSessao() {

    const session = await getOpenCashSession(currentStoreId);

    if (!statusEl) return;

    if (!session) {
      statusEl.textContent = "Caixa Fechado";
      movementsEl.innerHTML = "";
      return;
    }

    statusEl.textContent = "Caixa Aberto";

    const movements = await getCashMovementsBySession(session.id);

    movementsEl.innerHTML = "";

    movements.forEach(m => {
      const div = document.createElement("div");
      div.innerHTML = `
        <strong>${m.type}</strong> - ${m.amount.toFixed(2)}
        <small>${new Date(m.createdAt).toLocaleString()}</small>
      `;
      movementsEl.appendChild(div);
    });
  }
async function renderHistorico() {

  const historyEl = document.getElementById("cashHistoryList");
  if (!historyEl) return;

  const sessions = await getAllCashSessions();

  historyEl.innerHTML = "";

  sessions
    .sort((a, b) => new Date(b.openedAt) - new Date(a.openedAt))
    .forEach(session => {

      const div = document.createElement("div");
      div.style.border = "1px solid #ddd";
      div.style.padding = "10px";
      div.style.marginBottom = "10px";
      div.style.borderRadius = "6px";

      const statusColor = session.status === "open" ? "green" : "gray";

      div.innerHTML = `
        <strong>Loja:</strong> ${session.storeId}<br>
        <strong>Abertura:</strong> ${new Date(session.openedAt).toLocaleString()}<br>
        <strong>Fecho:</strong> ${session.closedAt ? new Date(session.closedAt).toLocaleString() : "—"}<br>
        <strong>Status:</strong> <span style="color:${statusColor}">
          ${session.status.toUpperCase()}
        </span>
      `;

      historyEl.appendChild(div);
    });
}

 await renderHistorico();
await atualizarPainelCaixa();

const fluxo = await calcularFluxoCaixaGeral(currentStoreId);

document.getElementById("cashFlowEntradas").textContent =
  fluxo.totalEntradas.toFixed(2);

document.getElementById("cashFlowSaidas").textContent =
  fluxo.totalSaidas.toFixed(2);

document.getElementById("cashFlowSaldo").textContent =
  fluxo.saldo.toFixed(2);

await renderCashFlowChart(currentStoreId);
}

async function calcularFluxoCaixaGeral(storeId) {

  const sales = await getSalesByStore(storeId);
  const expenses = await getExpensesByStore(storeId);

  let totalEntradas = 0;
  let totalSaidas = 0;

  sales.forEach(s => {
    totalEntradas += s.total || 0;
  });

  expenses.forEach(e => {
    totalSaidas += e.amount || 0;
  });

  const saldo = totalEntradas - totalSaidas;

  return {
    totalEntradas,
    totalSaidas,
    saldo
  };
}

async function renderCashFlowChart(storeId) {

  const sales = await getSalesByStore(storeId);
  const expenses = await getExpensesByStore(storeId);

  const daily = {};

  sales.forEach(s => {
    const day = s.createdAt.slice(0, 10);
    if (!daily[day]) daily[day] = { entradas: 0, saidas: 0 };
    daily[day].entradas += s.total || 0;
  });

  expenses.forEach(e => {
    const day = e.createdAt.slice(0, 10);
    if (!daily[day]) daily[day] = { entradas: 0, saidas: 0 };
    daily[day].saidas += e.amount || 0;
  });

  const labels = Object.keys(daily).sort();

  let saldoAcumulado = 0;
  const entradas = [];
  const saidas = [];
  const saldoLinha = [];

  labels.forEach(day => {
    entradas.push(daily[day].entradas);
    saidas.push(daily[day].saidas);

    saldoAcumulado += daily[day].entradas - daily[day].saidas;
    saldoLinha.push(saldoAcumulado);
  });

  const ctx = document.getElementById("cashFlowChart");
  if (!ctx) return;

  // 🔥 destruir gráfico anterior se existir
  if (window.cashChartInstance) {
    window.cashChartInstance.destroy();
  }

  window.cashChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels.map(d =>
        new Date(d).toLocaleDateString("pt-PT")
      ),
      datasets: [
        {
          label: "Entradas",
          data: entradas,
          backgroundColor: "rgba(34,197,94,0.7)",
          borderRadius: 8,
          barThickness: 20
        },
        {
          label: "Saídas",
          data: saidas,
          backgroundColor: "rgba(239,68,68,0.7)",
          borderRadius: 8,
          barThickness: 20
        },
        {
          label: "Saldo Acumulado",
          data: saldoLinha,
          type: "line",
          borderColor: "#3b82f6",
          borderWidth: 3,
          pointRadius: 4,
          pointBackgroundColor: "#3b82f6",
          tension: 0.4,
          fill: false
        }
      ]
    },
options: {
  responsive: true,
  maintainAspectRatio: false, // 🔥 ISSO É FUNDAMENTAL
      plugins: {
        legend: {
          labels: {
            font: { size: 13 }
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return context.dataset.label + ": " +
                context.raw.toLocaleString("pt-PT", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                });
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return value.toLocaleString("pt-PT");
            }
          }
        }
      }
    }
  });
}