import {
  getAllItems,
  addItem,
  getStores,
  getActiveStore
} from "../../../offline/indexedDB.js";

import { formatCurrency } from "../../../utils/currency.js";

export async function init() {
  console.log("Módulo Kits carregado");

  // ===============================
  // ELEMENTOS
  // ===============================
  const nameInput = document.getElementById("kitName");
  const priceInput = document.getElementById("kitPrice");
  const itemsContainer = document.getElementById("kitItems");
  const list = document.getElementById("kitsList");
  const storeSelect = document.getElementById("storeSelect");
  const addItemBtn = document.getElementById("addKitItem");
  const saveKitBtn = document.getElementById("saveKitBtn");

  // 🔒 PROTEÇÃO IMPORTANTE (evita erro do router)
  if (!nameInput || !priceInput || !itemsContainer || !list || !storeSelect) {
    return;
  }

  // ===============================
  // CARREGAR LOJAS
  // ===============================
  const stores = await getStores();
const activeStoreId = await getActiveStore();

storeSelect.innerHTML = `<option value="">Selecione a loja</option>`;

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

  // ===============================
  // PRODUTOS DISPONÍVEIS
  // ===============================
  const products = (await getAllItems())
    .filter(i => i.type === "product");

  function addKitItemRow() {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.gap = "10px";
    row.style.marginBottom = "10px";

    const select = document.createElement("select");

    products.forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      select.appendChild(opt);
    });

    const qty = document.createElement("input");
    qty.type = "number";
    qty.min = 1;
    qty.value = 1;
    qty.style.width = "80px";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remover";
    remove.className = "btn btn-outline";
    remove.onclick = () => row.remove();

    row.append(select, qty, remove);
    itemsContainer.appendChild(row);
  }

  // ===============================
  // EVENTOS
  // ===============================
  if (addItemBtn) {
    addItemBtn.addEventListener("click", addKitItemRow);
  }

  if (saveKitBtn) {
    saveKitBtn.addEventListener("click", async () => {

      if (!nameInput.value || !priceInput.value || !storeSelect.value) {
        alert("Preencha todos os campos obrigatórios");
        return;
      }

      const consolidated = {};

      itemsContainer.querySelectorAll("div").forEach(row => {
        const select = row.querySelector("select");
        const qty = row.querySelector("input");

        const itemId = select.value;
        const quantity = Number(qty.value);

        if (!consolidated[itemId]) {
          consolidated[itemId] = quantity;
        } else {
          consolidated[itemId] += quantity;
        }
      });

      const kitItems = Object.entries(consolidated).map(
        ([itemId, quantity]) => ({
          itemId,
          quantity
        })
      );

      const kit = {
        id: crypto.randomUUID(),
        type: "kit",
        storeId: storeSelect.value,
        name: nameInput.value,
        price: Number(priceInput.value),
        items: kitItems,
        createdAt: new Date().toISOString()
      };

      await addItem(kit);

      alert("Kit criado com sucesso");

      nameInput.value = "";
      priceInput.value = "";
      itemsContainer.innerHTML = "";

      loadKits();
    });
  }

  // ===============================
  // LISTAR KITS
  // ===============================
 async function loadKits() {

  list.innerHTML = "";

  const [items, stores] = await Promise.all([
    getAllItems(),
    getStores()
  ]);

  // criar mapa storeId → nome
  const storeMap = {};
  stores.forEach(s => {
    storeMap[s.id] = s.name;
  });

  items
    .filter(i => i.type === "kit")
    .forEach(k => {

      const li = document.createElement("li");

      const storeName = storeMap[k.storeId] || "Loja desconhecida";

      li.innerHTML = `
        <strong>${k.name}</strong> — ${formatCurrency(k.price)}
        <br>
        <small>Loja: ${storeName}</small>
      `;

      list.appendChild(li);
    });
}

  loadKits();
}
