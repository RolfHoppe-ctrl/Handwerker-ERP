import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { readMasterData } from "./dataService";
import { loadAllProducts } from "./catalogSourceService";

const rootDir = path.resolve(__dirname, "../../..");
const databaseDir = path.resolve(rootDir, "database");
const databasePath = path.resolve(databaseDir, "hoppe-home-erp.sqlite");

if (!fs.existsSync(databaseDir)) {
  fs.mkdirSync(databaseDir, { recursive: true });
}

const db = new Database(databasePath);

function run(sql: string, params: any[] = []): any {
  return db.prepare(sql).run(params);
}

function all(sql: string, params: any[] = []): any[] {
  return db.prepare(sql).all(params);
}

function get(sql: string, params: any[] = []): any {
  return db.prepare(sql).get(params);
}

function parseJson(value: string | null) {
  if (!value) return [];
  try {
    return JSON.parse(value);
  } catch (err) {
    return [];
  }
}

function toJson(value: any) {
  return JSON.stringify(value || []);
}

function createTables() {
  run(`CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT,
    email TEXT,
    phone TEXT,
    notes TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT,
    email TEXT,
    phone TEXT,
    website TEXT,
    notes TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    sku TEXT,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT,
    supplier TEXT,
    unit TEXT,
    price REAL,
    cost REAL,
    productUrl TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku)`);

  run(`CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY,
    customerId INTEGER,
    description TEXT,
    budget REAL,
    status TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY,
    requestId INTEGER,
    customerId INTEGER,
    projectName TEXT,
    description TEXT,
    durationDays INTEGER,
    status TEXT,
    estimateTotal REAL,
    lineItems TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS offers (
    id INTEGER PRIMARY KEY,
    projectId INTEGER,
    customerId INTEGER,
    status TEXT,
    total REAL,
    lineItems TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY,
    projectId INTEGER,
    offerId INTEGER,
    customerId INTEGER,
    status TEXT,
    total REAL,
    lineItems TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS material_orders (
    id INTEGER PRIMARY KEY,
    productId INTEGER,
    supplierId INTEGER,
    quantity REAL,
    unitPrice REAL,
    totalPrice REAL,
    deliveryDate TEXT,
    status TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS deliveries (
    id INTEGER PRIMARY KEY,
    materialOrderId INTEGER,
    supplierId INTEGER,
    quantity REAL,
    location TEXT,
    receivedDate TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS tours (
    id INTEGER PRIMARY KEY,
    orderId INTEGER,
    employee TEXT,
    date TEXT,
    startTime TEXT,
    endTime TEXT,
    addresses TEXT,
    travelHours REAL,
    travelCost REAL,
    routeSummary TEXT,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS timesheets (
    id INTEGER PRIMARY KEY,
    orderId INTEGER,
    employee TEXT,
    date TEXT,
    workHours REAL,
    travelHours REAL,
    materialCost REAL,
    description TEXT,
    totalCost REAL,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY,
    orderId INTEGER,
    customerId INTEGER,
    invoiceNumber TEXT,
    date TEXT,
    paymentTerm INTEGER,
    dueDate TEXT,
    status TEXT,
    amount REAL,
    reminderLevel INTEGER,
    createdAt TEXT,
    updatedAt TEXT
  )`);

  run(`CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY,
    page TEXT,
    subject TEXT,
    message TEXT,
    createdAt TEXT
  )`);
}

function normalizeNumber(value: any) {
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
}

function cleanupDemoCustomerData() {
  const demoCustomers = [
    'Müller Bau GmbH',
    'Schmidt Elektroinstallation'
  ];
  demoCustomers.forEach(name => {
    run('DELETE FROM customers WHERE name = ?', [name]);
  });
}

