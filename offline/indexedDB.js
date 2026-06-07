// ===============================
// DATABASE CONFIG
// ===============================
const DB_NAME = "wela_management_db";
const DB_VERSION = 47;

// ===============================
// STORE NAMES
// ===============================
const STORE_BUSINESS = "business";
const STORE_STORES = "stores";
const STORE_ITEMS = "items";
const STORE_STOCK = "stock_movements";
const STORE_SALES = "sales";
const STORE_SALE_ITEMS = "sale_items";
const STORE_INVOICE_SETTINGS = "invoice_settings";
const STORE_CLIENTS = "clients";
const STORE_SETTINGS = "settings";
const STORE_TAXES = "taxes";
const STORE_PRICING = "pricing_profiles";
const STORE_CATEGORIES = "categories";

let db = null;


export function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = event => {
      db = event.target.result;

     if (!db.objectStoreNames.contains("itemBatches")) {
  const store = db.createObjectStore("itemBatches", { keyPath: "id" });

  store.createIndex("itemId", "itemId", { unique: false });
  store.createIndex("storeId", "storeId", { unique: false });
  store.createIndex("expiryDate", "expiryDate", { unique: false });
}

      if (!db.objectStoreNames.contains("ai_insights")) {
  db.createObjectStore("ai_insights", { keyPath: "id" });
}

if (!db.objectStoreNames.contains("ai_forecasts")) {
  db.createObjectStore("ai_forecasts", { keyPath: "id" });
}

if (!db.objectStoreNames.contains("ai_automations")) {
  db.createObjectStore("ai_automations", { keyPath: "id" });
}

if (!db.objectStoreNames.contains("ai_assistant_logs")) {
  db.createObjectStore("ai_assistant_logs", { keyPath: "id" });
}

      if (!db.objectStoreNames.contains("calendar_events")) {
  db.createObjectStore("calendar_events", { keyPath: "id" });
}

if (!db.objectStoreNames.contains("calendar_alerts")) {
  db.createObjectStore("calendar_alerts", { keyPath: "id" });
}

if (!db.objectStoreNames.contains("calendar_participants")) {
  db.createObjectStore("calendar_participants", { keyPath: "id" });
}

      if (!db.objectStoreNames.contains("tasks")) {
        db.createObjectStore("tasks", { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains("taskBoards")) {
        db.createObjectStore("taskBoards", { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains("taskColumns")) {
        db.createObjectStore("taskColumns", { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains("taskComments")) {
        db.createObjectStore("taskComments", { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains("taskTimeLogs")) {
        db.createObjectStore("taskTimeLogs", { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains("taskLabels")) {
        db.createObjectStore("taskLabels", { keyPath: "id" });
      }

      if (!db.objectStoreNames.contains("taskTaskLabels")) {
        db.createObjectStore("taskTaskLabels", { keyPath: "id" });
      }
    
      if (!db.objectStoreNames.contains("hr_performance")) {
  const store = db.createObjectStore("hr_performance", { keyPath: "id", autoIncrement: true });
  store.createIndex("employeeId", "employeeId", { unique: false });
}

      if (!db.objectStoreNames.contains("training_progress")) {
  const store = db.createObjectStore("training_progress", { keyPath: "id" });
  store.createIndex("employeeId", "employeeId", { unique: false });
  store.createIndex("courseId", "courseId", { unique: false });
}

      if (!db.objectStoreNames.contains("enrollments")) {
  const store = db.createObjectStore("enrollments", { keyPath: "id" });
  store.createIndex("employeeId", "employeeId", { unique: false });
  store.createIndex("courseId", "courseId", { unique: false });
}

      if (!db.objectStoreNames.contains("courses")) {
  const store = db.createObjectStore("courses", { keyPath: "id" });
  store.createIndex("storeId", "storeId", { unique: false });
}

      if (!db.objectStoreNames.contains("certificates")) {
  const store = db.createObjectStore("certificates", { keyPath: "id" });
  store.createIndex("employeeId", "employeeId", { unique: false });
  store.createIndex("trainingId", "trainingId", { unique: false });
}

      if (!db.objectStoreNames.contains("warehouses")) {
  db.createObjectStore("warehouses", { keyPath: "id" });
}
      if (!db.objectStoreNames.contains("locations")) {
  const store = db.createObjectStore("locations", { keyPath: "id" });
  store.createIndex("warehouseId", "warehouseId", { unique: false });
}

      if (!db.objectStoreNames.contains("allocations")) {
  const store = db.createObjectStore("allocations", { keyPath: "id" });
  store.createIndex("warehouseId", "warehouseId", { unique: false });
  store.createIndex("itemId", "itemId", { unique: false });
}

      if (!db.objectStoreNames.contains("attendance")) {
  const store = db.createObjectStore("attendance", { keyPath: "id" });
  store.createIndex("employeeId", "employeeId", { unique: false });
  store.createIndex("date", "date", { unique: false });
}

if (!db.objectStoreNames.contains("payrolls")) {
  db.createObjectStore("payrolls", { keyPath: "id", autoIncrement: true });
}

      if (!db.objectStoreNames.contains("employees")) {
  const store = db.createObjectStore("employees", { keyPath: "id" });
  store.createIndex("storeId", "storeId", { unique: false });
}

      if (!db.objectStoreNames.contains("cash_sessions"))
       db.createObjectStore("cash_sessions", { keyPath: "id" });

      if (!db.objectStoreNames.contains("cash_movements"))
       db.createObjectStore("cash_movements", { keyPath: "id" });

      if (!db.objectStoreNames.contains("invoice_payments")) {
       db.createObjectStore("invoice_payments", { keyPath: "id" });
       }

      if (!db.objectStoreNames.contains("invoices"))
       db.createObjectStore("invoices", { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_BUSINESS))
        db.createObjectStore(STORE_BUSINESS, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_STORES))
        db.createObjectStore(STORE_STORES, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_ITEMS))
        db.createObjectStore(STORE_ITEMS, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_STOCK))
        db.createObjectStore(STORE_STOCK, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_SALES))
        db.createObjectStore(STORE_SALES, { keyPath: "id" });
     
      if (!db.objectStoreNames.contains("expenses")) {
  db.createObjectStore("expenses", { keyPath: "id" });
}

if (!db.objectStoreNames.contains("scheduled_expenses")) {
  db.createObjectStore("scheduled_expenses", { keyPath: "id" });
}

      if (!db.objectStoreNames.contains(STORE_SALE_ITEMS))
        db.createObjectStore(STORE_SALE_ITEMS, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_INVOICE_SETTINGS))
        db.createObjectStore(STORE_INVOICE_SETTINGS, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_CLIENTS))
        db.createObjectStore(STORE_CLIENTS, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_SETTINGS))
        db.createObjectStore(STORE_SETTINGS, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_TAXES))
        db.createObjectStore(STORE_TAXES, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_PRICING))
        db.createObjectStore(STORE_PRICING, { keyPath: "id" });

      if (!db.objectStoreNames.contains(STORE_CATEGORIES)) {
        const store = db.createObjectStore(STORE_CATEGORIES, { keyPath: "id" });
        store.createIndex("parentId", "parentId", { unique: false });
      }

      // ===============================
// ACCOUNTING PERIODS
// ===============================
if (!db.objectStoreNames.contains("accounting_periods")) {
  db.createObjectStore("accounting_periods", { keyPath: "id" });
}

// ===============================
// ACCOUNTING CLOSINGS (SALDOS)
// ===============================
if (!db.objectStoreNames.contains("accounting_closings")) {
  db.createObjectStore("accounting_closings", { keyPath: "id" });
}
    };

    request.onsuccess = event => {
      db = event.target.result;
      resolve(db);
    };

    request.onerror = () => reject("Erro ao abrir IndexedDB");
  });
}

