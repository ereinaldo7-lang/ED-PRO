import { addStore, getStores } from "../../../offline/indexedDB.js";
import { getBusiness } from "../../../offline/indexedDB.js";
import { updateStore, deleteStore } from "../../../offline/indexedDB.js";
import { setActiveStore, getActiveStore } from "../../../offline/indexedDB.js";
import { loadModule } from "../../../core/router.js";

export async function init() {
  console.log("Módulo Lojas carregado");

  const form = document.getElementById("storeForm");
  const list = document.getElementById("storeList");

  const business = await getBusiness();
  if (!business) {
    list.innerHTML = "<li>Registe primeiro o negócio.</li>";
    form.style.display = "none";
    return;
  }

  async function renderStores() {
    
    const stores = await getStores();
    const activeStoreId = await getActiveStore();

    list.innerHTML = "";

    
    if (stores.length === 0) {
      list.innerHTML = "<li>Nenhuma loja registada ainda</li>";
      return;
    }

    stores.forEach(store => {
      const li = document.createElement("li");
      li.textContent = `${store.name} (${store.type})`;
      list.appendChild(li);
    });

    const tableBody = document.getElementById("storesTableBody");

if (tableBody) {
  tableBody.innerHTML = "";

  stores.forEach(store => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
  <td>${store.name}</td>
  <td>${store.type}</td>
  <td>${store.address || "-"}</td>
  <td>${new Date(store.createdAt).toLocaleDateString()}</td>
  <td>
  <button class="btn btn-outline">Editar</button>
  <button class="btn btn-danger">Apagar</button>
  <button class="btn btn-primary">Ativar</button>
</td>
`;
const [editBtn, deleteBtn, activateBtn] = tr.querySelectorAll("button");

  if (store.id === activeStoreId) {
    tr.style.backgroundColor = "#e3f2fd";
  }

activateBtn.onclick = async () => {
  await setActiveStore(store.id);
  await renderStores();
};

editBtn.onclick = async () => {
  const newName = prompt("Novo nome da loja:", store.name);
  if (!newName) return;

  await updateStore({ ...store, name: newName });
  renderStores();
};

deleteBtn.onclick = async () => {
  if (!confirm("Apagar esta loja?")) return;
  await deleteStore(store.id);
  renderStores();
};


    tableBody.appendChild(tr);
  });


}

  }

const storeRouteButtons = document.querySelectorAll("[data-store-route]");
const container = document.getElementById("storeModuleContainer");

storeRouteButtons.forEach(btn => {
  btn.onclick = async () => {

    const activeStoreId = await getActiveStore();

    if (!activeStoreId) {
      alert("Ative uma loja primeiro.");
      return;
    }

    const route = btn.dataset.storeRoute;

    // Redireciona usando o router já existente
    window.location.hash = route;
  };
});

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const store = {
      id: crypto.randomUUID(),
      businessId: business.id,
      name: document.getElementById("storeName").value,
      type: document.getElementById("storeType").value,
      address: document.getElementById("storeAddress").value,
      createdAt: new Date().toISOString()
    };

    await addStore(store);
    form.reset();
    await renderStores();

/* ===== SUBMENU PROFISSIONAL ===== */

const storeRouteButtons = document.querySelectorAll(".store-nav-btn");

storeRouteButtons.forEach(btn => {
  btn.onclick = async () => {

    const activeStoreId = await getActiveStore();
    if (!activeStoreId) {
      alert("Ative uma loja primeiro.");
      return;
    }

    document.querySelectorAll(".store-nav-btn")
      .forEach(b => b.classList.remove("active"));

    btn.classList.add("active");

    const route = btn.dataset.storeRoute;
    window.location.hash = route;
  };
});
  });
const storefrontBtn = document.getElementById("openStorefrontBuilder");

if (storefrontBtn) {

  storefrontBtn.addEventListener("click", () => {

    loadModule("storefront-builder");

  });

}
  await renderStores();

  
}

