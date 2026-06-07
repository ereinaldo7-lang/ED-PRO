import { addClient, getClients } from "../../../offline/indexedDB.js";

export async function init() {
  console.log("Módulo Clientes carregado");

  const form = document.getElementById("clientForm");
  const list = document.getElementById("clientsList");

  async function render() {
    const clients = await getClients();
    list.innerHTML = "";

    if (clients.length === 0) {
      list.innerHTML = "<li>Nenhum cliente registado</li>";
      return;
    }

    clients.forEach(c => {
      const li = document.createElement("li");
      li.textContent = `${c.name} ${c.nif ? `(${c.nif})` : ""}`;
      list.appendChild(li);
    });
  }

  form.onsubmit = async (e) => {
    e.preventDefault();

    const client = {
      id: crypto.randomUUID(),
      name: document.getElementById("clientName").value,
      nif: document.getElementById("clientNif").value,
      email: document.getElementById("clientEmail").value,
      phone: document.getElementById("clientPhone").value,
      createdAt: new Date().toISOString()
    };

    await addClient(client);
    form.reset();
    await render();
  };

  await render();
}

