import { getCategories, saveCategory, getActiveStore } from "../../../offline/indexedDB.js";

export async function init() {
  const tree = document.getElementById("categoriesTree");

  console.log("Módulo Categorias carregado");

  const nameInput = document.getElementById("categoryName");
  const parentSelect = document.getElementById("parentCategory");
  const form = document.getElementById("categoryForm");

  async function loadCategories() {
    const categories = await getCategories();

    // reset
    parentSelect.innerHTML =
      `<option value="">Categoria principal</option>`;
    

    // preencher select (apenas categorias principais)
    categories
      .filter(c => c.parentId === null)
      .forEach(c => {
        const opt = document.createElement("option");
        opt.value = c.id;
        opt.textContent = c.name;
        parentSelect.appendChild(opt);
      });

  tree.innerHTML = "";

// categorias principais
categories
  .filter(c => c.parentId === null)
  .forEach(parent => {
    const li = document.createElement("li");
    li.innerHTML = `<strong>${parent.name}</strong>`;

    const ul = document.createElement("ul");

    categories
      .filter(c => c.parentId === parent.id)
      .forEach(sub => {
        const subLi = document.createElement("li");
        subLi.textContent = sub.name;
        ul.appendChild(subLi);
      });

    if (ul.children.length > 0) {
      li.appendChild(ul);
    }

    tree.appendChild(li);
  });

  }

  form.onsubmit = async e => {
    e.preventDefault();

    await saveCategory({
      id: crypto.randomUUID(),
      name: nameInput.value,
      parentId: parentSelect.value || null,
      active: true
    });

    form.reset();
    loadCategories();
  };

  loadCategories();
}

