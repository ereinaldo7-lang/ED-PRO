import {
  getStores,
  getSalesByStore,
  getExpensesByStore,
  getAllItems,
  getSaleItemsBySale,
  closeAccountingPeriod,
  isPeriodClosed,
  saveClosingBalances,
  getClosingBalances,
  getClosedPeriodsByStore,
  getBusiness,
  getActiveStore } from "/offline/indexedDB.js";


// =============================
// HISTÓRICO DE FECHAMENTOS
// =============================
async function renderClosingHistory(storeId) {

  const tbody = document.getElementById("closing-history-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  const periods = await getClosedPeriodsByStore(storeId);

  periods
    .sort((a, b) => a.period.localeCompare(b.period))
    .forEach(async (p) => {

      const closing = await getClosingBalances(storeId, p.period);

      let totalAssets = 0;

      if (closing && closing.balances) {
        const cash = closing.balances.cash || 0;
        const stock = closing.balances.stock || 0;
        totalAssets = cash + stock;
      }

      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${p.period}</td>
        <td>${new Date(p.closedAt).toLocaleDateString()}</td>
        <td>${totalAssets.toFixed(2)}</td>
        <td>
          <button class="btn-view-closing" data-period="${p.period}">
            Ver
          </button>
        </td>
      `;

      tbody.appendChild(tr);
    });
}

document.addEventListener("click", async (e) => {

  if (!e.target.classList.contains("btn-view-closing")) return;

  const period = e.target.getAttribute("data-period");
  const storeId = document.getElementById("accounting-store").value;

  const closing = await getClosingBalances(storeId, period);

  if (!closing) return;

  let message = `Fechamento ${period}\n\n`;

  Object.entries(closing.balances).forEach(([account, value]) => {
    message += `${account}: ${value.toFixed(2)}\n`;
  });

  alert(message);
});

// =============================
// INIT
// =============================
export async function init() {

  
  const storeSelect = document.getElementById("accounting-store");

  if (!storeSelect) return;

  await loadStores();
await refreshAll();            // 🔹 renderiza usando loja ativa
await updateCloseButtonState();

 storeSelect.addEventListener("change", async () => {
  await refreshAll();
  await updateCloseButtonState();
});

  const periodInput = document.getElementById("accounting-period");

periodInput?.addEventListener("change", async () => {
  await refreshAll();
  await updateCloseButtonState();
});

async function updateCloseButtonState() {

  const storeId = storeSelect.value;
  const period = document.getElementById("accounting-period")?.value;

  if (!storeId || !period || !closeBtn) return;

  const closed = await isPeriodClosed(storeId, period);

  if (closed) {
    closeBtn.disabled = true;
    closeBtn.textContent = "Período Fechado";
  } else {
    closeBtn.disabled = false;
    closeBtn.textContent = "Fechar Período";
  }
}

const closeBtn = document.getElementById("btn-close-period");

closeBtn?.addEventListener("click", async () => {

  const storeId = storeSelect.value;
  const period = document.getElementById("accounting-period")?.value;

  if (!storeId || !period) {
    alert("Selecione loja e período.");
    return;
  }

  const alreadyClosed = await isPeriodClosed(storeId, period);
  if (alreadyClosed) {
    alert("Período já está fechado.");
    return;
  }

  const entries = await generateEntries(storeId, period);

  const balances = {};

  entries.forEach(e => {
    if (!balances[e.account]) balances[e.account] = 0;

    if (e.type === "debit") balances[e.account] += e.amount;
    if (e.type === "credit") balances[e.account] -= e.amount;
  });

  await saveClosingBalances({
    id: `${storeId}-${period}`,
    storeId,
    period,
    balances
  });

  await closeAccountingPeriod({
    id: `${storeId}-${period}`,
    storeId,
    period,
    closedAt: new Date().toISOString()
  });

  await updateCloseButtonState();
alert("Período fechado com sucesso.");
});

// =============================
// EXPORTAR FECHAMENTO
// =============================
const exportBtn = document.getElementById("btn-export-closing-pdf");

exportBtn?.addEventListener("click", async () => {

  const storeId = storeSelect.value;
  const period = document.getElementById("accounting-period")?.value;

  if (!storeId || !period) {
    alert("Selecione loja e período.");
    return;
  }

  const closing = await getClosingBalances(storeId, period);

  if (!closing) {
    alert("Período não está fechado.");
    return;
  }

  await exportClosingPDF(storeId, period);
});


  document.getElementById("ledger-account")
  ?.addEventListener("change", () => {

    const storeSelect = document.getElementById("accounting-store");
    const storeId = storeSelect?.value;

    if (!storeId) return;

    const period = document.getElementById("accounting-period")?.value || null;

    renderLedger(storeId, period);
  });
  
  document.addEventListener("click", (e) => {

    if (!e.target.classList.contains("section-toggle")) return;

    const targetId = e.target.getAttribute("data-target");
    const section = document.getElementById(targetId);

    if (!section) return;

    section.style.display =
      section.style.display === "none" ? "block" : "none";
  });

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
  async function refreshAll() {

  const storeId = storeSelect.value;
  if (!storeId) return;

  const period = document.getElementById("accounting-period")?.value || null;

  await renderDRE(storeId, period);
  await renderBalance(storeId, period);
  await renderCashFlow(storeId, period);
  await renderJournal(storeId, period);
  await renderLedger(storeId, period);
  await renderTrialBalance(storeId, period);
  await renderClosingHistory(storeId);
}

}

// =============================
// DRE CONTÁBIL
// =============================
async function renderDRE(storeId, period = null) {

  const sales = await getSalesByStore(storeId);
const expenses = await getExpensesByStore(storeId);

  let revenue = 0;
  let cmv = 0;
  let operational = 0;

  for (const s of sales) {

  if (period) {
    const [year, month] = period.split("-");
    const d = new Date(s.createdAt);

    if (
      d.getFullYear() != year ||
      (d.getMonth() + 1) != month
    ) continue;
  }

    revenue += Number(s.total);

    const items = await getSaleItemsBySale(s.id);

    items.forEach(i => {
      cmv += (Number(i.cost) || 0) * Number(i.quantity);
    });
  }

expenses
  .filter(e => e.expenseGroup !== "stock")
  .forEach(e => {

    if (period) {
      const [year, month] = period.split("-");
      const d = new Date(e.createdAt);

      if (
        d.getFullYear() != year ||
        (d.getMonth() + 1) != month
      ) return;
    }

    operational += Number(e.amount);
  });

  const gross = revenue - cmv;
  const net = gross - operational;

  document.getElementById("acc-revenue").textContent = revenue.toFixed(2);
  document.getElementById("acc-cmv").textContent = cmv.toFixed(2);
  document.getElementById("acc-gross").textContent = gross.toFixed(2);
  document.getElementById("acc-operational").textContent = operational.toFixed(2);
  document.getElementById("acc-net").textContent = net.toFixed(2);
}

// =============================
// BALANÇO
// =============================
async function renderBalance(storeId, period = null){

  const sales = await getSalesByStore(storeId);
  const items = await getAllItems();

  let cash = 0;
sales.forEach(s => {

  if (period) {
    const [year, month] = period.split("-");
    const d = new Date(s.createdAt);

    if (
      d.getFullYear() != year ||
      (d.getMonth() + 1) != month
    ) return;
  }

  cash += Number(s.total);
});

  let stockValue = 0;
  items
    .filter(i => i.storeId === storeId && i.type === "product")
    .forEach(i => {
      stockValue += (Number(i.cost) || 0) * (Number(i.stock) || 0);
    });

  const totalAssets = cash + stockValue;

  const netProfit = Number(document.getElementById("acc-net").textContent) || 0;

  document.getElementById("acc-cash").textContent = cash.toFixed(2);
  document.getElementById("acc-stock").textContent = stockValue.toFixed(2);
  document.getElementById("acc-total-assets").textContent = totalAssets.toFixed(2);
  document.getElementById("acc-total-liabilities").textContent = "0.00";
  document.getElementById("acc-equity").textContent = netProfit.toFixed(2);
}

// =============================
// FLUXO DE CAIXA
// =============================
async function renderCashFlow(storeId, period = null) {

  const sales = await getSalesByStore(storeId);
  const expenses = await getExpensesByStore(storeId);

  let totalIn = 0;
  let totalOut = 0;

  sales.forEach(s => {
    if (period) {
      const [year, month] = period.split("-");
      const d = new Date(s.createdAt);

      if (
        d.getFullYear() != year ||
        (d.getMonth() + 1) != month
      ) return;
    }
    totalIn += Number(s.total);
  });

  expenses.forEach(e => {
    if (period) {
      const [year, month] = period.split("-");
      const d = new Date(e.createdAt);

      if (
        d.getFullYear() != year ||
        (d.getMonth() + 1) != month
      ) return;
    }
    totalOut += Number(e.amount);
  });

  const balance = totalIn - totalOut;

  document.getElementById("acc-cash-in").textContent = totalIn.toFixed(2);
  document.getElementById("acc-cash-out").textContent = totalOut.toFixed(2);
  document.getElementById("acc-cash-balance").textContent = balance.toFixed(2);
}

// =============================
// LIVRO DIÁRIO (BASEADO EM LANÇAMENTOS)
// =============================
async function renderJournal(storeId, period = null) {

const entries = await generateEntries(storeId, period);
  const tbody = document.getElementById("journal-body");

  tbody.innerHTML = "";

  entries
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach(entry => {

      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${new Date(entry.date).toLocaleDateString()}</td>
        <td>${entry.description}</td>
        <td>${entry.type === "debit" ? entry.amount.toFixed(2) : "-"}</td>
        <td>${entry.type === "credit" ? entry.amount.toFixed(2) : "-"}</td>
      `;

      tbody.appendChild(tr);

    });
}

// =============================
// LIVRO RAZÃO (BASEADO EM LANÇAMENTOS)
// =============================
async function renderLedger(storeId, period = null) {

  const accountSelect = document.getElementById("ledger-account");
  const tbody = document.getElementById("ledger-body");

  if (!accountSelect || !tbody) return;

  const account = accountSelect.value;

  const entries = await generateEntries(storeId, period);

  tbody.innerHTML = "";

  
  let openingBalance = 0;

if (period) {
  const [year, month] = period.split("-");
  const prevMonth = month == 1 ? 12 : Number(month) - 1;
  const prevYear = month == 1 ? Number(year) - 1 : Number(year);

  const prevPeriod = `${prevYear}-${String(prevMonth).padStart(2, "0")}`;

  const closing = await getClosingBalances(storeId, prevPeriod);

  if (closing && closing.balances[account]) {
    openingBalance = closing.balances[account];
  }
}

let balance = openingBalance;

  document.getElementById("ledger-opening").textContent =
    openingBalance.toFixed(2);

  entries
    .filter(e => e.account === account)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach(e => {

      if (e.type === "debit") balance += e.amount;
      if (e.type === "credit") balance -= e.amount;

      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${new Date(e.date).toLocaleDateString()}</td>
        <td>${e.description}</td>
        <td>${e.type === "debit" ? e.amount.toFixed(2) : "-"}</td>
        <td>${e.type === "credit" ? e.amount.toFixed(2) : "-"}</td>
        <td>${balance.toFixed(2)}</td>
      `;

      tbody.appendChild(tr);

    });

  document.getElementById("ledger-closing").textContent =
    balance.toFixed(2);
}

// =============================
// GERAR LANÇAMENTOS CONTÁBEIS
// =============================
async function generateEntries(storeId, period = null) {

  const sales = await getSalesByStore(storeId);
  const expenses = await getExpensesByStore(storeId);

  const entries = [];

  // ==========================
  // VENDAS
  // ==========================
  for (const s of sales) {

    if (period) {
      const [year, month] = period.split("-");
      const d = new Date(s.createdAt);

      if (
        d.getFullYear() != year ||
        (d.getMonth() + 1) != month
      ) continue;
    }

    const saleValue = Number(s.total);

    // Caixa (D)
    entries.push({
      date: s.createdAt,
      account: "cash",
      type: "debit",
      amount: saleValue,
      description: "Venda"
    });

    // Receita (C)
    entries.push({
      date: s.createdAt,
      account: "revenue",
      type: "credit",
      amount: saleValue,
      description: "Venda"
    });

    const items = await getSaleItemsBySale(s.id);

    items.forEach(i => {

      const cost = (Number(i.cost) || 0) * Number(i.quantity);

      // CMV (D)
      entries.push({
        date: s.createdAt,
        account: "cmv",
        type: "debit",
        amount: cost,
        description: "CMV Venda"
      });

      // Estoque (C)
      entries.push({
        date: s.createdAt,
        account: "stock",
        type: "credit",
        amount: cost,
        description: "Baixa Estoque"
      });

    });
  }

  // ==========================
  // DESPESAS OPERACIONAIS
  // ==========================
  expenses
    .filter(e => e.expenseGroup !== "stock")
    .forEach(e => {

      if (period) {
        const [year, month] = period.split("-");
        const d = new Date(e.createdAt);

        if (
          d.getFullYear() != year ||
          (d.getMonth() + 1) != month
        ) return;
      }

      const value = Number(e.amount);

      // Despesa (D)
      entries.push({
        date: e.createdAt,
        account: "operational",
        type: "debit",
        amount: value,
        description: e.name
      });

      // Caixa (C)
      entries.push({
        date: e.createdAt,
        account: "cash",
        type: "credit",
        amount: value,
        description: e.name
      });

    });

  

  // ==========================
// COMPRA DE STOCK (INVESTIMENTO)
// ==========================
expenses
  .filter(e => e.expenseGroup === "stock")
  .forEach(e => {

    if (period) {
      const [year, month] = period.split("-");
      const d = new Date(e.createdAt);

      if (
        d.getFullYear() != year ||
        (d.getMonth() + 1) != month
      ) return;
    }

    const value = Number(e.amount);

    // Estoque (D)
    entries.push({
      date: e.createdAt,
      account: "stock",
      type: "debit",
      amount: value,
      description: "Compra de Stock"
    });

    // Caixa (C)
    entries.push({
      date: e.createdAt,
      account: "cash",
      type: "credit",
      amount: value,
      description: "Compra de Stock"
    });

  });

  return entries;
}


// =============================
// BALANCETE
// =============================
async function renderTrialBalance(storeId, period = null) {

const entries = await generateEntries(storeId, period);

  const tbody = document.getElementById("trialbalance-body");
  if (!tbody) return;

  tbody.innerHTML = "";

  const accountMap = {};

  entries.forEach(e => {

    if (!accountMap[e.account]) {
      accountMap[e.account] = {
        debit: 0,
        credit: 0
      };
    }

    if (e.type === "debit") {
      accountMap[e.account].debit += e.amount;
    }

    if (e.type === "credit") {
      accountMap[e.account].credit += e.amount;
    }

  });

  let totalDebit = 0;
  let totalCredit = 0;

  Object.entries(accountMap).forEach(([account, values]) => {

    totalDebit += values.debit;
    totalCredit += values.credit;

    const balance = values.debit - values.credit;

    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>${formatAccountName(account)}</td>
      <td>${values.debit.toFixed(2)}</td>
      <td>${values.credit.toFixed(2)}</td>
      <td>${balance.toFixed(2)}</td>
    `;

    tbody.appendChild(tr);

  });

  document.getElementById("trial-total-debit")
    .textContent = totalDebit.toFixed(2);

  document.getElementById("trial-total-credit")
    .textContent = totalCredit.toFixed(2);

}

function formatAccountName(account) {

  const names = {
    cash: "Caixa",
    revenue: "Receita de Vendas",
    cmv: "CMV",
    operational: "Despesas Operacionais",
    stock: "Estoque"
  };

  return names[account] || account;
}

// =============================
// EXPORTAR FECHAMENTO OFICIAL
// =============================
async function exportClosingPDF(storeId, period) {

  const entries = await generateEntries(storeId, period);
  const closing = await getClosingBalances(storeId, period);
  const stores = await getStores();
  const business = await getBusiness();
  const store = stores.find(s => s.id === storeId);

  // DRE
  let revenue = 0;
  let cmv = 0;
  let operational = 0;

  entries.forEach(e => {
    if (e.account === "revenue" && e.type === "credit")
      revenue += e.amount;

    if (e.account === "cmv" && e.type === "debit")
      cmv += e.amount;

    if (e.account === "operational" && e.type === "debit")
      operational += e.amount;
  });

  const gross = revenue - cmv;
  const net = gross - operational;

  // Balancete
  const accountMap = {};

  entries.forEach(e => {
    if (!accountMap[e.account]) {
      accountMap[e.account] = { debit: 0, credit: 0 };
    }

    if (e.type === "debit") accountMap[e.account].debit += e.amount;
    if (e.type === "credit") accountMap[e.account].credit += e.amount;
  });

  let html = `
    <html>
    <head>
      <title>Fechamento ${period}</title>
      <style>
        body { font-family: Arial; padding: 40px; }
        h2 { margin-top: 40px; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #000; padding: 6px; text-align: left; }
      </style>
    </head>
    <body>

      <h1>${business?.name || "Empresa"}</h1>
<p><strong>Proprietário:</strong> ${business?.owner || ""}</p>
<p><strong>NIF:</strong> ${business?.taxId || ""}</p>
<p><strong>Nº Registo:</strong> ${business?.registrationNumber || ""}</p>

<p><strong>Morada:</strong> ${business?.address || ""}</p>
<p>
  ${business?.postalCode || ""} 
  ${business?.city || ""} 
  ${business?.province || ""} 
  ${business?.country || ""}
</p>

<p><strong>Telefone:</strong> ${business?.phone || ""}</p>
<p><strong>Email:</strong> ${business?.email || ""}</p>
<p><strong>Website:</strong> ${business?.website || ""}</p>

<hr>

<h2>RELATÓRIO OFICIAL DE FECHAMENTO</h2>
<p><strong>Loja:</strong> ${store?.name || ""}</p>
<p><strong>Período:</strong> ${period}</p>
<p><strong>Data de emissão:</strong> ${new Date().toLocaleDateString()}</p>

      <h2>DRE Consolidada</h2>
      <table>
        <tr><td>Receita</td><td>${revenue.toFixed(2)}</td></tr>
        <tr><td>CMV</td><td>${cmv.toFixed(2)}</td></tr>
        <tr><td>Lucro Bruto</td><td>${gross.toFixed(2)}</td></tr>
        <tr><td>Despesas Operacionais</td><td>${operational.toFixed(2)}</td></tr>
        <tr><td><strong>Lucro Líquido</strong></td><td><strong>${net.toFixed(2)}</strong></td></tr>
      </table>

      <h2>Balancete</h2>
      <table>
        <tr>
          <th>Conta</th>
          <th>Débito</th>
          <th>Crédito</th>
          <th>Saldo</th>
        </tr>
  `;

  Object.entries(accountMap).forEach(([account, values]) => {

    const balance = values.debit - values.credit;

    html += `
      <tr>
        <td>${account}</td>
        <td>${values.debit.toFixed(2)}</td>
        <td>${values.credit.toFixed(2)}</td>
        <td>${balance.toFixed(2)}</td>
      </tr>
    `;
  });

  html += `
      </table>

      <h2>Livro Diário</h2>
      <table>
        <tr>
          <th>Data</th>
          <th>Descrição</th>
          <th>Débito</th>
          <th>Crédito</th>
        </tr>
  `;

  entries
    .sort((a,b) => new Date(a.date) - new Date(b.date))
    .forEach(e => {
      html += `
        <tr>
          <td>${new Date(e.date).toLocaleDateString()}</td>
          <td>${e.description}</td>
          <td>${e.type === "debit" ? e.amount.toFixed(2) : ""}</td>
          <td>${e.type === "credit" ? e.amount.toFixed(2) : ""}</td>
        </tr>
      `;
    });

  html += `
      </table>

    </body>
    </html>
  `;

  const win = window.open("", "_blank");
  win.document.write(html);
  win.document.close();
  win.print();
}