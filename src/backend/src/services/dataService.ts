import fs from "fs";
import path from "path";

const sourceDataDir = path.resolve(process.cwd(), "src/data/seed");
const distDataDir = path.resolve(__dirname, "../data/seed");
const productDataDir = fs.existsSync(sourceDataDir) ? sourceDataDir : distDataDir;
const masterDataPath = path.resolve(productDataDir, "master-data.json");

interface MasterData {
  [category: string]: any[];
}

let masterData: MasterData = loadMasterData();
const stock = [] as any[];

function loadMasterData(): MasterData {
  const raw = fs.readFileSync(masterDataPath, "utf-8");
  return JSON.parse(raw);
}

export function readMasterData(category: string) {
  return masterData[category] || null;
}

export function updateMasterData(category: string, id: string, changes: any) {
  const collection = masterData[category];
  if (!collection) return null;
  const index = collection.findIndex((item: any) => item.id.toString() === id.toString());
  if (index === -1) return null;
  collection[index] = { ...collection[index], ...changes };
  return collection[index];
}

export function readProductCatalog(supplier?: string) {
  const cordesGraefe = JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-cordes-graefe.json"), "utf-8"),
  );
  const bauhaus = JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-bauhaus.json"), "utf-8"),
  );
  const hornbach = JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-hornbach.json"), "utf-8"),
  );
  const toom = JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-toom.json"), "utf-8"),
  );
  const obi = JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-obi.json"), "utf-8"),
  );
  const heimGarten = JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-heim-garten.json"), "utf-8"),
  );
  const allProducts = [...cordesGraefe, ...bauhaus, ...hornbach, ...toom, ...obi, ...heimGarten];

  if (!supplier) return allProducts;
  return allProducts.filter((product: any) => product.supplier.toLowerCase().includes(supplier.toLowerCase()));
}

export function readCordesGraefeCatalog() {
  return JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-cordes-graefe.json"), "utf-8"),
  );
}

export function readBauhausCatalog() {
  return JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-bauhaus.json"), "utf-8"),
  );
}

export function readHornbachCatalog() {
  return JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-hornbach.json"), "utf-8"),
  );
}

export function readToomCatalog() {
  return JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-toom.json"), "utf-8"),
  );
}

export function readOBICatalog() {
  return JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-obi.json"), "utf-8"),
  );
}

export function readHeimGartenCatalog() {
  return JSON.parse(
    fs.readFileSync(path.resolve(productDataDir, "products-heim-garten.json"), "utf-8"),
  );
}

export function readSupplierList() {
  return readMasterData("suppliers");
}

export function readProductsBySupplierName(supplierName: string) {
  const allProducts = readProductCatalog();
  return allProducts.filter((product: any) =>
    product.supplier?.toLowerCase().includes(supplierName.toLowerCase()),
  );
}

export function receiveStock(entry: any) {
  const record = { id: stock.length + 1, receivedAt: new Date(), ...entry };
  stock.push(record);
  return record;
}

export { stock };
