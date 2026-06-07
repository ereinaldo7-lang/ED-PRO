import {
  getAllEmployees,
  getAllItems,
  getClients,
  getAllSales,
  getTasks,
  getCourses,
  getCertificates,
  getEvents
} from "../offline/indexedDB.js";

export function initGlobalSearch() {

  const input = document.getElementById("globalSearchInput");
  const resultsBox = document.getElementById("globalSearchResults");

  if (!input) return;

  input.addEventListener("input", async (e) => {

    const term = e.target.value.toLowerCase().trim();

    if (!term) {
      resultsBox.style.display = "none";
      return;
    }

    const results = [];

    const [
      employees,
      items,
      clients,
      sales,
      tasks,
      courses,
      certificates,
      events
    ] = await Promise.all([
      getAllEmployees(),
      getAllItems(),
      getClients(),
      getAllSales(),
      getTasks(),
      getCourses(),
      getCertificates(),
      getEvents()
    ]);

    // EMPLOYEES
    employees.forEach(emp => {

      const name = emp.personal?.fullName || "";

      if (name.toLowerCase().includes(term)) {

        results.push({
          label: name,
          type: "Colaborador",
          route: "employees"
        });

      }

    });

    // PRODUTOS
    items.forEach(item => {

      if (item.name?.toLowerCase().includes(term)) {

        results.push({
          label: item.name,
          type: "Produto",
          route: "inventory"
        });

      }

    });

    // CLIENTES
    clients.forEach(client => {

      if (client.name?.toLowerCase().includes(term)) {

        results.push({
          label: client.name,
          type: "Cliente",
          route: "clients"
        });

      }

    });

    // VENDAS
    sales.forEach(sale => {

      const code = sale.invoiceNumber || "";

      if (code.toLowerCase().includes(term)) {

        results.push({
          label: code,
          type: "Venda",
          route: "sales"
        });

      }

    });

    // TAREFAS
    tasks.forEach(task => {

      if (task.title?.toLowerCase().includes(term)) {

        results.push({
          label: task.title,
          type: "Tarefa",
          route: "tasks"
        });

      }

    });

    // CURSOS
    courses.forEach(course => {

      if (course.name?.toLowerCase().includes(term)) {

        results.push({
          label: course.name,
          type: "Curso",
          route: "training"
        });

      }

    });

    // CERTIFICADOS
    certificates.forEach(cert => {

      if (cert.title?.toLowerCase().includes(term)) {

        results.push({
          label: cert.title,
          type: "Certificado",
          route: "training"
        });

      }

    });

    // EVENTOS
    events.forEach(event => {

      if (event.title?.toLowerCase().includes(term)) {

        results.push({
          label: event.title,
          type: "Evento",
          route: "calendar"
        });

      }

    });

    renderResults(results, resultsBox);

  });

}

function renderResults(data, box) {

  box.innerHTML = "";

  if (!data.length) {

    box.innerHTML = "<div>Nenhum resultado encontrado</div>";
    box.style.display = "block";
    return;

  }

  data.slice(0, 20).forEach(r => {

    const div = document.createElement("div");

    div.innerHTML =
      `<strong>${r.label}</strong>
       <small style="color:#888"> • ${r.type}</small>`;

    div.onclick = () => {

      window.location.hash = r.route;
      box.style.display = "none";

    };

    box.appendChild(div);

  });

  box.style.display = "block";

}