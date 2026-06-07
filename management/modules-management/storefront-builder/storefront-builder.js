import { getBusiness } from "../../../offline/indexedDB.js";

/*
Inicialização do módulo
*/

export async function init() {

  const selector = document.getElementById("businessType");

  if (!selector) return;

  selector.addEventListener("change", async () => {

    const type = selector.value;

    if (!type) return;

    await renderStorefront(type);

  });

}


/*
Renderização principal
*/

async function renderStorefront(type) {

  const preview = document.getElementById("storefrontPreview");

  const business = await getBusiness();

  const name = business?.name || "Nome do Negócio";
  const description = business?.description || "Descrição do negócio";

  let html = "";

  html += renderHeader(name, description);

  switch (type) {

    case "store":
      html += await renderStore();
      break;

    case "restaurant":
    case "canteen":
      html += await renderRestaurant();
      break;

    case "barbershop":
    case "beauty":
      html += await renderBarbershop();
      break;

    case "academy":
      html += await renderAcademy();
      break;

    case "services":
      html += await renderServices();
      break;
  }

  html += renderFooter();

  preview.innerHTML = html;

}


/*
HEADER
*/

function renderHeader(name, description) {

return `
<div class="sf-header">

<div class="sf-logo"></div>

<h2>${name}</h2>

<p>${description}</p>

</div>
`;

}


/*
LOJA
*/

async function renderStore() {

  const products = await getProducts();

  let items = "";

  products.forEach(product => {

    items += `
    <div class="sf-card">

      <div class="sf-product-image"></div>

      <h3>${product.name}</h3>

      <p>${product.price} Kz</p>

      <button class="sf-btn">Comprar</button>

    </div>
    `;

  });

  return `
  <section class="sf-section">

  <h3>Produtos</h3>

  <div class="sf-grid">

  ${items}

  </div>

  </section>
  `;

}


/*
RESTAURANTE / CANTINA
*/

async function renderRestaurant() {

  const products = await getProducts();

  let items = "";

  products.forEach(item => {

    items += `
    <div class="sf-card">

      <h3>${item.name}</h3>

      <p>${item.price} Kz</p>

      <button class="sf-btn">Pedir</button>

    </div>
    `;

  });

  return `
  <section class="sf-section">

  <h3>Menu</h3>

  <div class="sf-grid">

  ${items}

  </div>

  </section>
  `;

}


/*
BARBEARIA / SALÃO
*/

async function renderBarbershop() {

  const services = await getServices();

  let items = "";

  services.forEach(service => {

    items += `
    <div class="sf-card">

      <h3>${service.name}</h3>

      <p>${service.price} Kz</p>

      <button class="sf-btn">Agendar</button>

    </div>
    `;

  });

  return `
  <section class="sf-section">

  <h3>Serviços</h3>

  <div class="sf-grid">

  ${items}

  </div>

  </section>
  `;

}


/*
CENTRO DE FORMAÇÃO
*/

async function renderAcademy() {

  const courses = await getCourses();

  let items = "";

  courses.forEach(course => {

    items += `
    <div class="sf-card">

      <h3>${course.name}</h3>

      <p>Duração: ${course.duration}</p>

      <button class="sf-btn">Inscrever</button>

    </div>
    `;

  });

  return `
  <section class="sf-section">

  <h3>Cursos</h3>

  <div class="sf-grid">

  ${items}

  </div>

  </section>
  `;

}


/*
SERVIÇOS GERAIS
*/

async function renderServices() {

  const services = await getServices();

  let items = "";

  services.forEach(service => {

    items += `
    <div class="sf-card">

      <h3>${service.name}</h3>

      <button class="sf-btn">Reservar</button>

    </div>
    `;

  });

  return `
  <section class="sf-section">

  <h3>Serviços</h3>

  <div class="sf-grid">

  ${items}

  </div>

  </section>
  `;

}


/*
FOOTER
*/

function renderFooter() {

return `
<footer class="sf-footer">

<p>Powered by Wela</p>

</footer>
`;

}


/*
FUNÇÕES DE DADOS (PREPARADAS PARA INDEXEDDB)
*/

async function getProducts() {

  return [
    { name: "Produto Exemplo", price: 5000 },
    { name: "Produto 2", price: 3500 }
  ];

}

async function getServices() {

  return [
    { name: "Serviço 1", price: 2000 },
    { name: "Serviço 2", price: 3000 }
  ];

}

async function getCourses() {

  return [
    { name: "Curso de Programação", duration: "3 meses" },
    { name: "Curso de Marketing", duration: "2 meses" }
  ];

}