// ===============================
// BUSINESS
// ===============================
export async function saveBusiness(data) {
  const database = db || await openDB();
  database.transaction(STORE_BUSINESS, "readwrite")
    .objectStore(STORE_BUSINESS)
    .put(data);
}

export async function getBusiness() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_BUSINESS, "readonly")
      .objectStore(STORE_BUSINESS)
      .getAll();
    req.onsuccess = () => resolve(req.result[0] || null);
  });
}

// ===============================
// STORES
// ===============================
export async function addStore(store) {
  const database = db || await openDB();
  database.transaction(STORE_STORES, "readwrite")
    .objectStore(STORE_STORES)
    .add(store);
}

export async function getStores() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_STORES, "readonly")
      .objectStore(STORE_STORES)
      .getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function updateStore(store) {
  const database = db || await openDB();
  database.transaction(STORE_STORES, "readwrite")
    .objectStore(STORE_STORES)
    .put(store);
}

export async function deleteStore(id) {
  const database = db || await openDB();
  database.transaction(STORE_STORES, "readwrite")
    .objectStore(STORE_STORES)
    .delete(id);
}

// ===============================
// ITEMS
// ===============================
export async function addItem(item) {
  const database = db || await openDB();
  database.transaction(STORE_ITEMS, "readwrite")
    .objectStore(STORE_ITEMS)
    .add(item);
}

export async function updateItem(item) {
  const database = db || await openDB();
  database.transaction(STORE_ITEMS, "readwrite")
    .objectStore(STORE_ITEMS)
    .put(item);
}

export async function deleteItem(id) {
  const database = db || await openDB();
  database.transaction(STORE_ITEMS, "readwrite")
    .objectStore(STORE_ITEMS)
    .delete(id);
}

export async function getItemsByStore(storeId) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_ITEMS, "readonly")
      .objectStore(STORE_ITEMS)
      .getAll();
    req.onsuccess = () =>
      resolve(req.result.filter(i => i.storeId === storeId));
  });
}

export async function getAllItems() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_ITEMS, "readonly")
      .objectStore(STORE_ITEMS)
      .getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

