import { getSettings, saveSettings } from "../../../offline/indexedDB.js";

export async function init() {
  const settings = await getSettings();

  const prod = document.getElementById("showTaxProducts");
  const sales = document.getElementById("showTaxSales");
  const invoice = document.getElementById("showTaxInvoice");

  prod.checked = settings.showTaxProducts ?? true;
  sales.checked = settings.showTaxSales ?? true;
  invoice.checked = settings.showTaxInvoice ?? true;
prod.checked = settings.showTaxProducts ?? false;

  document.querySelectorAll("input").forEach(i => {
    i.onchange = () => {
      saveSettings({
        showTaxProducts: prod.checked,
        showTaxSales: sales.checked,
        showTaxInvoice: invoice.checked
      });
    };
  });
}

