-- Datenbankschema für HandwerkerERP

CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  street TEXT,
  zip TEXT,
  city TEXT,
  email TEXT,
  phone TEXT
);

CREATE TABLE suppliers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  street TEXT,
  zip TEXT,
  city TEXT,
  email TEXT,
  phone TEXT
);

CREATE TABLE accounts (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  iban TEXT,
  bic TEXT
);

CREATE TABLE products (
  id TEXT PRIMARY KEY,
  supplier TEXT,
  name TEXT NOT NULL,
  unit TEXT,
  price REAL,
  category TEXT
);

CREATE TABLE stock (
  id INTEGER PRIMARY KEY,
  productId TEXT,
  quantity REAL,
  unit TEXT,
  location TEXT,
  receivedAt TEXT
);

CREATE TABLE invoices (
  id INTEGER PRIMARY KEY,
  customerId INTEGER,
  invoiceNumber TEXT,
  date TEXT,
  total REAL,
  status TEXT
);

CREATE TABLE delivery_notes (
  id INTEGER PRIMARY KEY,
  customerId INTEGER,
  noteNumber TEXT,
  date TEXT,
  status TEXT
);

CREATE TABLE tours (
  id TEXT PRIMARY KEY,
  employee TEXT,
  startAddress TEXT,
  startTime TEXT,
  endTime TEXT,
  travelMinutes INTEGER,
  durationMinutes INTEGER
);

CREATE TABLE timesheets (
  id INTEGER PRIMARY KEY,
  employee TEXT,
  date TEXT,
  workHours REAL,
  travelHours REAL,
  materialCost REAL,
  description TEXT
);
