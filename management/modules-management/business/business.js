import { saveBusiness, getBusiness } from "../../../offline/indexedDB.js";

export async function init() {

  const form = document.getElementById("businessForm");
  const status = document.getElementById("businessStatus");
  const summary = document.getElementById("businessSummary");

  if (!form) return;

  // ===============================
  // FUNÇÃO AUXILIAR SEGURA
  // ===============================

  function setValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value || "";
  }

  function getValue(id) {
    const el = document.getElementById(id);
    return el ? el.value : "";
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value || "—";
  }

  // ===============================
  // CARREGAR NEGÓCIO EXISTENTE
  // ===============================

  const existing = await getBusiness();

  if (existing) {

    // ===== CAMPOS PRINCIPAIS
    setValue("businessName", existing.name);
    setValue("businessOwner", existing.owner);
    setValue("businessTaxId", existing.taxId);
    setValue("businessAddress", existing.address);

    // ===== NOVOS CAMPOS
    setValue("businessRegistration", existing.registrationNumber);

    setValue("businessPhone", existing.phone);
    setValue("businessPhoneAlt", existing.phoneAlt);
    setValue("businessEmail", existing.email);
    setValue("businessWebsite", existing.website);

    setValue("businessCountry", existing.country);
    setValue("businessProvince", existing.province);
    setValue("businessCity", existing.city);
    setValue("businessDistrict", existing.district);
    setValue("businessPostalCode", existing.postalCode);
    setValue("businessDescription", existing.description);

    // ===== SUMMARY
    if (summary) {
      summary.hidden = false;
      setText("summaryName", existing.name);
      setText("summaryOwner", existing.owner);
      setText("summaryTaxId", existing.taxId);
      setText("summaryAddress", existing.address);
      setText("summaryPhone", existing.phone);
      setText("summaryEmail", existing.email);
      setText("summaryEmail", existing.email);
      setText("summaryWebsite", existing.website);
      setText("summaryCountry", existing.country);
      setText("summaryDescription", existing.description);
      setText("summaryRegistration", existing.registrationNumber);
      setText("summaryPhoneAlt", existing.phoneAlt);
      setText("summaryProvince", existing.province);
      setText("summaryCity", existing.city);
      setText("summaryDistrict", existing.district);
      setText("summaryPostalCode", existing.postalCode);

    }

    const h1 = document.querySelector("h1");
    const submitBtn = document.querySelector("button[type='submit']");
    if (h1) h1.textContent = "Negócio";
    if (submitBtn) submitBtn.textContent = "Atualizar negócio";
  }

  // ===============================
  // SUBMIT
  // ===============================

  form.onsubmit = async e => {
  e.preventDefault();

  const businessData = {
    id: "default",

    name: getValue("businessName"),
    owner: getValue("businessOwner"),
    taxId: getValue("businessTaxId"),
    address: getValue("businessAddress"),

    registrationNumber: getValue("businessRegistration"),

    phone: getValue("businessPhone"),
    phoneAlt: getValue("businessPhoneAlt"),
    email: getValue("businessEmail"),
    website: getValue("businessWebsite"),

    country: getValue("businessCountry"),
    province: getValue("businessProvince"),
    city: getValue("businessCity"),
    district: getValue("businessDistrict"),
    postalCode: getValue("businessPostalCode"),

    description: getValue("businessDescription"),

    updatedAt: new Date().toISOString(),
    createdAt: existing?.createdAt || new Date().toISOString()
  };

  await saveBusiness(businessData);

  // ===============================
  // ATUALIZAR RESUMO COMPLETO
  // ===============================

  if (summary) {
    summary.hidden = false;

    setText("summaryName", businessData.name);
    setText("summaryOwner", businessData.owner);
    setText("summaryTaxId", businessData.taxId);
    setText("summaryAddress", businessData.address);

    // NOVOS CAMPOS
    setText("summaryPhone", businessData.phone);
    setText("summaryEmail", businessData.email);
    setText("summaryWebsite", businessData.website);
    setText("summaryCountry", businessData.country);
    setText("summaryDescription", businessData.description);
    setText("summaryRegistration", businessData.registrationNumber);
    setText("summaryPhoneAlt", businessData.phoneAlt);
    setText("summaryProvince", businessData.province);
    setText("summaryCity", businessData.city);
    setText("summaryDistrict", businessData.district);
    setText("summaryPostalCode", businessData.postalCode);
  }

  // feedback visual
  if (status) {
    status.hidden = false;
    setTimeout(() => {
      status.hidden = true;
    }, 3000);
  }
};

}
