import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (req, res) => {
  const products = db.getProducts({
    supplier: req.query.supplier,
    q: req.query.q,
    category: req.query.category,
    minPrice: req.query.minPrice,
    maxPrice: req.query.maxPrice
  });
  res.json(products);
});

router.get("/:id", (req, res) => {
  const product = db.getProductById(Number(req.params.id));
  if (!product) return res.status(404).json({ error: "Produkt nicht gefunden" });
  res.json(product);
});

export default router;