async function syncPhysicalInventory(productId){

const database = db || await openDB();

const allocations = await new Promise(resolve=>{

const req =
database
.transaction("allocations","readonly")
.objectStore("allocations")
.getAll();

req.onsuccess=()=>resolve(req.result||[]);

});

const itemReq =
database
.transaction("items","readonly")
.objectStore("items")
.get(productId);

const product =
await new Promise(resolve=>{
itemReq.onsuccess=()=>resolve(itemReq.result);
});

if(!product) return;

const systemQty =
Number(product.stock||0);

const productAllocations =
allocations.filter(
a=>a.productId===productId
);

const physicalTotal =
productAllocations.reduce(
(sum,a)=>sum+a.quantity,0
);

const diff =
physicalTotal-systemQty;

/* reduzir físico */
if(diff>0){

let remaining=diff;

const ordered=
[...productAllocations]
.sort((a,b)=>a.quantity-b.quantity);

for(const alloc of ordered){

if(remaining<=0) break;

const reduce=
Math.min(
alloc.quantity,
remaining
);

alloc.quantity-=reduce;

remaining-=reduce;

await new Promise(resolve=>{

database
.transaction("allocations","readwrite")
.objectStore("allocations")
.put(alloc)
.onsuccess=resolve;

});

}

}

/* aumentar físico */
if(diff<0){

const increase=Math.abs(diff);

const first=
productAllocations[0];

if(first){

first.quantity+=increase;

await new Promise(resolve=>{

database
.transaction("allocations","readwrite")
.objectStore("allocations")
.put(first)
.onsuccess=resolve;

});

}

}

}
// ===============================
// STOCK
// ===============================
export async function addStockMovement(movement) {

const database = db || await openDB();

const tx = database.transaction(
[STORE_STOCK, STORE_ITEMS],
"readwrite"
);

tx.objectStore(STORE_STOCK)
.add(movement);

const req =
tx.objectStore(STORE_ITEMS)
.get(movement.itemId);

req.onsuccess = async ()=>{

const item=req.result;

if(!item || item.type!=="product")
return;

if(movement.type==="entrada")
item.stock+=movement.quantity;

if(movement.type==="saida")
item.stock-=movement.quantity;

if(movement.type==="ajuste")
item.stock=movement.quantity;

tx.objectStore(STORE_ITEMS)
.put(item);

/* SINCRONIZA FÍSICO */
await syncPhysicalInventory(
movement.itemId
);

};

}

export async function getStockByItem(itemId) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_STOCK, "readonly")
      .objectStore(STORE_STOCK)
      .getAll();
    req.onsuccess = () =>
      resolve(req.result.filter(m => m.itemId === itemId));
  });
}

// ===============================
// SALES
// ===============================
export async function addSale(sale, items) {
  const database = db || await openDB();
  const tx = database.transaction(
    [STORE_SALES, STORE_SALE_ITEMS, STORE_ITEMS],
    "readwrite"
  );

  tx.objectStore(STORE_SALES).add(sale);

  items.forEach(i => {
    tx.objectStore(STORE_SALE_ITEMS).add(i);

    const req = tx.objectStore(STORE_ITEMS).get(i.itemId);
    req.onsuccess = () => {
      const item = req.result;
      if (item && item.type === "product") {
        item.stock -= i.quantity;
        tx.objectStore(STORE_ITEMS).put(item);
      }
    };
  });
}

// ===============================
// SALE ITEMS
// ===============================
export async function getSaleItemsBySale(saleId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction(STORE_SALE_ITEMS, "readonly")
      .objectStore(STORE_SALE_ITEMS)
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(i => i.saleId === saleId));
    };
  });
}

export async function getSaleById(id) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_SALES, "readonly")
      .objectStore(STORE_SALES)
      .get(id);
    req.onsuccess = () => resolve(req.result || null);
  });
}

export async function getSaleItems(saleId) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_SALE_ITEMS, "readonly")
      .objectStore(STORE_SALE_ITEMS)
      .getAll();
    req.onsuccess = () =>
      resolve(req.result.filter(i => i.saleId === saleId));
  });
}

export async function getAllSales() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_SALES, "readonly")
      .objectStore(STORE_SALES)
      .getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

// ===============================
// INVOICE COUNTER
// ===============================
export async function getNextInvoiceNumber() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const store = database.transaction(
      STORE_INVOICE_SETTINGS,
      "readwrite"
    ).objectStore(STORE_INVOICE_SETTINGS);

    const req = store.get("counter");
    req.onsuccess = () => {
      const next = (req.result?.value || 0) + 1;
      store.put({ id: "counter", value: next });
      resolve(next);
    };
  });
}

export async function getInvoiceCounter() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(
      STORE_INVOICE_SETTINGS,
      "readonly"
    ).objectStore(STORE_INVOICE_SETTINGS).get("counter");

    req.onsuccess = () => resolve(req.result?.value || 0);
  });
}

// ===============================
// TAXES
// ===============================
export async function getTaxes() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_TAXES, "readonly")
      .objectStore(STORE_TAXES)
      .getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function saveTax(tax) {
  const database = db || await openDB();
  database.transaction(STORE_TAXES, "readwrite")
    .objectStore(STORE_TAXES)
    .put(tax);
}

// ===============================
// PRICING PROFILES
// ===============================
export async function savePricingProfile(profile) {
  const database = db || await openDB();
  database.transaction(STORE_PRICING, "readwrite")
    .objectStore(STORE_PRICING)
    .put(profile);
}



