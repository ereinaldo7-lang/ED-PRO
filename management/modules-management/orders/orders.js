import { getItemsByStore, getActiveStore, addSale } from "../../../offline/indexedDB.js";

async function convertOrderToSale(order) {

  const storeId = await getActiveStore();
  if (!storeId) {
    alert("Nenhuma loja ativa.");
    return;
  }

  const saleId = crypto.randomUUID();

  let subtotal = 0;
  const saleItems = [];

  order.items.forEach(item => {

    const value = item.price * item.quantity;
    subtotal += value;

    saleItems.push({
      id: crypto.randomUUID(),
      saleId: saleId,
      itemId: item.productId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      subtotal: value
    });

  });

  const sale = {
    id: saleId,
    storeId: storeId,
    subtotal: subtotal,
    tax: 0,
    total: subtotal,
    createdAt: new Date().toISOString()
  };

  await addSale(sale, saleItems);

  console.log("SALE CREATED FROM ORDER:", sale);

}


export function init() {

  const root = document.querySelector(".orders-container");
  if (!root) return;

  const storageKey = "wena_orders_module";

 let state = JSON.parse(localStorage.getItem(storageKey)) || {
  orders: []
};

  let currentOrder = null;

  let storeProducts = [];
  function saveState() {
    localStorage.setItem(storageKey, JSON.stringify(state));
    renderAll();
  }

  function generateId() {
    return crypto.randomUUID();
  }

  const orderForm = document.getElementById("orderForm");
  const productSelect = document.getElementById("productSelect");
  const addItemBtn = document.getElementById("addItemBtn");
  const finalizeOrderBtn = document.getElementById("finalizeOrderBtn");
  const orderItems = document.getElementById("orderItems");
  const orderTotal = document.getElementById("orderTotal");
  const currentOrderSection = document.getElementById("currentOrderSection");

  if (!orderForm) return;

  // =========================
  // CRIAR ENCOMENDA
  // =========================

  orderForm.addEventListener("submit", e => {
    e.preventDefault();

    const customerName = document.getElementById("customerName").value.trim();
    const customerContact = document.getElementById("customerContact").value.trim();
    const source = document.getElementById("orderSource").value;

    if (!customerName) return;

    currentOrder = {
      id: generateId(),
      customerName,
      customerContact,
      source,
      items: [],
      status: "Pendente",
      createdAt: new Date().toISOString()
    };

    currentOrderSection.style.display = "block";
    orderForm.reset();
    renderProducts();
  });

  // =========================
  // PRODUTOS
  // =========================

  async function renderProducts() {

  const storeId = await getActiveStore();
  storeProducts = await getItemsByStore(storeId);

  productSelect.innerHTML = "";

  storeProducts.forEach(p => {

    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.name} - ${p.price}`;

    productSelect.appendChild(opt);

  });

}

  addItemBtn.addEventListener("click", () => {

  if (!currentOrder) return;

  const productId = productSelect.value;
  const qty = Number(document.getElementById("productQty").value);

  const product = storeProducts.find(p => p.id === productId);

  if (!product || qty <= 0) return;

  currentOrder.items.push({
    productId: product.id,
    name: product.name,
    price: product.price,
    quantity: qty
  });

  renderCurrentItems();

});

  function renderCurrentItems() {

  orderItems.innerHTML = "";

  let total = 0;

  currentOrder.items.forEach(item => {

    const subtotal = item.price * item.quantity;
    total += subtotal;

    const li = document.createElement("li");

    li.textContent = `${item.name} x${item.quantity} = ${subtotal}`;

    orderItems.appendChild(li);

  });

  orderTotal.textContent = total;

}
  // =========================
  // FINALIZAR ENCOMENDA
  // =========================

  finalizeOrderBtn.addEventListener("click", () => {
    if (!currentOrder || currentOrder.items.length === 0) return;

    state.orders.push(currentOrder);
    currentOrder = null;

    currentOrderSection.style.display = "none";
    saveState();
  });

  // =========================
  // RENDER ENCOMENDAS
  // =========================

  function renderOrders() {
    const orderList = document.getElementById("orderList");
    orderList.innerHTML = "";

    state.orders.forEach(order => {

      const total = order.items.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0
      );

      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${order.customerName}</strong> |
        ${order.status} |
        Total: ${total}
        <select data-id="${order.id}">
          <option ${order.status === "Pendente" ? "selected" : ""}>Pendente</option>
          <option ${order.status === "Confirmada" ? "selected" : ""}>Confirmada</option>
          <option ${order.status === "Em preparação" ? "selected" : ""}>Em preparação</option>
          <option ${order.status === "Enviada" ? "selected" : ""}>Enviada</option>
          <option ${order.status === "Concluída" ? "selected" : ""}>Concluída</option>
          <option ${order.status === "Cancelada" ? "selected" : ""}>Cancelada</option>
        </select>
      `;

      orderList.appendChild(li);
    });

    document.querySelectorAll("#orderList select").forEach(select => {
      select.addEventListener("change", async e => {

  const id = e.target.dataset.id;
  const order = state.orders.find(o => o.id === id);

  if (!order) return;

  order.status = e.target.value;

  if (order.status === "Concluída" && !order.saleCreated) {

    await convertOrderToSale(order);

    order.saleCreated = true;

  }

  saveState();

});
    });
  }

  // =========================
  // ESTATÍSTICAS
  // =========================

  function renderStats() {
    const stats = document.getElementById("orderStats");

    const totalOrders = state.orders.length;
    const totalRevenue = state.orders.reduce((acc, order) => {
      return acc + order.items.reduce(
        (a, item) => a + item.price * item.quantity,
        0
      );
    }, 0);

    const pending = state.orders.filter(o => o.status === "Pendente").length;

    stats.innerHTML = `
      <p>Total de Encomendas: ${totalOrders}</p>
      <p>Receita Total: ${totalRevenue}</p>
      <p>Encomendas Pendentes: ${pending}</p>
    `;
  }

  function renderAll() {
    renderOrders();
    renderStats();
  }

  renderAll();
}