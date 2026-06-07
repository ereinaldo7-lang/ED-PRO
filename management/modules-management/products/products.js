import { getStores, getActiveStore } from "../../../offline/indexedDB.js";
import { addItem, getItemsByStore, addItemBatch, getBatchesByItem } from "../../../offline/indexedDB.js";
import { updateItem, deleteItem } from "../../../offline/indexedDB.js";
import { getTaxes } from "../../../offline/indexedDB.js";
import { getPricingProfiles } from "../../../offline/indexedDB.js";
import { getCategories } from "../../../offline/indexedDB.js";
import { formatCurrency } from "../../../utils/currency.js";
import { addExpense } from "../../../offline/indexedDB.js";

let editingItemId = null;
let currentSort = {
  field: null,
  direction: "asc"
};

export async function init() {
  console.log("Módulo Produtos & Serviços carregado");

  const form = document.getElementById("productForm");
  const storeSelect = document.getElementById("storeId");
  const typeSelect = document.getElementById("itemType");
  const stockField = document.getElementById("stockField");
  const tableBody = document.getElementById("itemsTableBody");

  const categorySelect = document.getElementById("productCategory");
  const subcategorySelect = document.getElementById("productSubcategory");

  const pricingModeSelect = document.getElementById("pricingMode");
  const pricingProfileSelect = document.getElementById("pricingProfileId");
  const pricingProfileWrapper = document.getElementById("pricingProfileWrapper");

  const filterCategory = document.getElementById("filterCategory");
  const filterSubcategory = document.getElementById("filterSubcategory");

  const searchInput = document.getElementById("searchProduct");
  if (!form || !storeSelect) return;

  const nameInput = document.getElementById("name");
  const descriptionInput = document.getElementById("description");
  const priceInput = document.getElementById("price");
  const costInput = document.getElementById("cost");
  const unitProfitInput = document.getElementById("unitProfit");
  const stockInput = document.getElementById("stock");
  const taxSelect = document.getElementById("taxId");
  const batchInput = document.getElementById("batchNumber");
  const expiryInput = document.getElementById("expiryDate");

 searchInput?.addEventListener ("input", () => {
 renderItems(storeSelect.value);
  });
  // ===============================
  // TAXAS
  // ===============================
  const taxes = await getTaxes();
  taxes.forEach(t => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = `${t.name} (${t.rate}%)`;
    taxSelect.appendChild(opt);
  });

  // ===============================
  // LOJAS
  // ===============================
  const stores = await getStores();
const activeStoreId = await getActiveStore();

if (!stores.length) {
  form.innerHTML = "<p>Crie uma loja antes de criar produtos.</p>";
  return;
}

stores.forEach(s => {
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
  // CATEGORIAS
  // ===============================
  const categories = await getCategories();

  if (categorySelect) {
    categorySelect.innerHTML =
      `<option value="">Selecione a categoria</option>`;

    const mainCategories = categories.filter(c => c.parentId === null);

    mainCategories.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = cat.name;
      categorySelect.appendChild(opt);
    });

    categorySelect.addEventListener("change", () => {
      const selected = categorySelect.value;

      if (!subcategorySelect) return;

      subcategorySelect.innerHTML =
        `<option value="">Selecione a subcategoria</option>`;

      categories
        .filter(c => c.parentId === selected)
        .forEach(sub => {
          const opt = document.createElement("option");
          opt.value = sub.id;
          opt.textContent = sub.name;
          subcategorySelect.appendChild(opt);
        });
    });
  }
