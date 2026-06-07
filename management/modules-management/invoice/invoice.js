import { 
  getInvoiceSettings,
  saveInvoiceSettings,
  getSaleById,
  getSaleItems,
  getStores,
  getClients,
  getClientById,
  getNextInvoiceNumber,
  getBusiness,
  saveInvoice,
  getInvoiceBySaleId,
  addInvoicePayment,
  getPaymentsByInvoice,
  getOpenCashSession,
  addCashMovement
} from "../../../offline/indexedDB.js";

export async function init() {

  // ===============================
  // ELEMENTOS
  // ===============================
  const logoInput = document.getElementById("logoInput");
  const logoPreview = document.getElementById("logoPreview");
  const amountPaidInput = document.getElementById("amountPaid");
  const changeEl = document.getElementById("changeAmount");
  const paymentMethodEl = document.getElementById("paymentMethod");
  const generateBtn = document.getElementById("generatePdf");

  if (!generateBtn) {
      alert("Elemento de geração de PDF não encontrado.");
  return;
}

  let logoBase64 = null;

  // ===============================
  // PEGAR SALE ID
  // ===============================
  const params = new URLSearchParams(window.location.hash.split("?")[1]);
  const saleId = params.get("saleId");

  if (!saleId) {
    alert("Venda não encontrada para faturação");
    return;
  }

  // ===============================
  // BUSCAR VENDA
  // ===============================
  const sale = await getSaleById(saleId);
  // ===== TECLADO NUMÉRICO =====
const paymentInput = document.getElementById("newPaymentAmount");
const padButtons = document.querySelectorAll("#numericPad button[data-num]");
const clearBtn = document.getElementById("clearPad");

if (paymentInput) {

  padButtons.forEach(btn => {
    btn.onclick = () => {
      paymentInput.value += btn.dataset.num;
    };
  });

  if (clearBtn) {
    clearBtn.onclick = () => {
      paymentInput.value = "";
    };
  }
}

  const saleItems = await getSaleItems(saleId);
  

  if (!sale || saleItems.length === 0) {
    alert("Dados da venda incompletos");
    return;
  }

  // ===============================
  // NEGÓCIO
  // ===============================
  const business = await getBusiness();

  if (!business) {
    alert("Negócio não configurado");
    return;
  }

  // ===============================
  // TROCO
  // ===============================
  if (amountPaidInput && changeEl) {

    amountPaidInput.value = sale.total.toFixed(2);

    amountPaidInput.oninput = () => {
      const paid = Number(amountPaidInput.value) || 0;
      const change = paid - sale.total;
      changeEl.textContent = change > 0 ? change.toFixed(2) : "0.00";
    };
  }

  // ===============================
  // INVOICE EXISTENTE
  // ===============================
  let existingInvoice = await getInvoiceBySaleId(saleId);

if (existingInvoice) {
  await atualizarResumoPagamento();
}

  // ===============================
// FUNÇÃO ATUALIZAR PAGAMENTOS
// ===============================
// ===============================
// GARANTIR QUE A FATURA EXISTE
// ===============================
async function garantirFaturaExiste() {

  let invoice = await getInvoiceBySaleId(saleId);

  if (!invoice) {

    const invoiceNumber = await getNextInvoiceNumber();
    const year = new Date().getFullYear();
    const formattedNumber = `FT-${year}-${String(invoiceNumber).padStart(6, "0")}`;

    invoice = {
      id: crypto.randomUUID(),
      saleId,
      invoiceNumber: formattedNumber,
      storeId: sale.storeId,
      subtotal: sale.subtotal,
      tax: sale.tax,
      total: sale.total,
      paymentMethod: "multi",
      amountPaid: 0,
      status: "pending",
      createdAt: new Date().toISOString()
    };

    await saveInvoice(invoice);

    const preview = document.getElementById("invoiceNumberPreview");
    if (preview) preview.textContent = formattedNumber;
  }

  return invoice;
}

async function atualizarResumoPagamento() {

  const invoiceAtual = await getInvoiceBySaleId(saleId);
  if (!invoiceAtual) return;

  const payments = await getPaymentsByInvoice(invoiceAtual.id);
const paymentsList = document.getElementById("paymentsList");

if (!paymentsList) return;

paymentsList.innerHTML = "";


  let totalPago = 0;

  payments.forEach(p => {
    totalPago += p.amount;

    const div = document.createElement("div");
    div.style.display = "flex";
    div.style.justifyContent = "space-between";
    div.style.padding = "6px 0";
    div.style.borderBottom = "1px solid #eee";

   const dataFormatada = new Date(p.createdAt).toLocaleDateString();

div.innerHTML = `
  <span>
    ${p.method.toUpperCase()} 
    <small style="color:#777">(${dataFormatada})</small>
  </span>
  <strong>${p.amount.toFixed(2)}</strong>
`;


    paymentsList.appendChild(div);
  });

  const saldo = sale.total - totalPago;

  const resumo = document.createElement("div");
  resumo.style.marginTop = "10px";
  resumo.style.fontWeight = "bold";

  if (saldo < 0) {
    resumo.textContent = `Troco: ${Math.abs(saldo).toFixed(2)}`;
    resumo.style.color = "green";
  } else {
    resumo.textContent = `Saldo: ${saldo.toFixed(2)}`;
    resumo.style.color = saldo === 0 ? "green" : "red";
  }

  paymentsList.appendChild(resumo);

  // Atualizar status
 let status = "PENDING";

// Se chegou aqui:

if (totalPago >= sale.total) status = "PAID";
else if (totalPago > 0) status = "PARTIAL";

  document.getElementById("invoiceStatus").textContent = status;
const invoiceToUpdate = await getInvoiceBySaleId(saleId);

if (invoiceToUpdate) {
  await saveInvoice({
    ...invoiceToUpdate,
    status
  });
}


  // Atualizar troco visual no campo principal
  const changeEl = document.getElementById("changeAmount");
  if (changeEl) {
    changeEl.textContent =
      totalPago > sale.total
        ? (totalPago - sale.total).toFixed(2)
        : "0.00";
  }
}

  if (existingInvoice) {

    const numberEl = document.getElementById("invoiceNumberPreview");
    const statusEl = document.getElementById("invoiceStatus");

    if (numberEl)
      numberEl.textContent = existingInvoice.invoiceNumber;

    if (statusEl)
      statusEl.textContent =
        (existingInvoice.status ?? "paid").toUpperCase();

    if (paymentMethodEl)
      paymentMethodEl.value =
        existingInvoice.paymentMethod || "cash";

    if (amountPaidInput)
      amountPaidInput.value =
        existingInvoice.amountPaid || sale.total;
  }

  // ===============================
// ADICIONAR PAGAMENTO (FORA DO PDF)
// ===============================
const addPaymentBtn = document.getElementById("addPaymentBtn");
 

if (addPaymentBtn) {

  addPaymentBtn.addEventListener("click", async function () {

    // 🔒 VERIFICAR CAIXA
const cashSession = await getOpenCashSession(sale.storeId);

if (!cashSession) {
  alert("Caixa fechado. Abra o caixa antes de registrar pagamento.");
  return;
}

    const invoiceAtual = await garantirFaturaExiste();
   
    const method = document.getElementById("newPaymentMethod").value;
    const amount = Number(document.getElementById("newPaymentAmount").value);

    if (!amount || amount <= 0) {
      alert("Valor inválido.");
      return;
    }

    await addInvoicePayment({
      id: crypto.randomUUID(),
      invoiceId: invoiceAtual.id,
      method,
      amount,
      createdAt: new Date().toISOString()
    });


if (cashSession) {
  // 🔥 REGISTRAR NO CAIXA
await addCashMovement({
  id: crypto.randomUUID(),
  sessionId: cashSession.id,
  storeId: sale.storeId,
  type: "entrada",
  method: method, // 🔥 importantíssimo
  amount: amount,
  description: `Pagamento fatura ${invoiceAtual.invoiceNumber}`,
  createdAt: new Date().toISOString()
});


}

    document.getElementById("newPaymentAmount").value = "";

    await atualizarResumoPagamento();
  });

 

}


  // ===============================
  // LOJAS
  // ===============================
  const stores = await getStores();
  const storeMap = {};
  stores.forEach(s => storeMap[s.id] = s.name);

  // ===============================
  // LOGO
  // ===============================
  const settings = await getInvoiceSettings() || {};

  if (settings.logoBase64) {
    logoBase64 = settings.logoBase64;
    if (logoPreview) {
      logoPreview.src = logoBase64;
      logoPreview.style.display = "block";
    }
  }

  if (logoInput) {
    logoInput.onchange = () => {
      const file = logoInput.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        logoBase64 = reader.result;
        logoPreview.src = logoBase64;
        logoPreview.style.display = "block";
      };
      reader.readAsDataURL(file);
    };
  }

  // ===============================
  // PREENCHER DADOS
  // ===============================
  document.getElementById("businessName").textContent = business.name || "";
  document.getElementById("storeName").textContent = storeMap[sale.storeId] || "";
  document.getElementById("responsibleName").textContent = business.owner || "";
  document.getElementById("invoiceTotal").textContent = sale.total.toFixed(2);

  // ===============================
  // CLIENTES
  // ===============================
  const clientSelect = document.getElementById("clientSelect");
  const nameInput = document.getElementById("clientName");
  const nifInput = document.getElementById("clientNif");

  const clients = await getClients();
  clients.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.name;
    clientSelect.appendChild(opt);
  });

  clientSelect.onchange = async () => {
    if (!clientSelect.value) {
      nameInput.value = "";
      nifInput.value = "";
      return;
    }

    const client = await getClientById(clientSelect.value);
    if (client) {
      nameInput.value = client.name;
      nifInput.value = client.nif || "";
    }
  };

  // ===============================
  // GERAR PDF
  // ===============================
  generateBtn.addEventListener("click", async function () {
    
    const cashSession = await getOpenCashSession(sale.storeId);

if (!cashSession) {
  alert("Caixa fechado. Não é possível emitir fatura.");
  return;
}

    let formattedNumber;

   let existingInvoice = await garantirFaturaExiste();



const payments = await getPaymentsByInvoice(existingInvoice.id);



let totalPago = 0;
payments.forEach(p => totalPago += p.amount);

// 🔒 REGRA PROFISSIONAL BASEADA NOS PAGAMENTOS REAIS

const pagamentosTemKilape = payments.some(p => p.method === "kilape");

if (!pagamentosTemKilape) {

  if (totalPago === 0) {
    alert("É obrigatório registrar pagamento antes de emitir a fatura.");
    return;
  }

  if (totalPago < sale.total) {
    alert("Pagamento incompleto. Use Kilape para permitir pagamento parcial.");
    return;
  }

}

let status = "PENDING";
if (totalPago >= sale.total) status = "PAID";
else if (totalPago > 0) status = "PARTIAL";

    if (existingInvoice) {

  formattedNumber = existingInvoice.invoiceNumber;

  // 🔥 recalcular status com base nos pagamentos reais
  if (totalPago >= sale.total) status = "PAID";
  else if (totalPago > 0) status = "PARTIAL";
  else status = "PENDING";

    } else {

      const invoiceNumber = await getNextInvoiceNumber();
      const year = new Date().getFullYear();
      formattedNumber = `FT-${year}-${String(invoiceNumber).padStart(6, "0")}`;

      const paymentMethod = paymentMethodEl ? paymentMethodEl.value : "cash";
      const amountPaid = amountPaidInput ? Number(amountPaidInput.value) || 0 : 0;

      if (amountPaid >= sale.total) status = "paid";
      else if (amountPaid > 0) status = "partial";

      await saveInvoice({
        id: crypto.randomUUID(),
        saleId,
        invoiceNumber: formattedNumber,
        storeId: sale.storeId,
        subtotal: sale.subtotal,
        tax: sale.tax,
        total: sale.total,
        paymentMethod,
        amountPaid,
        status,
        createdAt: new Date().toISOString()
      });
    }

    saveInvoiceSettings({ logoBase64 });

    if (!window.jspdf) {
      alert("Erro: Biblioteca PDF não carregada.");
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // ===== LOGO =====

    if (logoBase64) {
  doc.addImage(logoBase64, "PNG", 14, 10, 40, 20);
     }

    const marginX = 14;
    let y = 20;

    doc.setFontSize(22);
doc.setTextColor(40, 40, 40);
doc.text("FATURA", 14, y);
doc.setDrawColor(200);
doc.line(14, y + 2, 196, y + 2);
y += 12;


    doc.setFontSize(10);
    doc.text(`Fatura Nº: ${formattedNumber}`, 196, y, { align: "right" });
    y += 6;

  doc.setFontSize(12);
doc.setTextColor(0,0,0);
doc.text(business.name || "", marginX, y);
y += 5;

doc.setFontSize(10);
doc.setTextColor(90,90,90);


y += 5;
doc.text(`NIF: ${business.taxId || ""}`, marginX, y);
y += 5;
doc.text(`Morada: ${business.address || ""}`, marginX, y);
y += 5;
doc.text(`Telefone: ${business.phone || ""}`, marginX, y);
y += 5;
doc.text(`Email: ${business.email || ""}`, marginX, y);
y += 8;

doc.text(`Loja: ${storeMap[sale.storeId] || ""}`, marginX, y);
y += 5;
doc.text(`Responsável: ${business.owner || ""}`, marginX, y);
y += 8;


    saleItems.forEach(i => {
      doc.text(i.name, marginX, y);
      doc.text(i.subtotal.toFixed(2), 196, y, { align: "right" });
      y += 6;
    });

    y += 6;
    doc.setFontSize(14);
    doc.text(`TOTAL: ${sale.total.toFixed(2)}`, 196, y, { align: "right" });

    y += 6;
doc.setFontSize(11);
doc.text(`Total Pago: ${totalPago.toFixed(2)}`, 196, y, { align: "right" });

y += 6;

if (totalPago > sale.total) {
  doc.text(`Troco: ${(totalPago - sale.total).toFixed(2)}`, 196, y, { align: "right" });
}

    y += 8;
    doc.setTextColor(0, 128, 0);
    doc.text(`Status: ${status.toUpperCase()}`, 196, y, { align: "right" });
    doc.setTextColor(0, 0, 0);

    doc.save(`${formattedNumber}.pdf`);
  });

}
