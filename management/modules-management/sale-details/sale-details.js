
import {
  getSaleItems,
  getSaleById,
  getStores
} from "../../../offline/indexedDB.js";

export async function init() {
  console.log("Módulo Detalhes da Venda carregado");

  document.querySelector(".sale-details").insertAdjacentHTML(
    "afterbegin",
    `<p class="subtitle">Visualização detalhada da venda selecionada</p>`
  );

  // obter saleId da URL hash
  const params = new URLSearchParams(window.location.hash.split("?")[1]);
  const saleId = params.get("saleId");

  if (!saleId) {
    alert("Venda não encontrada");
    return;
  }

  const itemsBody = document.getElementById("saleItemsBody");
  const storeEl = document.getElementById("saleStore");
  const dateEl = document.getElementById("saleDate");
  const totalEl = document.getElementById("saleTotal");

  // 🔹 1. buscar venda real
  const sale = await getSaleById(saleId);
  if (!sale) {
    alert("Venda não encontrada");
    return;
  }

  // 🔹 2. mapear lojas
  const stores = await getStores();
  const storeMap = {};
  stores.forEach(s => {
    storeMap[s.id] = s.name;
  });

  // 🔹 3. preencher cabeçalho com dados reais
  storeEl.textContent = storeMap[sale.storeId] || "—";
  dateEl.textContent = new Date(sale.createdAt).toLocaleString();
  totalEl.textContent = sale.total.toFixed(2);

  // 🔹 4. buscar itens da venda
  const saleItems = await getSaleItems(saleId);

  if (saleItems.length === 0) {
    itemsBody.innerHTML = "<tr><td colspan='4'>Sem itens</td></tr>";
    return;
  }

  // 🔹 5. preencher tabela
  itemsBody.innerHTML = "";
  saleItems.forEach(i => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${i.name}</td>
      <td>${i.price}</td>
      <td>${i.quantity}</td>
      <td>${i.subtotal}</td>
    `;
    itemsBody.appendChild(tr);
  });

 document.getElementById("generateInvoice").onclick = () => {
  window.location.hash = `#invoice?saleId=${sale.id}`;
  window.dispatchEvent(new Event("hashchange"));
};


}
