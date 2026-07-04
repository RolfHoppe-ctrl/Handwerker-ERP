import fs from "fs";
import path from "path";

const sourceDataDir = path.resolve(process.cwd(), "src/data/seed");
const distDataDir = path.resolve(__dirname, "../data/seed");
const productDataDir = fs.existsSync(sourceDataDir) ? sourceDataDir : distDataDir;

export interface CatalogSource {
  id: string;
  name: string;
  supplier: string;
  description: string;
  website?: string;
  file?: string;
  type?: "single" | "aggregate";
  favorite?: boolean;
}

const sources: CatalogSource[] = [
  {
    id: "cordes-graefe",
    name: "Cordes & Graefe",
    supplier: "Cordes & Graefe",
    description: "Cordes & Graefe Online-Shop für professionelle Bau- und Elektroprodukte.",
    website: "https://www.gconlineplus.de",
    file: "products-cordes-graefe.json",
    type: "single"
  },
  {
    id: "bauhaus",
    name: "Bauhaus",
    supplier: "Bauhaus",
    description: "Bauhaus Baumarkt Produktkatalog für Handwerk und Baustelle.",
    website: "https://www.bauhaus.info",
    file: "products-bauhaus.json",
    type: "single"
  },
  {
    id: "hornbach",
    name: "Hornbach",
    supplier: "Hornbach",
    description: "Hornbach Baumarkt Produktkatalog für Profi- und Privatkunden.",
    website: "https://www.hornbach.de",
    file: "products-hornbach.json",
    type: "single"
  },
  {
    id: "toom",
    name: "Toom",
    supplier: "Toom",
    description: "Toom ist Rolfs Lieblings-Baumarkt und bietet ein großes Sortiment für Handwerk und Garten.",
    website: "https://www.toom.de",
    file: "products-toom.json",
    type: "single",
    favorite: true
  },
  {
    id: "heim-garten",
    name: "Heim & Garten",
    supplier: "Heim & Garten",
    description: "Heim & Garten Produktdaten aus dem lokalen Sortiment für Garten und Haus.",
    website: "https://www.heimundgarten.de",
    file: "products-heim-garten.json",
    type: "single"
  },
  {
    id: "obi",
    name: "OBI",
    supplier: "OBI",
    description: "OBI Baumarkt Produktdaten für Bau- und Elektromaterial.",
    website: "https://www.obi.de",
    file: "products-obi.json",
    type: "single"
  },
  {
    id: "baumaerkte",
    name: "Baumärkte",
    supplier: "Baumärkte",
    description: "Aggregierter Katalog aus bekannten Baumärkten wie Bauhaus, Hornbach, Toom und OBI.",
    type: "aggregate"
  }
];

function readJsonFile(fileName: string) {
  if (!fileName) return [];
  const filePath = path.resolve(productDataDir, fileName);
  if (!fs.existsSync(filePath)) return [];
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  } catch {
    return [];
  }
}

function annotateProducts(products: any[], source: CatalogSource) {
  return products.map(product => ({
    source: source.id,
    sourceName: source.name,
    supplier: product.supplier || source.supplier,
    supplierUrl: product.supplierUrl || product.url || product.productUrl || "",
    ...product
  }));
}

export function listSources() {
  return sources.map(source => ({
    id: source.id,
    name: source.name,
    supplier: source.supplier,
    description: source.description,
    website: source.website,
    type: source.type,
    favorite: source.favorite || false
  }));
}

export function loadProductsFromSource(sourceId: string): any[] {
  const source = sources.find(item => item.id === sourceId);
  if (!source) return [];

  if (source.type === "aggregate") {
    const aggregated: any[] = sources
      .filter(item => item.type === "single" && item.id !== "cordes-graefe")
      .flatMap(item => loadProductsFromSource(item.id));
    return aggregated;
  }

  return annotateProducts(readJsonFile(source.file || ""), source);
}

export function loadAllProducts(): any[] {
  return sources
    .filter(source => source.type === "single")
    .flatMap(source => loadProductsFromSource(source.id));
}

export function loadProductsBySupplierName(supplierName: string) {
  const normalized = String(supplierName || "").trim().toLowerCase();
  if (!normalized) return loadAllProducts();

  if (normalized === "baumaerkte") {
    return loadProductsFromSource("baumaerkte");
  }

  const source = sources.find(item => item.id === normalized || item.supplier.toLowerCase() === normalized);
  if (source) return loadProductsFromSource(source.id);

  return loadAllProducts().filter(product => String(product.supplier || "").toLowerCase().includes(normalized));
}

export function findSourceBySupplier(supplierName: string) {
  const normalized = String(supplierName || "").trim().toLowerCase();
  return sources.find(source => source.id.toLowerCase() === normalized || source.supplier.toLowerCase() === normalized);
}
