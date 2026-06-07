import {
saveWarehouse,
getWarehouses,
deleteWarehouse,
saveLocation,
getLocations,
saveAllocation,
getAllocations,
getMovements,
saveInventory,
getInventory,
getAllItems,
addStockMovement
} from "../../../offline/indexedDB.js";
import { registerInventoryLossExpense } from "../finance/finance.js";
export async function init() {

  initTabs();
  initWarehouseCards();

  await loadAll();
  bindEvents();

}

async function syncPhysicalInventory(productId){

const items = await getAllItems();
const allocations = await getAllocations();

const product = items.find(p=>p.id === productId);

if(!product) return;

const systemQty = Number(product.stock || 0);

const productAllocations =
allocations.filter(a=>a.productId === productId);

let physicalTotal =
productAllocations.reduce((sum,a)=>sum+a.quantity,0);

/* SE FÍSICO MAIOR → REDUZIR */
if(physicalTotal > systemQty){

let excess = physicalTotal - systemQty;

/* reduz das maiores localizações primeiro */
const ordered =
[...productAllocations]
.sort((a,b)=>b.quantity-a.quantity);

for(const alloc of ordered){

if(excess <= 0) break;

const reduce =
Math.min(alloc.quantity,excess);

alloc.quantity -= reduce;

excess -= reduce;

await saveAllocation(alloc);

}

}

/* SE SISTEMA MAIOR → AUMENTAR */
if(systemQty > physicalTotal){

let missing = systemQty - physicalTotal;

const first = productAllocations[0];

if(first){

first.quantity += missing;

await saveAllocation(first);

}else{

await saveAllocation({

id: crypto.randomUUID(),
productId: productId,
locationId:"UNASSIGNED",
quantity: missing

});

}

}

}
/* ============================= */
/* TABS */
/* ============================= */

function initTabs(){

  const buttons = document.querySelectorAll(".warehouse-section-btn");

  buttons.forEach(btn=>{

    btn.addEventListener("click",()=>{

      const id = "tab-" + btn.dataset.tab;
      const section = document.getElementById(id);

      if(!section) return;

      const visible = section.style.display === "block";

      section.style.display = visible ? "none" : "block";

      btn.classList.toggle("active");

      if(!visible){
        section.scrollIntoView({
          behavior:"smooth",
          block:"start"
        });
      }

    });

  });

}

function initWarehouseCards() {

  const cards = document.querySelectorAll(".warehouse-card");

  cards.forEach(card => {

    card.addEventListener("click", () => {

      const tab = card.dataset.warehouse;

      const contents = document.querySelectorAll(".tab-content");

      contents.forEach(c => {
        c.style.display = "none";
      });

      const target = document.getElementById("tab-" + tab);

      if (target) {

        target.style.display = "block";

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      }

    });

  });

}
/* ============================= */
/* LOAD ALL DATA */
/* ============================= */

async function loadAll() {
  await loadWarehouses();
  await loadLocations();
  await loadLocationSelects();
  await loadProducts();
  await loadAllocations();
  await loadMovements();
  await loadInventory();
  await updateMetrics();
  await renderWarehouseInsights();
}
/* ============================= */
/* WAREHOUSES */
/* ============================= */

async function loadWarehouses() {
  const warehouses = await getWarehouses();
  const table = document.getElementById("warehouseTable");
  const select = document.getElementById("locationWarehouse");

  table.innerHTML = "";
  select.innerHTML = "<option value=''>Selecione</option>";

  warehouses.forEach(w => {
    table.innerHTML += `
      <tr>
        <td>${w.name}</td>
        <td>${w.address || "-"}</td>
        <td>
          <button onclick="deleteWarehouse('${w.id}')">Excluir</button>
        </td>
      </tr>
    `;

    select.innerHTML += `<option value="${w.id}">${w.name}</option>`;
  });
}

/* ============================= */
/* LOCATIONS */
/* ============================= */

