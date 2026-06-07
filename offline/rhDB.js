import { openDB } from "./indexedDB.js";

const STORE_EMPLOYEES = "employees";

export async function addEmployee(employee) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_EMPLOYEES, "readwrite");
    const store = tx.objectStore(STORE_EMPLOYEES);
    const req = store.add(employee);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function updateEmployee(employee) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_EMPLOYEES, "readwrite");
    const store = tx.objectStore(STORE_EMPLOYEES);
    const req = store.put(employee);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getEmployeesByStore(storeId) {
  const db = await openDB();

  return new Promise(resolve => {
    const tx = db.transaction(STORE_EMPLOYEES, "readonly");
    const store = tx.objectStore(STORE_EMPLOYEES);
    const req = store.getAll();

    req.onsuccess = () => {
      resolve(req.result.filter(e => e.storeId === storeId));
    };
  });
}

export async function getEmployeeById(id) {
  const db = await openDB();

  return new Promise(resolve => {
    const req = db
      .transaction(STORE_EMPLOYEES, "readonly")
      .objectStore(STORE_EMPLOYEES)
      .get(id);

    req.onsuccess = () => resolve(req.result || null);
  });
}

export async function deleteEmployee(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_EMPLOYEES, "readwrite");
    const store = tx.objectStore(STORE_EMPLOYEES);
    const req = store.delete(id);

    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}