if (filterCategory) {
  filterCategory.innerHTML = `<option value="">Todas</option>`;

  const mainCategories = categories.filter(c => c.parentId === null);

  mainCategories.forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat.id;
    opt.textContent = cat.name;
    filterCategory.appendChild(opt);
  });
}
filterCategory?.addEventListener("change", () => {
  const selected = filterCategory.value;

  filterSubcategory.innerHTML = `<option value="">Todas</option>`;

  categories
    .filter(c => c.parentId === selected)
    .forEach(sub => {
      const opt = document.createElement("option");
      opt.value = sub.id;
      opt.textContent = sub.name;
      filterSubcategory.appendChild(opt);
    });

  renderItems(storeSelect.value);
});

  // ===============================
  // PERFIS DE PREÇO
  // ===============================
  const profiles = await getPricingProfiles();

  if (pricingProfileSelect) {
    pricingProfileSelect.innerHTML =
      `<option value="">Selecione o perfil</option>`;

    profiles.forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      pricingProfileSelect.appendChild(opt);
    });
  }

  if (pricingModeSelect) {
    pricingModeSelect.addEventListener("change", () => {
      if (pricingModeSelect.value === "profile") {
        pricingProfileWrapper.style.display = "block";
        priceInput.disabled = true;
      } else {
        pricingProfileWrapper.style.display = "none";
        pricingProfileSelect.value = "";
        priceInput.disabled = false;
      }
    });
  }

  if (pricingProfileSelect) {
    pricingProfileSelect.addEventListener("change", () => {
      const profile = profiles.find(
        p => p.id === pricingProfileSelect.value
      );

      if (!profile) return;

      const cost = Number(costInput.value) || 0;
      const price = cost + (cost * profile.profitPercent / 100);

      priceInput.value = price.toFixed(2);
      updateUnitProfit();
    });
  }

  // ===============================
  // EVENTOS UI
  // ===============================
  typeSelect.onchange = () => {
    stockField.style.display =
      typeSelect.value === "service" ? "none" : "block";
  };

  costInput.addEventListener("input", updateUnitProfit);
  priceInput.addEventListener("input", updateUnitProfit);

  storeSelect.onchange = () => {
    if (storeSelect.value) renderItems(storeSelect.value);
  };

  // ===============================
  // SUBMIT
  // ===============================
