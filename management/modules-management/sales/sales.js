import {
  getCashMovementsBySession
} from "../../../offline/indexedDB.js";

import {
  getStores,
  getItemsByStore,
  addSale,
  getSalesByStore,
  getTaxes,
  getOpenCashSession,
  openCashSession,
  closeCashSession,
  getActiveStore

} from "../../../offline/indexedDB.js";

import { calculateTax } from "../../../utils/taxCalculator.js";
import { formatCurrency } from "../../../utils/currency.js";

import { updateItem } from "../../../offline/indexedDB.js";
import { addExpense } from "../../../offline/indexedDB.js";
// ===============================
// ESTADO
// ===============================
let cart = [];
let storesMap = {};

// ===============================
// INIT
// ===============================
export async function init() {
  const storeSelect = document.getElementById("storeSelect");
  const itemSelect = document.getElementById("itemSelect");
  const qtyInput = document.getElementById("quantity");

  const goToCashBtn = document.getElementById("goToCashBtn");

if (goToCashBtn) {
  goToCashBtn.onclick = () => {
    const storeId = storeSelect.value;
    window.location.hash = `#cash?storeId=${storeId}`;
    window.dispatchEvent(new Event("hashchange"));
  };
}

  const cartEl = document.getElementById("cart");
  const totalEl = document.getElementById("total");
  const tableBody = document.getElementById("salesTableBody");
  const addItemBtn = document.getElementById("addItem");
  const form = document.getElementById("saleForm");

  const openCashBtn = document.getElementById("openCashBtn");

  
const closeCashBtnSales = document.getElementById("closeCashBtn");
if (closeCashBtnSales) {
  closeCashBtnSales.onclick = async () => {

    const storeId = storeSelect.value;
    const session = await getOpenCashSession(storeId);

    if (!session) {
      alert("Nenhum caixa aberto.");
      return;
    }

    const movements = await getCashMovementsBySession(session.id);

    let totalEntradas = 0;
    let totalSaidas = 0;

    movements.forEach(m => {
      if (m.type === "entrada") totalEntradas += m.amount;
      if (m.type === "saida") totalSaidas += m.amount;
    });

    const saldo = totalEntradas - totalSaidas;

    const confirmar = confirm(
      `Resumo do Caixa:\n\nEntradas: ${totalEntradas.toFixed(2)}\nSaídas: ${totalSaidas.toFixed(2)}\nSaldo: ${saldo.toFixed(2)}\n\nDeseja fechar o caixa?`
    );

    if (!confirmar) return;

    await closeCashSession(session.id, {
      totalEntradas,
      totalSaidas,
      saldo
    });

    alert("Caixa fechado com sucesso!");

    await renderCashPanel();
  };
}



if (goToCashBtn) {
  goToCashBtn.onclick = () => {
    const storeId = storeSelect.value;
    window.location.hash = `#cash?storeId=${storeId}`;
    window.dispatchEvent(new Event("hashchange"));
  };
}

  async function renderCashPanel() {

  const panel = document.getElementById("cashPanel");
  const statusEl = document.getElementById("cashStatus");
  const totalsEl = document.getElementById("cashTotals");
  const movementsEl = document.getElementById("cashMovements");

  const session = await getOpenCashSession(storeSelect.value);

  if (!session) {
    panel.style.display = "none";
    return;
  }

  panel.style.display = "block";

  statusEl.innerHTML = `
    🟢 Caixa aberto às ${new Date(session.openedAt).toLocaleTimeString()}
  `;

  const movements = await getCashMovementsBySession(session.id);

  let totalEntradas = 0;
  let totalSaidas = 0;

  movementsEl.innerHTML = "";

  movements.forEach(m => {

    if (m.type === "entrada") totalEntradas += m.amount;
    if (m.type === "saida") totalSaidas += m.amount;

    const li = document.createElement("li");
    li.textContent = `${m.type.toUpperCase()} - ${m.amount.toFixed(2)}`;
    movementsEl.appendChild(li);
  });

  totalsEl.innerHTML = `
    Total Entradas: ${totalEntradas.toFixed(2)} <br>
    Total Saídas: ${totalSaidas.toFixed(2)} <br>
    <strong>Saldo Atual: ${(totalEntradas - totalSaidas).toFixed(2)}</strong>
  `;
}

if (openCashBtn) {
  openCashBtn.onclick = async () => {

    const storeId = storeSelect.value;

    const existing = await getOpenCashSession(storeId);

    if (existing) {
      alert("Já existe caixa aberto.");
      return;
    }

    const openingAmount = Number(prompt("Valor inicial do caixa:")) || 0;

    await openCashSession({
      id: crypto.randomUUID(),
      storeId,
      openedAt: new Date().toISOString(),
      openingAmount,
      status: "open"
    });

    alert("Caixa aberto com sucesso!");
  };
}

  // 🔒 SEGURANÇA
  if (!storeSelect || !itemSelect || !form) return;

  // ===============================
  // TAXAS
  // ===============================
  const taxes = await getTaxes();
  const taxMap = {};
  taxes.forEach(t => (taxMap[t.id] = t));

  // ===============================
  // LOJAS
  // ===============================
 const stores = await getStores();
const activeStoreId = await getActiveStore();

if (!stores.length) return;

storeSelect.innerHTML = "";

stores.forEach(s => {
  storesMap[s.id] = s.name;

  const opt = document.createElement("option");
  opt.value = s.id;
  opt.textContent = s.name;
  storeSelect.appendChild(opt);
});

// 🔹 aplicar loja ativa automaticamente
if (activeStoreId && stores.find(s => s.id === activeStoreId)) {
  storeSelect.value = activeStoreId;
} else {
  storeSelect.value = stores[0].id;
}

  // ===============================
  // EVENTOS
  // ===============================
  storeSelect.onchange = async () => {
    await loadItems();
    await renderSales();
    await renderCashPanel();
  };

  addItemBtn.onclick = () =>
    addItemToCart(itemSelect, qtyInput, taxMap, cartEl, totalEl);

  form.onsubmit = async e => {
    e.preventDefault();
    await finalizeSale(storeSelect, cartEl, totalEl, tableBody);
  };

  // ===============================
  // INICIAL
  // ===============================
 
  await loadItems();
  await renderSales();
  await renderCashPanel();

  // ===============================
  // FUNÇÕES INTERNAS
  // ===============================
  async function loadItems() {
    itemSelect.innerHTML = "";

    const items = await getItemsByStore(storeSelect.value);

    items.forEach(i => {
      const opt = document.createElement("option");
      opt.value = i.id;
      opt.dataset.price = i.price;
      opt.dataset.type = i.type;

      opt.textContent =
        i.type === "kit"
          ? `🧩 ${i.name} (${i.price})`
          : `${i.name} (${i.price})`;

      itemSelect.appendChild(opt);
    });
  }

  function renderCart() {
    cartEl.innerHTML = "";
    let total = 0;

    cart.forEach((ci, index) => {
      total += ci.subtotal;

      const li = document.createElement("li");
      li.innerHTML = `
        ${ci.name}
        <input type="number" min="1" value="${ci.quantity}"
          style="width:60px"
          onchange="updateCartItem(${index}, this.value)" />
        = ${ci.subtotal.toFixed(2)}
        <button onclick="removeCartItem(${index})">✕</button>
      `;

      cartEl.appendChild(li);
    });

    totalEl.textContent = formatCurrency(total);

  }

  async function renderSales() {
    tableBody.innerHTML = "";

    const sales = await getSalesByStore(storeSelect.value);

    sales.forEach(sale => {
      const tr = document.createElement("tr");

      tr.innerHTML = `
        <td>${new Date(sale.createdAt).toLocaleString()}</td>
        <td>${storesMap[sale.storeId] || "—"}</td>
        <td>—</td>
        <td>${formatCurrency(sale.total)}</td>
        <td>Venda concluída</td>
      `;

      tr.style.cursor = "pointer";
      tr.onclick = () => {
        window.location.hash = `#sale-details?saleId=${sale.id}`;
        window.dispatchEvent(new Event("hashchange"));
      };

      tableBody.appendChild(tr);
    });
  }

 async function addItemToCart(
  itemSelect,
  qtyInput,
  taxMap,
  cartEl,
  totalEl
) {
  const opt = itemSelect.selectedOptions[0];
  if (!opt) return;

  const price = Number(opt.dataset.price);
  const qty = Number(qtyInput.value) || 1;
  const type = opt.dataset.type;

 const items = await getItemsByStore(storeSelect.value);
const item = items.find(i => i.id === opt.value);
if (!item) return;

// ===============================
// BLOQUEIO DE STOCK
// ===============================
if (type !== "kit") {

  if (!item.stock || item.stock <= 0) {
    alert("Stock indisponível. Produto esgotado.");
    return;
  }

  if (qty > item.stock) {
    alert(`Stock insuficiente. Disponível: ${item.stock}`);
    return;
  }

}

  // ===============================
  // VALIDADE (AGORA ESTÁ NO LUGAR CERTO)
  // ===============================
  if (item.expiryDate) {
    const today = new Date().toISOString().split("T")[0];

    if (item.expiryDate < today) {

      const action = prompt(
        `⚠️ Produto expirado em ${item.expiryDate}\n\nDigite:\n1 - Baixar preço\n2 - Descartar`
      );

      if (action === "2") {
        await handleDiscard(item, storeSelect.value);
        alert("Produto descartado e prejuízo registado.");
        return;
      }

      if (action === "1") {
        const discountPercent = Number(
          prompt("Percentagem de desconto (ex: 30):")
        );

        if (!discountPercent || discountPercent <= 0) return;

        const originalPrice = item.price;
        const newPrice =
          originalPrice - (originalPrice * discountPercent / 100);

        const loss =
          (originalPrice - newPrice) * qty;

        item.price = newPrice;

        await addLossExpense(storeSelect.value, loss);

        alert(
          `Preço reduzido para ${newPrice.toFixed(2)}\nPerda registada: ${loss.toFixed(2)}`
        );
      }
    }
  }

  const tax = item.taxId ? taxMap[item.taxId] : null;

  const calc = calculateTax({
    price,
    quantity: qty,
    tax
  });

    // PRODUTO NORMAL
if (type !== "kit") {

  const existing = cart.find(ci =>
    ci.type === "product" && ci.itemId === item.id
  );

  if (existing) {

    existing.quantity += qty;

    const recalculated = calculateTax({
      price,
      quantity: existing.quantity,
      tax
    });

    existing.subtotal = recalculated.subtotal;
    existing.tax = recalculated.tax;
    existing.total = recalculated.total;

  } else {

    cart.push({
      type: "product",
      itemId: item.id,
      name: item.name,
      price,
      cost: item.cost || 0,
      quantity: qty,
      taxId: item.taxId || null,
      subtotal: calc.subtotal,
      tax: calc.tax,
      total: calc.total
    });

  }

  renderCart();
  return;
}


    // KIT
    cart.push({
      type: "kit",
      kitId: item.id,
      name: item.name,
      price,
      quantity: qty,
      subtotal: price * qty,
      tax: 0,
      total: price * qty
    });

    renderCart();
  }

  async function finalizeSale(storeSelect, cartEl, totalEl, tableBody) {
    if (!cart.length) return;

    const saleId = crypto.randomUUID();

    const totals = cart.reduce(
      (acc, i) => {
        acc.subtotal += i.subtotal;
        acc.tax += i.tax;
        acc.total += i.total;
        return acc;
      },
      { subtotal: 0, tax: 0, total: 0 }
    );

    const sale = {
      id: saleId,
      storeId: storeSelect.value,
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      createdAt: new Date().toISOString()
    };

    const saleItems = [];

    for (const ci of cart) {
      if (ci.type === "product") {
       saleItems.push({
  id: crypto.randomUUID(),
  saleId,
  itemId: ci.itemId,
  name: ci.name,
  price: ci.price,
cost: ci.cost || 0,
  quantity: ci.quantity,
  subtotal: ci.subtotal
});
      }

     if (ci.type === "kit") {
  const kitItems = await getItemsByStore(storeSelect.value);
  const kit = kitItems.find(i => i.id === ci.kitId);
  if (!kit || !kit.items) continue;

  // 👇 consolidar produtos do kit
  const consolidated = {};

  kit.items.forEach(ki => {
    const totalQty = ki.quantity * ci.quantity;

    if (!consolidated[ki.itemId]) {
      consolidated[ki.itemId] = totalQty;
    } else {
      consolidated[ki.itemId] += totalQty;
    }
  });

  Object.entries(consolidated).forEach(([itemId, quantity]) => {
    saleItems.push({
      id: crypto.randomUUID(),
      saleId,
      itemId,
      name: `${ci.name} (kit)`,
      price: 0,
      quantity,
      subtotal: 0,
      origin: "kit"
    });
  });
}

    }

   await addSale(sale, saleItems);

cart = [];
renderCart();
await renderSales();
await renderCashPanel();

// 🔥 REDIRECIONAR AUTOMATICAMENTE PARA FATURA
window.location.hash = `#invoice?saleId=${saleId}`;
window.dispatchEvent(new Event("hashchange"));

  }
}