// ===============================
// SCHEDULED EXPENSES
// ===============================

export async function addScheduledExpense(expense) {
  const database = db || await openDB();
  database.transaction("scheduled_expenses", "readwrite")
    .objectStore("scheduled_expenses")
    .put(expense);
}

export async function getScheduledExpensesByStore(storeId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("scheduled_expenses", "readonly")
      .objectStore("scheduled_expenses")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(e => e.storeId === storeId));
    };
  });
}

export async function updateScheduledExpense(expense) {
  const database = db || await openDB();
  database.transaction("scheduled_expenses", "readwrite")
    .objectStore("scheduled_expenses")
    .put(expense);
}

export async function deleteScheduledExpense(id) {
  const database = db || await openDB();
  database.transaction("scheduled_expenses", "readwrite")
    .objectStore("scheduled_expenses")
    .delete(id);
}

export async function getPricingProfiles() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_PRICING, "readonly")
      .objectStore(STORE_PRICING)
      .getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function getPricingByItem(itemId) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_PRICING, "readonly")
      .objectStore(STORE_PRICING)
      .getAll();
    req.onsuccess = () =>
      resolve(req.result.find(p => p.itemId === itemId) || null);
  });
}

// ===============================
// CATEGORIES
// ===============================
export async function getCategories() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_CATEGORIES, "readonly")
      .objectStore(STORE_CATEGORIES)
      .getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function saveCategory(category) {
  const database = db || await openDB();
  database.transaction(STORE_CATEGORIES, "readwrite")
    .objectStore(STORE_CATEGORIES)
    .put(category);
}

// ===============================
// SETTINGS / CLIENTS / INVOICE
// ===============================
// ===============================
// ACTIVE STORE (GLOBAL)
// ===============================

export async function setActiveStore(storeId) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction(STORE_SETTINGS, "readwrite");
    const store = tx.objectStore(STORE_SETTINGS);

    store.put({
      id: "active_store",
      value: storeId
    });

    tx.oncomplete = () => {
      resolve(true);
    };

    tx.onerror = () => {
      reject(tx.error);
    };
  });
}

export async function getActiveStore() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction(STORE_SETTINGS, "readonly")
      .objectStore(STORE_SETTINGS)
      .get("active_store");

    req.onsuccess = () => {
      resolve(req.result?.value || null);
    };
  });
}

export async function clearActiveStore() {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const req = database
      .transaction(STORE_SETTINGS, "readwrite")
      .objectStore(STORE_SETTINGS)
      .delete("active_store");

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getSettings() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_SETTINGS, "readonly")
      .objectStore(STORE_SETTINGS)
      .get("ui");
    req.onsuccess = () => resolve(req.result || {});
  });
}

export async function saveSettings(data) {
  const database = db || await openDB();
  database.transaction(STORE_SETTINGS, "readwrite")
    .objectStore(STORE_SETTINGS)
    .put({ id: "ui", ...data });
}

export async function getInvoiceSettings() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_INVOICE_SETTINGS, "readonly")
      .objectStore(STORE_INVOICE_SETTINGS)
      .get("default");
    req.onsuccess = () => resolve(req.result || null);
  });
}

export async function saveInvoiceSettings(data) {
  const database = db || await openDB();
  database.transaction(STORE_INVOICE_SETTINGS, "readwrite")
    .objectStore(STORE_INVOICE_SETTINGS)
    .put({ id: "default", ...data });
}

export async function getClients() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_CLIENTS, "readonly")
      .objectStore(STORE_CLIENTS)
      .getAll();
    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function addClient(client) {
  const database = db || await openDB();
  database.transaction(STORE_CLIENTS, "readwrite")
    .objectStore(STORE_CLIENTS)
    .add(client);
}

export async function getClientById(id) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction(STORE_CLIENTS, "readonly")
      .objectStore(STORE_CLIENTS)
      .get(id);
    req.onsuccess = () => resolve(req.result || null);
  });
}

// ===============================
// SALES - EXTRA QUERIES
// ===============================

// 🔹 usado em sales.js
export async function getSalesByStore(storeId) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database
      .transaction(STORE_SALES, "readonly")
      .objectStore(STORE_SALES)
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(s => s.storeId === storeId));
    };
  });
}

// 🔹 usado em reports.js
export async function getAllSaleItems() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database
      .transaction(STORE_SALE_ITEMS, "readonly")
      .objectStore(STORE_SALE_ITEMS)
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}


// ===============================
// INVOICES
// ===============================
export async function saveInvoice(invoice) {
  const database = db || await openDB();
  database.transaction("invoices", "readwrite")
    .objectStore("invoices")
    .put(invoice);
}

export async function getInvoiceBySaleId(saleId) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction("invoices", "readonly")
      .objectStore("invoices")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.find(i => i.saleId === saleId) || null);
    };
  });
}

export async function getAllInvoices() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database
      .transaction("invoices", "readonly")
      .objectStore("invoices")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}


