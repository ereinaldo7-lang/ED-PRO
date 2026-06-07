import { getTaxes, saveTax } from "../../../offline/indexedDB.js";

export async function init() {
  const list = document.getElementById("taxList");
  const form = document.getElementById("taxForm");

  async function render() {
    list.innerHTML = "";
    const taxes = await getTaxes();

    taxes.forEach(t => {
      const li = document.createElement("li");
      li.textContent = `${t.name} — ${t.rate}%`;
      list.appendChild(li);
    });
  }

  form.onsubmit = async e => {
    e.preventDefault();

    const tax = {
      id: crypto.randomUUID(),
      name: taxName.value,
      rate: Number(taxRate.value),
      kind: taxKind.value
    };

    await saveTax(tax);
    form.reset();
    render();
  };

  render();
}