async function loadLocations() {
  const locations = await getLocations();
  const table = document.getElementById("locationTable");
  table.innerHTML = "";

  locations.forEach(loc => {
    table.innerHTML += `
      <tr>
        <td>${loc.warehouseId}</td>
        <td>${loc.code}</td>
        <td>${loc.description || "-"}</td>
        <td>-</td>
      </tr>
    `;
  });
}

async function loadLocationSelects() {

  const locations = await getLocations();

  const selects = [
    "allocationLocation",
    "movementFrom",
    "movementTo",
    "inventoryLocation"
  ];

  selects.forEach(id => {

    const select = document.getElementById(id);
    if (!select) return;

    select.innerHTML = "<option value=''>Selecione</option>";

    locations.forEach(l => {
      select.innerHTML += `
        <option value="${l.id}">
          ${l.code}
        </option>
      `;
    });

  });

}

/* ============================= */
/* PRODUCTS FROM STOCK */
/* ============================= */

async function loadProducts() {

  const allItems = await getAllItems();

  const products = allItems.filter(i =>
    i.type === "product" && (i.stock || 0) > 0
  );

  const selects = [
    "allocationProduct",
    "movementProduct",
    "inventoryProduct"
  ];

  selects.forEach(id => {

    const select = document.getElementById(id);
    if (!select) return;

    select.innerHTML = "<option value=''>Selecione</option>";

    products.forEach(p => {
      select.innerHTML += `
        <option value="${p.id}">
          ${p.name} (Stock: ${p.stock})
        </option>
      `;
    });

  });

}

/* ============================= */
/* ALLOCATIONS */
/* ============================= */

async function loadAllocations() {

  const allocations = await getAllocations();
  const locations = await getLocations();
  const items = await getAllItems();

  const table = document.getElementById("allocationTable");
  table.innerHTML = "";

  allocations.forEach(a => {

    const product =
      items.find(p => p.id === a.productId);

   const location =
locations.find(l => l.id === a.locationId);

const locationCode =
a.locationId === "UNASSIGNED"
? "Sem localização"
: location?.code || "-";

    table.innerHTML += `
      <tr>
        <td>${product?.name || "-"}</td>
        <td>${locationCode}</td>
        <td>${a.quantity}</td>
        <td>-</td>
      </tr>
    `;

  });

}

/* ============================= */
/* MOVEMENTS */
/* ============================= */

async function loadMovements() {

  const movements = await getMovements();
  const locations = await getLocations();
  const items = await getAllItems();

  const table = document.getElementById("movementTable");
  table.innerHTML = "";

  movements.forEach(m => {

    const product = items.find(p => p.id === m.productId);
    const from = locations.find(l => l.id === m.from);
    const to = locations.find(l => l.id === m.to);

    table.innerHTML += `
      <tr>
        <td>${product?.name || "-"}</td>
        <td>${from?.code || "-"}</td>
        <td>${to?.code || "-"}</td>
        <td>${m.quantity}</td>
        <td>${new Date(m.date).toLocaleString()}</td>
      </tr>
    `;
  });

}

/* ============================= */
/* INVENTORY */
/* ============================= */

