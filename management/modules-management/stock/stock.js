import { getStores, getItemsByStore, addStockMovement, getStockByItem, addExpense, getBatchesByItem } from "../../../offline/indexedDB.js";
import { getActiveStore } from "../../../offline/indexedDB.js";

let itemsCache = {};

export async function init() {
  console.log("Módulo Stock carregado");

  const storeSelect = document.getElementById("storeSelect");
  const itemSelect = document.getElementById("itemSelect");
  const form = document.getElementById("stockForm");
  const tableBody = document.getElementById("stockTableBody");
  const stockSummaryBody = document.getElementById("stockSummaryBody");

  const stores = await getStores();

  // carregar lojas
  stores.forEach(s => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.name;
    storeSelect.appendChild(opt);
  });

  const activeStoreId = await getActiveStore();

if (activeStoreId && stores.find(s => s.id === activeStoreId)) {
  storeSelect.value = activeStoreId;
} else if (stores.length) {
  storeSelect.value = stores[0].id;
}

if (storeSelect.value) {
  await loadItems();
}

  async function loadItems() {
    itemSelect.innerHTML = "";
    itemsCache = {}; // 👈 reset correto

    const items = await getItemsByStore(storeSelect.value);

    const products = items.filter(i => i.type === "product");

    products.forEach(i => {
      itemsCache[i.id] = i;

      const opt = document.createElement("option");
      opt.value = i.id;
      opt.textContent = `${i.name} (Stock: ${i.stock})`;
      itemSelect.appendChild(opt);
    });

    await renderStockSummary(storeSelect.value);

    // 👇 carrega histórico automaticamente do primeiro item
    if (products.length) {
      itemSelect.value = products[0].id;
      await loadHistory(products[0].id);
    } else {
      tableBody.innerHTML = "";
    }
  }

  async function loadHistory(itemId) {
    tableBody.innerHTML = "";
    const history = await getStockByItem(itemId);

    history.forEach(m => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${itemsCache[m.itemId]?.name || "—"}</td>
        <td>${new Date(m.createdAt).toLocaleString()}</td>
        <td>${m.type}</td>
        <td>${m.quantity}</td>
        <td>${m.note || "-"}</td>
      `;
      tableBody.appendChild(tr);
    });
  }

  storeSelect.onchange = loadItems;
  itemSelect.onchange = () => loadHistory(itemSelect.value);

  form.onsubmit = async (e) => {
    e.preventDefault();

    const movement = {
      id: crypto.randomUUID(),
      storeId: storeSelect.value,
      itemId: itemSelect.value,
      type: document.getElementById("movementType").value,
      quantity: Number(document.getElementById("quantity").value),
      note: document.getElementById("note").value,
      createdAt: new Date().toISOString()
    };

    await addStockMovement(movement);

    const item = itemsCache[movement.itemId];
   if (movement.type === "entrada" && item.cost) {
  await addExpense({
  id: crypto.randomUUID(),
  storeId: movement.storeId,
  name: "Compra de Mercadoria",
  categoryId: "stock",
  type: "variable",
  expenseGroup: "stock", // 👈 NOVO
  amount: item.cost * movement.quantity,
  createdAt: new Date().toISOString()
});
}

await loadItems();
await loadHistory(movement.itemId);
await renderStockSummary(storeSelect.value);

form.reset();
}



async function renderStockSummary(storeId) {

  stockSummaryBody.innerHTML = "";

  const items = await getItemsByStore(storeId);

  const products = items.filter(i => i.type === "product");

  for (const p of products) {

    const tr = document.createElement("tr");

    let status = "Normal";

    if (p.stock <= 0) status = "Sem stock";
    else if (p.stock < 5) status = "Baixo";

    let expiryWarning = "";
    let expiryDate = "—";
    let batchNumber = "—";

    const batches = await getBatchesByItem(p.id);

    if (batches.length) {

      const sorted = batches
        .filter(b => b.expiryDate)
        .sort((a,b) => new Date(a.expiryDate) - new Date(b.expiryDate));

      if (sorted.length) {

        const firstBatch = sorted[0];

        expiryDate = firstBatch.expiryDate || "—";
        batchNumber = firstBatch.batchNumber || "—";

        const today = new Date();
        const expiry = new Date(expiryDate);

        const diffDays =
          (expiry - today) / (1000 * 60 * 60 * 24);

        if (diffDays <= 7 && diffDays >= 0) {
          expiryWarning = "⚠️ Expira em breve";
        }

        if (diffDays < 0) {
          expiryWarning = "❌ Expirado";
        }
      }
    }

    tr.innerHTML = `
<td>${p.name}</td>
<td>${p.stock}</td>
<td>${batchNumber}</td>
<td>
  ${expiryDate}
  <br>
  <small>${expiryWarning}</small>
</td>
<td>${status}</td>
`;

    stockSummaryBody.appendChild(tr);
  }
}
}