form.onsubmit = async e => {
  e.preventDefault();

  let previousItem = null;

  if (editingItemId) {
    const items = await getItemsByStore(storeSelect.value);
    previousItem = items.find(i => i.id === editingItemId);
  }

  const newStock =
    typeSelect.value === "product"
      ? Number(stockInput.value) || 0
      : null;

  const item = {
    id: editingItemId || crypto.randomUUID(),
    storeId: storeSelect.value,
    type: typeSelect.value,
    name: nameInput.value,
    description: descriptionInput?.value || "",
    cost: Number(costInput.value) || 0,
    price: Number(priceInput.value) || 0,
    pricingProfileId:
      pricingModeSelect.value === "profile"
        ? pricingProfileSelect.value
        : null,
    stock: newStock,
    taxId: taxSelect.value || null,
    categoryId:
      subcategorySelect?.value ||
      categorySelect?.value ||
      null,
    unit: document.getElementById("unit")?.value || "un",
    unitConversion: Number(document.getElementById("unitConversion")?.value) || null,
    fractionalSale: document.getElementById("fractionalSale")?.value || "no",
    minSaleQty: Number(document.getElementById("minSaleQty")?.value) || 1,
    expiryDate: document.getElementById("expiryDate")?.value || null,
    createdAt: new Date().toISOString(),
  };

  // 👉 Guardar item
  if (editingItemId) {
    await updateItem(item);
  } else {
    await addItem(item);
  }


  // ===============================
// GUARDAR LOTE
// ===============================

if (item.type === "product" && newStock > 0) {

  const batch = {
    id: crypto.randomUUID(),
    itemId: item.id,
    storeId: item.storeId,
    batchNumber: batchInput?.value || "LOTE-1",
    quantity: newStock,
    expiryDate: expiryInput?.value || null,
    createdAt: new Date().toISOString()
  };

  await addItemBatch(batch);
}
  // ===============================
  // 💰 REGISTAR DESPESA AUTOMÁTICA
  // ===============================
  if (item.type === "product") {

    let stockDifference = 0;

    if (!previousItem) {
      // Produto novo
      stockDifference = newStock;
    } else {
      // Produto editado
      stockDifference = newStock - (previousItem.stock || 0);
    }

    // Só gera despesa se aumentou stock
    if (stockDifference > 0 && item.cost > 0) {
    await addExpense({
  id: crypto.randomUUID(),
  storeId: item.storeId,
  name: "Compra Inicial / Ajuste de Stock",
  type: "variable",
  categoryId: "stock",
  expenseGroup: "stock", // 👈 NOVO
  amount: item.cost * stockDifference,
  createdAt: new Date().toISOString()
});
    }
  }

  editingItemId = null;
  form.reset();
  unitProfitInput.value = "0.00";
  renderItems(item.storeId);
};

  // ===============================
  // RENDER
  // ===============================
  async function renderItems(storeId) {
    const totalProductsEl = document.getElementById("totalProducts");
const lowStockEl = document.getElementById("lowStockCount");

let totalProducts = 0;
let lowStockCount = 0;

    if (!tableBody) return;

    const totalInventoryEl = document.getElementById("totalInventoryValue");
let totalInventoryValue = 0;

    const itemsList = document.getElementById("itemsList");
if (itemsList) itemsList.innerHTML = "";

    tableBody.innerHTML = "";

    let items = await getItemsByStore(storeId);
    const stores = await getStores();
    const categories = await getCategories();

   const searchTerm = searchInput?.value?.toLowerCase() || "";


    if (searchTerm) {
  items = items.filter(i =>
    i.name.toLowerCase().includes(searchTerm)
  );
}

const selectedCategory = filterCategory?.value;
const selectedSubcategory = filterSubcategory?.value;

if (selectedSubcategory) {
  items = items.filter(i => i.categoryId === selectedSubcategory);
} else if (selectedCategory) {
  const subIds = categories
    .filter(c => c.parentId === selectedCategory)
    .map(c => c.id);

  items = items.filter(i =>
    i.categoryId === selectedCategory ||
    subIds.includes(i.categoryId)
  );
}

if (currentSort.field) {
  items.sort((a, b) => {
    let valA;
    let valB;

    if (currentSort.field === "profit") {
      valA = (a.price || 0) - (a.cost || 0);
      valB = (b.price || 0) - (b.cost || 0);

    } else if (currentSort.field === "stockValue") {
      valA = (a.cost || 0) * (a.stock || 0);
      valB = (b.cost || 0) * (b.stock || 0);

    } else {
      valA = a[currentSort.field] || 0;
      valB = b[currentSort.field] || 0;
    }

    if (valA > valB) return currentSort.direction === "asc" ? 1 : -1;
    if (valA < valB) return currentSort.direction === "asc" ? -1 : 1;
    return 0;
  });
}

    for (const item of items) {

let nearestExpiry = null;
let expiryWarning = "";
let batchNumber = "—"
      const batches = await getBatchesByItem(item.id);

      if (batches.length) {

  const sorted = batches
    .filter(b => b.expiryDate)
    .sort((a,b) => new Date(a.expiryDate) - new Date(b.expiryDate));

  if (sorted.length) {

    const firstBatch = sorted[0]

    nearestExpiry = sorted[0].expiryDate;
    batchNumber = firstBatch.batchNumber || "—"

    const today = new Date();
    const expiry = new Date(nearestExpiry);

    const diffDays =
      (expiry - today) / (1000 * 60 * 60 * 24);

   if (diffDays <= 7 && diffDays >= 0) {
      expiryWarning = "⚠️ Expira em breve"
      tr.classList.add("expiry-warning")
    }

     if (diffDays < 0) {
      expiryWarning = "❌ Expirado"
      tr.classList.add("expired-row")
    }
  }
}
      if (item.type === "product") {
  totalProducts++;

  if ((item.stock || 0) <= 5) {
    lowStockCount++;
  }



}

      
      if (itemsList) {
  const li = document.createElement("li");
  li.textContent = `${item.name} — ${formatCurrency(item.price)}`;
  itemsList.appendChild(li);
}

      const profit =
        (Number(item.price) || 0) - (Number(item.cost) || 0);

      const category = categories.find(c => c.id === item.categoryId);

      const tr = document.createElement("tr");

      if (profit < 0) {
  tr.classList.add("loss-row");
}

if (item.type === "product" && (item.stock || 0) <= 5) {
  tr.classList.add("low-stock-row");
}


      const stockValue =
  item.type === "product"
    ? (item.cost || 0) * (item.stock || 0)
    : 0;

    if (item.type === "product") {
  totalInventoryValue += stockValue;
}

// ALERTA DE VALIDADE


if (item.expiryDate) {

 let expiryWarning = "";
let nearestExpiry = null;

if (batches.length) {

  const sorted = batches
    .filter(b => b.expiryDate)
    .sort((a,b) => new Date(a.expiryDate) - new Date(b.expiryDate));

  if (sorted.length) {

    nearestExpiry = sorted[0].expiryDate;

    const today = new Date();
    const expiry = new Date(nearestExpiry);

    const diffDays =
      (expiry - today) / (1000 * 60 * 60 * 24);

    if (diffDays <= 7 && diffDays >= 0) {
      expiryWarning = "⚠️ Expira em breve";
      tr.classList.add("expiry-warning");
    }

    if (diffDays < 0) {
      expiryWarning = "❌ Expirado";
      tr.classList.add("expired-row");
    }
  }
}


}

     tr.innerHTML = `
<td>${item.name}</td>

<td>${stores.find(s => s.id === item.storeId)?.name || "—"}</td>

<td>${item.type}</td>

<td>${
  category?.parentId
    ? categories.find(c => c.id === category.parentId)?.name || "—"
    : category?.name || "—"
}</td>

<td>${category?.parentId ? category.name : "—"}</td>

<td>${item.unit || "un"}</td>

<td>${
  item.unitConversion
    ? `1 ${item.unit} = ${item.unitConversion} un`
    : "—"
}</td>

<td>${item.fractionalSale === "yes" ? "Sim" : "Não"}</td>

<td>${item.minSaleQty || 1}</td>

<td>${item.type === "product" ? item.stock : "—"}</td>

<td>${
  item.type === "product"
    ? formatCurrency(stockValue)
    : "—"
}</td>

<td>${formatCurrency(item.cost)}</td>

<td>${formatCurrency(item.price)}</td>

<td>${formatCurrency(profit)}</td>

<td>${batchNumber || "—"}</td>

<td>
  ${nearestExpiry || "—"}
  <br>
  <small>${expiryWarning}</small>
</td>

<td class="actions-cell">
  <button class="btn btn-outline">Editar</button>
  <button class="btn btn-danger">Apagar</button>
</td>
`;
if (profit < 0) {
  tr.classList.add("loss-row");
}




      const [editBtn, deleteBtn] = tr.querySelectorAll("button");

      editBtn.onclick = () => {
        editingItemId = item.id;

        storeSelect.value = item.storeId;
        typeSelect.value = item.type;
        nameInput.value = item.name;
        descriptionInput.value = item.description || "";
        costInput.value = item.cost ?? 0;
        priceInput.value = item.price ?? 0;
        stockInput.value = item.stock ?? 0;
        taxSelect.value = item.taxId || "";

        updateUnitProfit();
        window.scrollTo({ top: 0, behavior: "smooth" });
      };

      deleteBtn.onclick = async () => {
        if (!confirm("Apagar item?")) return;
        await deleteItem(item.id);
        renderItems(storeId);
      };
      tableBody.appendChild(tr);
    }

    if (totalInventoryEl) {
      totalInventoryEl.textContent = formatCurrency(totalInventoryValue);
    }
    if (totalProductsEl) {
  totalProductsEl.textContent = totalProducts;
}

if (lowStockEl) {
  lowStockEl.textContent = lowStockCount;
}

}


  function updateUnitProfit() {
    const cost = Number(costInput.value) || 0;
    const price = Number(priceInput.value) || 0;
    unitProfitInput.value = (price - cost).toFixed(2);
  }

  if (storeSelect.value) renderItems(storeSelect.value);
  document.querySelectorAll("th[data-sort]").forEach(th => {
  th.style.cursor = "pointer";

  th.addEventListener("click", () => {
    const field = th.dataset.sort;

    if (currentSort.field === field) {
      currentSort.direction =
        currentSort.direction === "asc" ? "desc" : "asc";
    } else {
      currentSort.field = field;
      currentSort.direction = "asc";
    }

    renderItems(storeSelect.value);
  });
});

filterSubcategory?.addEventListener("change", () => {
  renderItems(storeSelect.value);
});

}