// ===============================
// INVOICE PAYMENTS
// ===============================
export async function addInvoicePayment(payment) {
  const database = db || await openDB();
  database.transaction("invoice_payments", "readwrite")
    .objectStore("invoice_payments")
    .add(payment);
}

export async function getPaymentsByInvoice(invoiceId) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database.transaction("invoice_payments", "readonly")
      .objectStore("invoice_payments")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(p => p.invoiceId === invoiceId));
    };
  });
}

// ===============================
// CASH SESSIONS
// ===============================
export async function openCashSession(session) {
  const database = db || await openDB();
  database.transaction("cash_sessions", "readwrite")
    .objectStore("cash_sessions")
    .add(session);
}

export async function getOpenCashSession(storeId) {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database
      .transaction("cash_sessions", "readonly")
      .objectStore("cash_sessions")
      .getAll();

    req.onsuccess = () => {
      resolve(
        req.result.find(s => s.storeId === storeId && s.status === "open") || null
      );
    };
  });
}

export async function addCashMovement(movement) {
  const database = db || await openDB();
  database.transaction("cash_movements", "readwrite")
    .objectStore("cash_movements")
    .add(movement);
}

// ===============================
// CASH MOVEMENTS - QUERY
// ===============================
export async function getCashMovementsBySession(sessionId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("cash_movements", "readonly")
      .objectStore("cash_movements")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(m => m.sessionId === sessionId));
    };
  });
}

export async function closeCashSession(sessionId, closingData) {
  const database = db || await openDB();

  const tx = database.transaction("cash_sessions", "readwrite");
  const store = tx.objectStore("cash_sessions");

  const req = store.get(sessionId);

  req.onsuccess = () => {
    const session = req.result;
    if (!session) return;

    session.status = "closed";
    session.closedAt = new Date().toISOString();
    session.closing = closingData;

    store.put(session);
  };
}

// ===============================
// CASH SESSIONS - QUERY ALL
// ===============================
export async function getAllCashSessions() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("cash_sessions", "readonly")
      .objectStore("cash_sessions")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result || []);
    };
  });
}

// ===============================
// EXPENSES (USAR APENAS wela_management_db)
// ===============================

export async function addExpense(expense) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("expenses", "readwrite");
    const store = tx.objectStore("expenses");
    const request = store.put(expense);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}


export async function getExpensesByStore(storeId) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("expenses", "readonly");
    const store = tx.objectStore("expenses");
    const request = store.getAll();

    request.onsuccess = () => {
      const all = request.result || [];
      resolve(all.filter(e => e.storeId === storeId));
    };

    request.onerror = () => reject(request.error);
  });
}

// ===============================
// ACCOUNTING PERIODS
// ===============================

export async function closeAccountingPeriod(data) {
  const database = db || await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("accounting_periods", "readwrite");
    const store = tx.objectStore("accounting_periods");
    const req = store.put(data);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function isPeriodClosed(storeId, period) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("accounting_periods", "readonly")
      .objectStore("accounting_periods")
      .get(`${storeId}-${period}`);

    req.onsuccess = () => {
      resolve(!!req.result);
    };
  });
}

// ===============================
// ACCOUNTING CLOSINGS (SALDOS)
// ===============================

export async function saveClosingBalances(data) {
  const database = db || await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("accounting_closings", "readwrite");
    const store = tx.objectStore("accounting_closings");
    const req = store.put(data);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getClosingBalances(storeId, period) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("accounting_closings", "readonly")
      .objectStore("accounting_closings")
      .get(`${storeId}-${period}`);

    req.onsuccess = () => resolve(req.result || null);
  });
}

// ===============================
// LISTAR PERÍODOS FECHADOS
// ===============================

export async function getClosedPeriodsByStore(storeId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("accounting_periods", "readonly")
      .objectStore("accounting_periods")
      .getAll();

    req.onsuccess = () => {
      const all = req.result || [];
      resolve(all.filter(p => p.storeId === storeId));
    };
  });
}

export async function getProductsByStore(storeId) {
  const products = await getAllProducts();
  return products.filter(p => p.storeId === storeId);
}


// ===============================
// EMPLOYEES
// ===============================

export async function addEmployee(employee) {
  const database = db || await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("employees", "readwrite");
    const store = tx.objectStore("employees");
    const req = store.put(employee);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function updateEmployee(employee) {

  const database = db || await openDB();

  return new Promise((resolve, reject) => {

    const tx = database.transaction("employees", "readwrite");
    const store = tx.objectStore("employees");

    const req = store.put(employee);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);

  });

}
export async function getEmployeesByStore(storeId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("employees", "readonly")
      .objectStore("employees")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(e => e.storeId === storeId));
    };
  });
}

export async function deleteEmployee(id) {
  const database = db || await openDB();
  database.transaction("employees", "readwrite")
    .objectStore("employees")
    .delete(id);
}
export async function getAllEmployees() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("employees", "readonly")
      .objectStore("employees")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}


// ======================================================
// ATTENDANCE - BUSCAR POR COLABORADOR E MÊS
// ======================================================