// ===============================
// DESCARTE
// ===============================
async function handleDiscard(item, storeId) {

  const items = await getItemsByStore(storeId);
  const target = items.find(i => i.id === item.id);
  if (!target) return;

  const lostValue = (target.cost || 0) * (target.stock || 0);

  target.stock = 0;

  await updateItem(target);

  await addExpense({
    id: crypto.randomUUID(),
    storeId,
    name: "Perda por Validade",
categoryId: "expiry_loss",
    type: "variable",
    expenseGroup: "operational",
    amount: lostValue,
    createdAt: new Date().toISOString()
  });
}

// ===============================
// PERDA POR DESCONTO
// ===============================
async function addLossExpense(storeId, amount) {

  await addExpense({
    id: crypto.randomUUID(),
    storeId,
    name: "Perda por Validade (Desconto)",
    categoryId: "expiry_loss",
    type: "variable",
    expenseGroup: "operational",
    amount,
    createdAt: new Date().toISOString()
  });

}
// ===============================
// FUNÇÕES GLOBAIS (HTML)
// ===============================
window.updateCartItem = function (index, qty) {
  qty = Number(qty) || 1;

  const item = cart[index];
  if (!item) return;

  item.quantity = qty;

  // recalcular corretamente
  const recalculated = calculateTax({
    price: item.price,
    quantity: qty,
    tax: item.taxId ? { id: item.taxId } : null
  });

  item.subtotal = recalculated.subtotal;
  item.tax = recalculated.tax;
  item.total = recalculated.total;

  // 👇 agora sim atualiza tudo
  const cartEl = document.getElementById("cart");
  const totalEl = document.getElementById("total");

  if (cartEl && totalEl) {
    cartEl.innerHTML = "";
    let total = 0;

    cart.forEach((ci, i) => {
      total += ci.total;

      const li = document.createElement("li");
      li.innerHTML = `
        ${ci.name}
        <input type="number" min="1" value="${ci.quantity}"
          style="width:60px"
          onchange="updateCartItem(${i}, this.value)" />
        = ${formatCurrency(ci.total)}

        <button onclick="removeCartItem(${i})">✕</button>
      `;

      cartEl.appendChild(li);
    });

    totalEl.textContent = total.toFixed(2);
  }
};


window.removeCartItem = function (index) {
  cart.splice(index, 1);

  const cartEl = document.getElementById("cart");
  const totalEl = document.getElementById("total");

  cartEl.innerHTML = "";

  let total = 0;

  cart.forEach((ci, i) => {
    total += ci.total;

    const li = document.createElement("li");
    li.innerHTML = `
      ${ci.name}
      <input type="number" min="1" value="${ci.quantity}"
        style="width:60px"
        onchange="updateCartItem(${i}, this.value)" />
      = ${ci.total.toFixed(2)}
      <button onclick="removeCartItem(${i})">✕</button>
    `;

    cartEl.appendChild(li);
  });

  totalEl.textContent = total.toFixed(2);
};