async function loadInventory() {

  const items = await getAllItems();
  const locations = await getLocations();
  const allocations = await getAllocations();

  const table = document.getElementById("inventoryTable");
  table.innerHTML = "";

  const products = items.filter(i => i.type === "product");

for(const p of products){

await syncPhysicalInventory(p.id);   // ← COLOCAR AQUI

const productAllocations =
allocations.filter(a => a.productId === p.id);

if (!productAllocations.length) {

  table.innerHTML += `
    <tr>
      <td>${p.name}</td>
      <td>-</td>
      <td>${p.stock || 0}</td>
      <td>-</td>
      <td>-</td>
    </tr>
  `;

  return;

}

const totalPhysical =
productAllocations.reduce(
(sum,a)=>sum+a.quantity,0
);

productAllocations.forEach(a => {

const location =
locations.find(l => l.id === a.locationId);

const locationCode =
a.locationId === "UNASSIGNED"
? "Sem localização"
: location?.code || "-";

const systemQty = Number(p.stock || 0);
const countedQty = Number(a.quantity || 0);

const diff = totalPhysical - systemQty;

let actionBtn = "-";

/* SISTEMA TEM MAIS → SAÍDA */
if (diff < 0) {

actionBtn = `
<button class="inventory-adjust-btn"
data-product="${p.id}"
data-qty="${Math.abs(diff)}"
data-type="saida">
Ajustar Saída
</button>
`;

}

/* CONTAGEM TEM MAIS → ENTRADA */
if (diff > 0) {

actionBtn = `
<button class="inventory-adjust-btn"
data-product="${p.id}"
data-qty="${diff}"
data-type="entrada">
Ajustar Entrada
</button>
`;

}

table.innerHTML += `
<tr>
<td>${p.name}</td>
<td>${locationCode}</td>
<td>${systemQty}</td>
<td>${countedQty}</td>
<td>${diff}</td>
<td>${actionBtn}</td>
</tr>
`;

    });

  }
document.querySelectorAll(".inventory-adjust-btn")
.forEach(btn => {

btn.addEventListener("click", async () => {

const productId = btn.dataset.product;
const qty = Number(btn.dataset.qty);
const type = btn.dataset.type;

await addStockMovement({
id: crypto.randomUUID(),
itemId: productId,
type: type,
quantity: qty,
note: "Ajuste automático de inventário",
createdAt: new Date().toISOString()
});
await syncPhysicalInventory(productId);
await loadAll();

const items = await getAllItems();
const product = items.find(p => p.id === productId);

if (type === "saida" && product?.cost) {
  await registerInventoryLossExpense({
    storeId: product.storeId || "",   // usa a loja se tiveres essa info no item
    itemName: product.name,
    cost: product.cost,
    quantity: qty,
    reason: "Perda por Inventário"
  });
}
alert("Stock ajustado com sucesso.");

});

});
}

/* ============================= */
/* METRICS */
/* ============================= */

async function updateMetrics() {
  const warehouses = await getWarehouses();
  const locations = await getLocations();
  const allocations = await getAllocations();
  const inventory = await getInventory() || [];

  document.getElementById("metricWarehouses").textContent = warehouses.length;
  document.getElementById("metricLocations").textContent = locations.length;
  document.getElementById("metricAllocated").textContent =
    allocations.reduce((sum, a) => sum + a.quantity, 0);

  const diff = inventory.reduce((sum, i) =>
    sum + Math.abs(i.countedQty - i.systemQty), 0);

  document.getElementById("metricInventoryDiff").textContent = diff;
}

async function analyzeWarehouseStock() {

  const items = await getAllItems();
  const allocations = await getAllocations();

  const products = items.filter(i => i.type === "product");

  const lowStock = [];
  const expiring = [];
  const expired = [];
  const withoutLocation = [];

  const today = new Date();

  products.forEach(p => {

    const productAllocations =
      allocations.filter(a => a.productId === p.id);

    if (productAllocations.length === 0) {
      withoutLocation.push(p);
    }

    if ((p.stock || 0) <= 5) {
      lowStock.push(p);
    }

    if (p.expiryDate) {

      const expiry = new Date(p.expiryDate);
      const diffDays =
        (expiry - today) / (1000 * 60 * 60 * 24);

      if (diffDays <= 7 && diffDays >= 0) {
        expiring.push(p);
      }

      if (diffDays < 0) {
        expired.push(p);
      }

    }

  });

  return {
    lowStock,
    expiring,
    expired,
    withoutLocation
  };

}

async function renderWarehouseInsights() {

  const data = await analyzeWarehouseStock();

  const container = document.querySelector(".warehouse-metrics");

  const lowStock = data.lowStock.length;
  const expiring = data.expiring.length;
  const expired = data.expired.length;
  const noLocation = data.withoutLocation.length;

  container.insertAdjacentHTML("beforeend", `

  <div class="card">
    <h3>Stock Baixo</h3>
    <p>${lowStock}</p>
  </div>

  <div class="card">
    <h3>A Expirar</h3>
    <p>${expiring}</p>
  </div>

  <div class="card">
    <h3>Expirados</h3>
    <p>${expired}</p>
  </div>

  <div class="card">
    <h3>Sem Localização</h3>
    <p>${noLocation}</p>
  </div>

  `);

}
/* ============================= */
/* EVENTS */
/* ============================= */