export async function getAttendanceByEmployeeAndMonth(employeeId, month, year) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("attendance", "readonly");
    const store = transaction.objectStore("attendance");

    const request = store.getAll();

    request.onsuccess = () => {
      const allRecords = request.result;

      const filtered = allRecords.filter(record => {
        if (!record.date) return false;

        const recordDate = new Date(record.date);

        return (
          record.employeeId === employeeId &&
          recordDate.getMonth() + 1 === Number(month) &&
          recordDate.getFullYear() === Number(year)
        );
      });

      resolve(filtered);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}


// ======================================================
// ATTENDANCE - GUARDAR REGISTO
// ======================================================

export async function saveAttendance(attendanceData) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction("attendance", "readwrite");
    const store = transaction.objectStore("attendance");

    const request = store.put(attendanceData);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

// ===============================
// WAREHOUSES
// ===============================

export async function addWarehouse(warehouse) {
  const database = db || await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("warehouses", "readwrite");
    const store = tx.objectStore("warehouses");
    const req = store.put(warehouse);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getWarehouses() {
  const database = db || await openDB();
  return new Promise(resolve => {
    const req = database
      .transaction("warehouses", "readonly")
      .objectStore("warehouses")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function deleteWarehouse(id) {
  const database = db || await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("warehouses", "readwrite");
    const store = tx.objectStore("warehouses");
    const req = store.delete(id);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// ===============================
// WAREHOUSE ALLOCATIONS
// ===============================

export async function saveAllocation(allocation) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("allocations", "readwrite");
    const store = tx.objectStore("allocations");
    const req = store.put(allocation);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllocations() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("allocations", "readonly")
      .objectStore("allocations")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function getAllocationsByWarehouse(warehouseId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("allocations", "readonly")
      .objectStore("allocations")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(a => a.warehouseId === warehouseId));
    };
  });
}

export async function deleteAllocation(id) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("allocations", "readwrite");
    const store = tx.objectStore("allocations");
    const req = store.delete(id);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// ===============================
// INVENTORY (DERIVADO DE ITEMS)
// ===============================

export async function getInventory(storeId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("items", "readonly")
      .objectStore("items")
      .getAll();

    req.onsuccess = () => {
      const items = req.result || [];

      const inventory = items
        .filter(i => i.storeId === storeId && i.type === "product")
        .map(i => ({
          itemId: i.id,
          name: i.name,
          stock: i.stock || 0,
          cost: i.cost || 0,
          value: (i.stock || 0) * (i.cost || 0)
        }));

      resolve(inventory);
    };
  });
}


// ===============================
// LOCATIONS (WAREHOUSE BINS)
// ===============================

export async function saveLocation(location) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("locations", "readwrite");
    const store = tx.objectStore("locations");
    const req = store.put(location);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getLocations() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("locations", "readonly")
      .objectStore("locations")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function getLocationsByWarehouse(warehouseId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("locations", "readonly")
      .objectStore("locations")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(l => l.warehouseId === warehouseId));
    };
  });
}

export async function deleteLocation(id) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("locations", "readwrite");
    const store = tx.objectStore("locations");
    const req = store.delete(id);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// ===============================
// STOCK MOVEMENTS - GENERIC QUERY
// ===============================

export async function getMovements() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("stock_movements", "readonly")
      .objectStore("stock_movements")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function getMovementsByStore(storeId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("stock_movements", "readonly")
      .objectStore("stock_movements")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(m => m.storeId === storeId));
    };
  });
}

export async function getMovementsByItem(itemId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("stock_movements", "readonly")
      .objectStore("stock_movements")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(m => m.itemId === itemId));
    };
  });
}


// ===============================
// INVENTORY - UPDATE STOCK
// ===============================

export async function saveInventory(itemId, newStock) {

  if (!itemId) {
    console.error("saveInventory recebeu itemId inválido:", itemId);
    return;
  }

  const database = db || await openDB();

  return new Promise((resolve, reject) => {

    const tx = database.transaction("items", "readwrite");
    const store = tx.objectStore("items");

    const req = store.get(itemId);

    req.onsuccess = () => {

      const item = req.result;

      if (!item) {
        reject("Item não encontrado");
        return;
      }

      item.stock = Number(newStock);
      store.put(item);

      resolve(true);

    };

    req.onerror = () => reject(req.error);

  });

}


// ===============================
// WAREHOUSES
// ===============================

export async function saveWarehouse(warehouse) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("warehouses", "readwrite");
    const store = tx.objectStore("warehouses");
    const req = store.put(warehouse);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// ===============================
// TRAINING CERTIFICATES
// ===============================

export async function saveCertificate(certificate) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("certificates", "readwrite");
    const store = tx.objectStore("certificates");
    const req = store.put(certificate);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getCertificates() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("certificates", "readonly")
      .objectStore("certificates")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function getCertificatesByEmployee(employeeId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("certificates", "readonly")
      .objectStore("certificates")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(c => c.employeeId === employeeId));
    };
  });
}

export async function deleteCertificate(id) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("certificates", "readwrite");
    const store = tx.objectStore("certificates");
    const req = store.delete(id);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// ===============================
// TRAINING COURSES
// ===============================