function syncSuppliersFromMasterData() {
  const suppliers = readMasterData("suppliers") || [];
  suppliers.forEach((item: any) => {
    const existing = get("SELECT * FROM suppliers WHERE id = ? OR name = ?", [item.id, item.name]);
    if (existing) {
      run(`UPDATE suppliers SET name = ?, address = ?, email = ?, phone = ?, website = ?, updatedAt = ? WHERE id = ?`,
        [item.name, item.address || "", item.email || "", item.phone || "", item.website || "", new Date().toISOString(), existing.id]);
    } else {
      run(`INSERT INTO suppliers (id, name, address, email, phone, website, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [item.id, item.name, item.address || "", item.email || "", item.phone || "", item.website || "", new Date().toISOString(), new Date().toISOString()]);
    }
  });
}

function seedIfEmpty() {
  syncSuppliersFromMasterData();

  cleanupDemoCustomerData();
  syncProductCatalog();
}

export function syncProductCatalog() {
  const products = loadAllProducts();
  let inserted = 0;
  let updated = 0;

  const now = new Date().toISOString();
  products.forEach((product: any) => {
    const sku = String(product.sku || "").trim();
    const existing = sku ? get("SELECT * FROM products WHERE sku = ?", [sku]) : null;
    const values = [
      sku,
      product.name || product.title || "",
      product.description || "",
      product.category || product.categoryName || "",
      product.supplier || "",
      product.unit || "Stück",
      normalizeNumber(product.price),
      normalizeNumber(product.cost || product.price * 0.74),
      product.productUrl || product.url || "",
      now,
      now
    ];

    if (existing) {
      run(`UPDATE products SET sku = ?, name = ?, description = ?, category = ?, supplier = ?, unit = ?, price = ?, cost = ?, productUrl = ?, updatedAt = ? WHERE id = ?`, [...values.slice(0, 10), existing.id]);
      updated += 1;
    } else {
      run(`INSERT INTO products (sku, name, description, category, supplier, unit, price, cost, productUrl, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, values);
      inserted += 1;
    }
  });

  return { total: products.length, inserted, updated };
}

function buildQuery(sql: string, filters: Record<string, any>) {
  const where: string[] = [];
  const params: any[] = [];

  if (filters.supplier) {
    where.push("supplier LIKE ?");
    params.push(`%${filters.supplier}%`);
  }
  if (filters.q) {
    where.push("(name LIKE ? OR description LIKE ? OR sku LIKE ? OR category LIKE ?)");
    params.push(`%${filters.q}%`, `%${filters.q}%`, `%${filters.q}%`, `%${filters.q}%`);
  }
  if (filters.category) {
    where.push("category LIKE ?");
    params.push(`%${filters.category}%`);
  }
  if (filters.minPrice !== undefined) {
    where.push("price >= ?");
    params.push(normalizeNumber(filters.minPrice));
  }
  if (filters.maxPrice !== undefined) {
    where.push("price <= ?");
    params.push(normalizeNumber(filters.maxPrice));
  }

  return {
    sql: where.length ? `${sql} WHERE ${where.join(" AND ")}` : sql,
    params
  };
}

function createRecord(table: string, payload: Record<string, any>, columns: string[]) {
  const now = new Date().toISOString();
  const data = columns.reduce((acc, column) => ({ ...acc, [column]: payload[column] ?? null }), {} as any);
  const keys = [...columns, "createdAt", "updatedAt"];
  const values = [...columns.map(column => data[column]), now, now];
  const placeholders = keys.map(() => "?").join(", ");
  const result = run(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${placeholders})`, values);
  return get(`SELECT * FROM ${table} WHERE id = ?`, [result.lastInsertRowid]);
}

function updateRecord(table: string, id: number, payload: Record<string, any>) {
  const columns = Object.keys(payload).filter(key => key !== "id" && key !== "createdAt");
  if (!columns.length) return null;
  const updates = columns.map(key => `${key} = ?`).join(", ");
  const values = columns.map(key => payload[key]);
  values.push(new Date().toISOString(), id);
  run(`UPDATE ${table} SET ${updates}, updatedAt = ? WHERE id = ?`, values);
  return get(`SELECT * FROM ${table} WHERE id = ?`, [id]);
}

createTables();
seedIfEmpty();

export function getCustomers() {
  return all("SELECT * FROM customers ORDER BY name");
}

export function getCustomerById(id: number) {
  return get("SELECT * FROM customers WHERE id = ?", [id]);
}

export function saveCustomer(payload: any) {
  return createRecord("customers", payload, ["name", "address", "email", "phone", "notes"]);
}

export function updateCustomer(id: number, payload: any) {
  return updateRecord("customers", id, payload);
}

export function getCustomerHistory(id: number) {
  return {
    requests: all("SELECT * FROM requests WHERE customerId = ? ORDER BY createdAt DESC", [id]),
    projects: all("SELECT * FROM projects WHERE customerId = ? ORDER BY createdAt DESC", [id]),
    offers: all("SELECT * FROM offers WHERE customerId = ? ORDER BY createdAt DESC", [id]),
    orders: all("SELECT * FROM orders WHERE customerId = ? ORDER BY createdAt DESC", [id]),
    invoices: all("SELECT * FROM invoices WHERE customerId = ? ORDER BY createdAt DESC", [id])
  };
}

export function getSuppliers() {
  return all("SELECT * FROM suppliers ORDER BY name");
}

export function getSupplierById(id: number) {
  return get("SELECT * FROM suppliers WHERE id = ?", [id]);
}

export function saveSupplier(payload: any) {
  return createRecord("suppliers", payload, ["name", "address", "email", "phone", "website", "notes"]);
}

export function updateSupplier(id: number, payload: any) {
  return updateRecord("suppliers", id, payload);
}

export function getSupplierHistory(id: number) {
  return {
    materialOrders: all("SELECT * FROM material_orders WHERE supplierId = ? ORDER BY createdAt DESC", [id]),
    deliveries: all("SELECT * FROM deliveries WHERE supplierId = ? ORDER BY createdAt DESC", [id])
  };
}

export function getProducts(filters: any = {}) {
  const { sql, params } = buildQuery("SELECT * FROM products", filters);
  return all(sql, params);
}

export function getProductById(id: number) {
  return get("SELECT * FROM products WHERE id = ?", [id]);
}

export function createRequest(payload: any) {
  return createRecord("requests", payload, ["customerId", "description", "budget", "status"]);
}

export function getRequests() {
  return all("SELECT * FROM requests ORDER BY createdAt DESC");
}

export function createProject(payload: any) {
  payload.estimateTotal = normalizeNumber(payload.estimateTotal);
  payload.lineItems = toJson(payload.lineItems || []);
  return createRecord("projects", payload, ["requestId", "customerId", "projectName", "description", "durationDays", "status", "estimateTotal", "lineItems"]);
}

export function getProjects() {
  return all("SELECT * FROM projects ORDER BY createdAt DESC");
}

export function createOffer(payload: any) {
  payload.total = normalizeNumber(payload.total);
  payload.lineItems = toJson(payload.lineItems || []);
  return createRecord("offers", payload, ["projectId", "customerId", "status", "total", "lineItems"]);
}

export function getOffers() {
  return all("SELECT * FROM offers ORDER BY createdAt DESC");
}

export function getOfferById(id: number) {
  return get("SELECT * FROM offers WHERE id = ?", [id]);
}

export function createOrder(payload: any) {
  payload.total = normalizeNumber(payload.total);
  payload.lineItems = toJson(payload.lineItems || []);
  return createRecord("orders", payload, ["projectId", "offerId", "customerId", "status", "total", "lineItems"]);
}

export function getOrders() {
  return all("SELECT * FROM orders ORDER BY createdAt DESC");
}

export function createMaterialOrder(payload: any) {
  payload.quantity = normalizeNumber(payload.quantity);
  payload.unitPrice = normalizeNumber(payload.unitPrice);
  payload.totalPrice = normalizeNumber(payload.quantity) * normalizeNumber(payload.unitPrice);
  return createRecord("material_orders", payload, ["productId", "supplierId", "quantity", "unitPrice", "totalPrice", "deliveryDate", "status"]);
}

export function getMaterialOrders() {
  return all("SELECT * FROM material_orders ORDER BY createdAt DESC");
}

export function createDelivery(payload: any) {
  payload.quantity = normalizeNumber(payload.quantity);
  return createRecord("deliveries", payload, ["materialOrderId", "supplierId", "quantity", "location", "receivedDate"]);
}

export function getDeliveries() {
  return all("SELECT * FROM deliveries ORDER BY createdAt DESC");
}

export function createTour(payload: any) {
  const travelHours = normalizeNumber(payload.travelHours);
  const addresses = payload.addresses || [];
  const routeSummary = addresses.map((a: any) => `${a.customer}: ${a.address}`).join(" → ");
  payload.addresses = toJson(addresses);
  payload.travelCost = travelHours * 0.72;
  payload.routeSummary = routeSummary;
  return createRecord("tours", payload, ["orderId", "employee", "date", "startTime", "endTime", "addresses", "travelHours", "travelCost", "routeSummary"]);
}

export function getTours() {
  return all("SELECT * FROM tours ORDER BY date DESC");
}

export function createTimesheet(payload: any) {
  payload.workHours = normalizeNumber(payload.workHours);
  payload.travelHours = normalizeNumber(payload.travelHours);
  payload.materialCost = normalizeNumber(payload.materialCost);
  payload.totalCost = payload.workHours * 45 + payload.travelHours * 0.72 * 60 + payload.materialCost;
  return createRecord("timesheets", payload, ["orderId", "employee", "date", "workHours", "travelHours", "materialCost", "description", "totalCost"]);
}

export function getTimesheets() {
  return all("SELECT * FROM timesheets ORDER BY date DESC");
}

export function createInvoice(payload: any) {
  const amount = normalizeNumber(payload.amount);
  const date = payload.date || new Date().toISOString().split("T")[0];
  const term = Number(payload.paymentTerm) || 14;
  const dueDate = new Date(new Date(date).getTime() + term * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
  const status = payload.status || "Offen";
  const reminderLevel = payload.reminderLevel || 0;
  payload.paymentTerm = term;
  payload.dueDate = dueDate;
  payload.status = status;
  payload.amount = amount;
  payload.reminderLevel = reminderLevel;
  return createRecord("invoices", payload, ["orderId", "customerId", "invoiceNumber", "date", "paymentTerm", "dueDate", "status", "amount", "reminderLevel"]);
}

export function createFeedback(payload: any) {
  payload.page = payload.page || "Unbekannte Seite";
  payload.subject = payload.subject || "Feedback";
  payload.message = payload.message || "";
  payload.createdAt = new Date().toISOString();
  return createRecord("feedback", payload, ["page", "subject", "message", "createdAt"]);
}

export function getFeedback() {
  return all("SELECT * FROM feedback ORDER BY createdAt DESC");
}

export function getInvoices(filters: any = {}) {
  if (filters.overdue) {
    const now = new Date().toISOString().split("T")[0];
    return all("SELECT * FROM invoices WHERE status = 'Offen' AND dueDate < ? ORDER BY dueDate ASC", [now]);
  }
  return all("SELECT * FROM invoices ORDER BY dueDate DESC");
}

export function updateInvoiceStatus(id: number, status: string, reminderLevel?: number) {
  const invoice: any = get("SELECT * FROM invoices WHERE id = ?", [id]);
  if (!invoice) return null;
  return updateRecord("invoices", id, { status, reminderLevel: reminderLevel ?? invoice.reminderLevel });
}

export function getPaymentReminders() {
  const now = new Date().toISOString().split("T")[0];
  return all(`SELECT *, julianday(?) - julianday(dueDate) AS overdueDays FROM invoices WHERE status = 'Offen' AND dueDate < ? ORDER BY dueDate ASC`, [now, now])
    .map((invoice: any) => ({
      ...invoice,
      overdueDays: Math.max(0, Math.round(invoice.overdueDays)),
      reminderText: invoice.overdueDays >= 30
        ? "Letzte Mahnung"
        : invoice.overdueDays >= 14
          ? "Zweite Mahnung"
          : "Erste Mahnung"
    }));
}

export function getOrderById(id: number) {
  return get("SELECT * FROM orders WHERE id = ?", [id]);
}

export function getInvoiceById(id: number) {
  return get("SELECT * FROM invoices WHERE id = ?", [id]);
}

export function getDeliveryById(id: number) {
  return get("SELECT * FROM deliveries WHERE id = ?", [id]);
}

export function getProjectById(id: number) {
  return get("SELECT * FROM projects WHERE id = ?", [id]);
}

export function getRequestById(id: number) {
  return get("SELECT * FROM requests WHERE id = ?", [id]);
}

export function getOrderCountForCustomer(id: number) {
  const result: any = get("SELECT COUNT(*) AS count FROM orders WHERE customerId = ?", [id]);
  return result?.count || 0;
}

export function getMaterialCostsForProject(projectId: number) {
  const project: any = getProjectById(projectId);
  const items = parseJson(project?.lineItems || "[]");
  return items.reduce((sum: number, item: any) => sum + normalizeNumber(item.price) * normalizeNumber(item.quantity), 0);
}

export default {
  getCustomers,
  getCustomerById,
  saveCustomer,
  updateCustomer,
  getCustomerHistory,
  getSuppliers,
  getSupplierById,
  saveSupplier,
  updateSupplier,
  getSupplierHistory,
  getProducts,
  getProductById,
  syncProductCatalog,
  createRequest,
  getRequests,
  createProject,
  getProjects,
  createOffer,
  getOffers,
  getOfferById,
  createOrder,
  getOrders,
  createMaterialOrder,
  getMaterialOrders,
  createDelivery,
  getDeliveries,
  createTour,
  getTours,
  createTimesheet,
  getTimesheets,
  createInvoice,
  getFeedback,
  createFeedback,
  getInvoices,
  updateInvoiceStatus,
  getPaymentReminders,
  getOrderById,
  getInvoiceById,
  getDeliveryById,
  getProjectById,
  getRequestById,
  getMaterialCostsForProject
};
