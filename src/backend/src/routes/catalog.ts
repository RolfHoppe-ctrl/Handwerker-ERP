import { Router } from "express";
import { readBaumaerkteCatalog, readCordesGraefeCatalog, readProductCatalog } from "../services/dataService";

const router = Router();
const defaultAddress = "27339 Riede - Felde";

function normalizeSupplierFilter(value: any) {
  if (!value) return undefined;
  const supplier = String(value).trim();
  if (!supplier) return undefined;
  const key = supplier.toLowerCase();
  if (key.includes("cordes")) return "Cordes & Graefe";
  if (key.includes("baumarkt")) return "BauMarkt Nord";
  return supplier;
}

function buildAvailability(product: any, address: string) {
  const supplier = String(product.supplier || "").toLowerCase();
  if (supplier.includes("cordes")) {
    return {
      availability: `Lieferbar nach ${address}`,
      pickup: "Abholung möglich in Bremen",
      deliveryEstimate: "2-4 Werktage"
    };
  }
  if (supplier.includes("baumarkt")) {
    return {
      availability: `Regional lieferbar / abholbar in 27339 Riede - Felde`,
      pickup: "Abholung vor Ort möglich",
      deliveryEstimate: "1-3 Werktage"
    };
  }
  return {
    availability: "Verfügbarkeit prüfen",
    pickup: "Bitte anfragen",
    deliveryEstimate: "Unbekannt"
  };
}

function annotateProduct(product: any, address: string) {
  return {
    ...product,
    ...buildAvailability(product, address)
  };
}

router.get("/", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const supplier = normalizeSupplierFilter(req.query.supplier);
  let products = readProductCatalog(supplier);
  const q = String(req.query.q || "").trim().toLowerCase();

  if (q) {
    products = products.filter((product: any) => {
      return [product.name, product.description, product.category, product.supplier, product.sku]
        .filter(Boolean)
        .some((value: any) => String(value).toLowerCase().includes(q));
    });
  }

  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/supplier/:supplierName", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const supplier = normalizeSupplierFilter(req.params.supplierName);
  const products = readProductCatalog(supplier);
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/cordes-graefe", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const products = readCordesGraefeCatalog();
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/baumaerkte", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const products = readBaumaerkteCatalog();
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

export default router;