function bindEvents() {

  const warehouseForm = document.getElementById("warehouseForm");

if (warehouseForm) {

  warehouseForm.addEventListener("submit", async e => {

    e.preventDefault();

    const name = document.getElementById("warehouseName").value;
    const address = document.getElementById("warehouseAddress").value;

    await saveWarehouse({
      id: crypto.randomUUID(),
      name,
      address
    });

    await loadWarehouses();

    e.target.reset();

  });

}

const locationForm = document.getElementById("locationForm");

if (locationForm) {

  locationForm.addEventListener("submit", async e => {

    e.preventDefault();

    const warehouseId = document.getElementById("locationWarehouse").value;
    const code = document.getElementById("locationCode").value;
    const description = document.getElementById("locationDescription").value;

    if (!warehouseId || !code) {
      alert("Preencha armazém e código.");
      return;
    }

    await saveLocation({
      id: crypto.randomUUID(),
      warehouseId,
      code,
      description
    });

    await loadLocations();
    await loadLocationSelects();

    e.target.reset();

  });

}
  const inventoryForm = document.getElementById("inventoryForm");

if (inventoryForm) {
  inventoryForm.addEventListener("submit", async e => {

    e.preventDefault();

    const productId = document.getElementById("inventoryProduct")?.value;
    const locationId = document.getElementById("inventoryLocation")?.value;
    const countedQty = Number(document.getElementById("inventoryCounted")?.value || 0);

    if (!productId || !locationId) {
      alert("Selecione produto e localização.");
      return;
    }

    /* pegar quantidade do sistema */
    const items = await getAllItems();
    const product = items.find(p => p.id === productId);

    const systemQty = product?.stock || 0;

    await saveInventory(productId, countedQty);

    await loadAll();
    e.target.reset();

  });
}

const allocationForm = document.getElementById("allocationForm");

if (allocationForm) {

  allocationForm.addEventListener("submit", async e => {

    e.preventDefault();

    const productId = document.getElementById("allocationProduct").value;
    const locationId = document.getElementById("allocationLocation").value;
    const qty = Number(
      document.getElementById("allocationQuantity").value || 0
    );

    if (!productId || !locationId || qty <= 0) {
      alert("Preencha produto, localização e quantidade.");
      return;
    }

    const items = await getAllItems();
    const product = items.find(p => p.id === productId);

    if (!product) return;

    const allocations = await getAllocations();

    const alreadyAllocated =
      allocations
        .filter(a => a.productId === productId)
        .reduce((sum, a) => sum + a.quantity, 0);

    const stock = Number(product.stock || 0);
    const available = stock - alreadyAllocated;

    if (qty > available) {
      alert(`Só existem ${available} unidades disponíveis para alocar.`);
      return;
    }

    await saveAllocation({
      id: crypto.randomUUID(),
      productId,
      locationId,
      quantity: qty
    });

    await loadAll();

    e.target.reset();

  });

}

  const movementForm = document.getElementById("movementForm");

if (movementForm) {
  movementForm.addEventListener("submit", async e => {

    e.preventDefault();

    const productId = document.getElementById("movementProduct")?.value;
    const from = document.getElementById("movementFrom")?.value;
    const to = document.getElementById("movementTo")?.value;
    const quantity = Number(document.getElementById("movementQty")?.value || 0);

    if (!productId || !from || !to || quantity <= 0) {
      alert("Preencha todos os campos da movimentação.");
      return;
    }

    await addStockMovement({
id: crypto.randomUUID(),
itemId: productId,
type: "transfer",
quantity,
note: `Transferência ${from} → ${to}`,
createdAt: new Date().toISOString()
});
await syncPhysicalInventory(productId);
await loadAll();
   
    e.target.reset();

  });
}

  

}