export async function saveCourse(course) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("courses", "readwrite");
    const store = tx.objectStore("courses");
    const req = store.put(course);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getCourses() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("courses", "readonly")
      .objectStore("courses")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function getCoursesByStore(storeId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("courses", "readonly")
      .objectStore("courses")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(c => c.storeId === storeId));
    };
  });
}

export async function deleteCourse(id) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("courses", "readwrite");
    const store = tx.objectStore("courses");
    const req = store.delete(id);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// ===============================
// EMPLOYEES - GENERIC LIST
// ===============================

export async function getEmployees() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("employees", "readonly")
      .objectStore("employees")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

// ===============================
// TRAINING ENROLLMENTS
// ===============================

export async function saveEnrollment(enrollment) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("enrollments", "readwrite");
    const store = tx.objectStore("enrollments");
    const req = store.put(enrollment);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getEnrollments() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("enrollments", "readonly")
      .objectStore("enrollments")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function getEnrollmentsByCourse(courseId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("enrollments", "readonly")
      .objectStore("enrollments")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(e => e.courseId === courseId));
    };
  });
}

export async function getEnrollmentsByEmployee(employeeId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("enrollments", "readonly")
      .objectStore("enrollments")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(e => e.employeeId === employeeId));
    };
  });
}

export async function deleteEnrollment(id) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("enrollments", "readwrite");
    const store = tx.objectStore("enrollments");
    const req = store.delete(id);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// ===============================
// TRAINING PROGRESS
// ===============================

export async function saveProgress(progress) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("training_progress", "readwrite");
    const store = tx.objectStore("training_progress");
    const req = store.put(progress);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getProgress() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("training_progress", "readonly")
      .objectStore("training_progress")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

export async function getProgressByEmployee(employeeId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("training_progress", "readonly")
      .objectStore("training_progress")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(p => p.employeeId === employeeId));
    };
  });
}

export async function getProgressByCourse(courseId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("training_progress", "readonly")
      .objectStore("training_progress")
      .getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(p => p.courseId === courseId));
    };
  });
}

export function getAllPerformance() {

  return new Promise((resolve, reject) => {

    const tx = db.transaction("hr_performance", "readonly");

    const store = tx.objectStore("hr_performance");

    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => reject(request.error);

  });

}

export function getAttendance() {

  return new Promise((resolve, reject) => {

    const tx = db.transaction("attendance", "readonly");

    const store = tx.objectStore("attendance");

    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => reject(request.error);

  });

}


export function getPayroll() {

  return new Promise((resolve, reject) => {

    const tx = db.transaction("payrolls", "readonly");

    const store = tx.objectStore("payrolls");

    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => reject(request.error);

  });

}// ===============================
// TASKS
// ===============================

export async function addTask(task) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("tasks", "readwrite");
    const store = tx.objectStore("tasks");

    const req = store.put(task);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function getTasks() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("tasks", "readonly")
      .objectStore("tasks")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}


export async function getTaskById(id) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("tasks", "readonly")
      .objectStore("tasks")
      .get(id);

    req.onsuccess = () => resolve(req.result || null);
  });
}


export async function updateTask(task) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("tasks", "readwrite");
    const store = tx.objectStore("tasks");

    const req = store.put(task);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function deleteTask(id) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("tasks", "readwrite");
    const store = tx.objectStore("tasks");

    const req = store.delete(id);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// ===============================
// TASK BOARDS
// ===============================

export async function addTaskBoard(board) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("taskBoards", "readwrite");
    const store = tx.objectStore("taskBoards");

    const req = store.put(board);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function getTaskBoards() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("taskBoards", "readonly")
      .objectStore("taskBoards")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

// ===============================
// TASK COLUMNS
// ===============================

export async function addTaskColumn(column) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("taskColumns", "readwrite");
    const store = tx.objectStore("taskColumns");

    const req = store.put(column);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function getTaskColumns() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("taskColumns", "readonly")
      .objectStore("taskColumns")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

// ===============================
// TASK COMMENTS
// ===============================

export async function addTaskComment(comment) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("taskComments", "readwrite");
    const store = tx.objectStore("taskComments");

    const req = store.put(comment);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function getTaskComments(taskId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("taskComments", "readonly")
      .objectStore("taskComments")
      .getAll();

    req.onsuccess = () => {
      const comments = (req.result || []).filter(c => c.taskId === taskId);
      resolve(comments);
    };
  });
}


// ===============================
// TASK TIME LOGS
// ===============================

export async function addTaskTimeLog(log) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("taskTimeLogs", "readwrite");
    const store = tx.objectStore("taskTimeLogs");

    const req = store.put(log);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function getTaskTimeLogs(taskId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("taskTimeLogs", "readonly")
      .objectStore("taskTimeLogs")
      .getAll();

    req.onsuccess = () => {
      const logs = (req.result || []).filter(l => l.taskId === taskId);
      resolve(logs);
    };
  });
}

// ===============================
// TASK LABELS
// ===============================

export async function addTaskLabel(label) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("taskLabels", "readwrite");
    const store = tx.objectStore("taskLabels");

    const req = store.put(label);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function getTaskLabels() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("taskLabels", "readonly")
      .objectStore("taskLabels")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}

