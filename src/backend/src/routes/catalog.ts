import { Router } from "express";
import db from "../services/dbService";
import { listSources } from "../services/catalogSourceService";

const router = Router();
const defaultAddress = "27339 Riede - Felde";

function normalizeSupplierFilter(value: any) {
  if (!value) return undefined;
  const supplier = String(value).trim();
  if (!supplier) return undefined;
  const key = supplier.toLowerCase();
  if (key.includes("cordes")) return "Cordes & Graefe";
  if (key.includes("bauhaus")) return "Bauhaus";
  if (key.includes("hornbach")) return "Hornbach";
  if (key.includes("obi")) return "OBI";
  if (key.includes("toom")) return "Toom";
  if (key.includes("heim") || key.includes("garten")) return "Heim & Garten";
  if (key.includes("baum")) return "Baumärkte";
  return supplier;
}

function getProductsBySupplierKey(supplierKey: string) {
  if (!supplierKey) return db.getProducts({});

  if (supplierKey === "Baumärkte") {
    const suppliers = ["Bauhaus", "Hornbach", "Toom", "OBI"];
    return suppliers.flatMap(supplier => db.getProducts({ supplier }));
  }

  return db.getProducts({ supplier: supplierKey });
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
  if (supplier.includes("bauhaus") || supplier.includes("hornbach") || supplier.includes("toom")) {
    return {
      availability: `Regional lieferbar / abholbar in ${address}`,
      pickup: "Abholung vor Ort möglich",
      deliveryEstimate: "1-3 Werktage"
    };
  }
  if (supplier.includes("heim") || supplier.includes("garten")) {
    return {
      availability: `Sofort verfügbar in direkter Nähe zu ${address}`,
      pickup: "Abholung vor Ort in Riede möglich",
      deliveryEstimate: "1 Werktag"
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
    supplierUrl: product.supplierUrl || product.productUrl || product.url || "",
    ...buildAvailability(product, address)
  };
}

router.get("/", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const supplier = normalizeSupplierFilter(req.query.supplier) || "";
  const category = String(req.query.category || "").trim().toLowerCase();
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : undefined;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : undefined;
  const availability = String(req.query.availability || "").trim().toLowerCase();
  const q = String(req.query.q || "").trim();
  let products = getProductsBySupplierKey(supplier).filter((product: any) => {
    const matchCategory = category ? String(product.category || "").toLowerCase().includes(category) : true;
    const matchQ = q ? [product.name, product.description, product.sku, product.category].some(field => String(field || "").toLowerCase().includes(q)) : true;
    const matchMin = minPrice !== undefined ? Number(product.price || 0) >= minPrice : true;
    const matchMax = maxPrice !== undefined ? Number(product.price || 0) <= maxPrice : true;
    return matchCategory && matchQ && matchMin && matchMax;
  });

  const annotatedProducts = products.map((product: any) => annotateProduct(product, address));

  if (availability) {
    products = annotatedProducts.filter((product: any) => String(product.availability || "").toLowerCase().includes(availability));
    return res.json(products);
  }

  res.json(annotatedProducts);
});

router.post("/refresh", (_, res) => {
  const result = db.syncProductCatalog();
  res.json({ status: 'ok', refreshed: true, ...result });
});

router.get("/supplier/:supplierName", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const supplier = normalizeSupplierFilter(req.params.supplierName) || "";
  const products = getProductsBySupplierKey(supplier);
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/sources", (_, res) => {
  res.json(listSources());
});

router.get("/source/:sourceId", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const supplier = normalizeSupplierFilter(req.params.sourceId) || "";
  const products = getProductsBySupplierKey(supplier);
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/cordes-graefe", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const products = db.getProducts({ supplier: "Cordes & Graefe" });
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/bauhaus", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const products = db.getProducts({ supplier: "Bauhaus" });
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/hornbach", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const products = db.getProducts({ supplier: "Hornbach" });
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/obi", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const products = db.getProducts({ supplier: "OBI" });
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/toom", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const products = db.getProducts({ supplier: "Toom" });
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

router.get("/heim-garten", (req, res) => {
  const address = String(req.query.address || defaultAddress);
  const products = db.getProducts({ supplier: "Heim & Garten" });
  res.json(products.map((product: any) => annotateProduct(product, address)));
});

export default router;