// ===============================
// TASK LABEL RELATION
// ===============================

export async function addTaskLabelRelation(rel) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("taskTaskLabels", "readwrite");
    const store = tx.objectStore("taskTaskLabels");

    const req = store.put(rel);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function getTaskLabelsByTask(taskId) {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("taskTaskLabels", "readonly")
      .objectStore("taskTaskLabels")
      .getAll();

    req.onsuccess = () => {
      const relations = (req.result || []).filter(r => r.taskId === taskId);
      resolve(relations);
    };
  });
}

// ===============================
// CALENDAR EVENTS
// ===============================

export async function addEvent(event) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("calendar_events", "readwrite");
    const store = tx.objectStore("calendar_events");

    const req = store.put(event);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function getEvents() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("calendar_events", "readonly")
      .objectStore("calendar_events")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}


export async function updateEvent(event) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("calendar_events", "readwrite");
    const store = tx.objectStore("calendar_events");

    const req = store.put(event);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function deleteEvent(id) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("calendar_events", "readwrite");
    const store = tx.objectStore("calendar_events");

    const req = store.delete(id);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

// ===============================
// CALENDAR ALERTS
// ===============================

export async function addAlert(alert) {
  const database = db || await openDB();

  return new Promise((resolve, reject) => {
    const tx = database.transaction("calendar_alerts", "readwrite");
    const store = tx.objectStore("calendar_alerts");

    const req = store.put(alert);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}


export async function getAlerts() {
  const database = db || await openDB();

  return new Promise(resolve => {
    const req = database
      .transaction("calendar_alerts", "readonly")
      .objectStore("calendar_alerts")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);
  });
}


export async function saveInsight(insight) {

  const database = db || await openDB();

  return new Promise((resolve, reject) => {

    const tx = database.transaction("ai_insights", "readwrite");

    const store = tx.objectStore("ai_insights");

    const req = store.put(insight);

    req.onsuccess = () => resolve(true);

    req.onerror = () => reject(req.error);

  });

}



export async function getInsights() {

  const database = db || await openDB();

  return new Promise(resolve => {

    const req = database
      .transaction("ai_insights", "readonly")
      .objectStore("ai_insights")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);

  });

}


export async function saveForecast(forecast) {

  const database = db || await openDB();

  return new Promise((resolve, reject) => {

    const tx = database.transaction("ai_forecasts", "readwrite");

    const store = tx.objectStore("ai_forecasts");

    const req = store.put(forecast);

    req.onsuccess = () => resolve(true);

    req.onerror = () => reject(req.error);

  });

}



export async function getForecasts() {

  const database = db || await openDB();

  return new Promise(resolve => {

    const req = database
      .transaction("ai_forecasts", "readonly")
      .objectStore("ai_forecasts")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);

  });

}


export async function saveAutomation(automation) {

  const database = db || await openDB();

  return new Promise((resolve, reject) => {

    const tx = database.transaction("ai_automations", "readwrite");

    const store = tx.objectStore("ai_automations");

    const req = store.put(automation);

    req.onsuccess = () => resolve(true);

    req.onerror = () => reject(req.error);

  });

}



export async function getAutomations() {

  const database = db || await openDB();

  return new Promise(resolve => {

    const req = database
      .transaction("ai_automations", "readonly")
      .objectStore("ai_automations")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);

  });

}

export async function saveAssistantLog(log) {

  const database = db || await openDB();

  return new Promise((resolve, reject) => {

    const tx = database.transaction("ai_assistant_logs", "readwrite");

    const store = tx.objectStore("ai_assistant_logs");

    const req = store.put(log);

    req.onsuccess = () => resolve(true);

    req.onerror = () => reject(req.error);

  });

}



export async function getAssistantLogs() {

  const database = db || await openDB();

  return new Promise(resolve => {

    const req = database
      .transaction("ai_assistant_logs", "readonly")
      .objectStore("ai_assistant_logs")
      .getAll();

    req.onsuccess = () => resolve(req.result || []);

  });

}
export async function addItemBatch(batch) {

  const database = db || await openDB();

  return new Promise((resolve, reject) => {

    const tx = database.transaction("itemBatches", "readwrite");
    const store = tx.objectStore("itemBatches");

    const req = store.put(batch);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);

  });

}

export async function getBatchesByItem(itemId) {

  const database = db || await openDB();

  return new Promise(resolve => {

    const req = database
      .transaction("itemBatches", "readonly")
      .objectStore("itemBatches")
      .getAll();

    req.onsuccess = () => {

      const all = req.result || [];

      resolve(all.filter(b => b.itemId === itemId));

    };

  });

}

export async function updateBatch(batch) {

  const db = await openDB();

  const tx = db.transaction("itemBatches", "readwrite");
  const store = tx.objectStore("itemBatches");

  await store.put(batch);

  return tx.complete;
}

export async function deleteBatch(id) {

  const db = await openDB();

  const tx = db.transaction("itemBatches", "readwrite");
  const store = tx.objectStore("itemBatches");

  await store.delete(id);

  return tx.complete;
}