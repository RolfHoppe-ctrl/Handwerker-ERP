import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (_, res) => {
  res.json(db.getSuppliers());
});

router.get("/:id", (req, res) => {
  const supplier = db.getSupplierById(Number(req.params.id));
  if (!supplier) {
    return res.status(404).json({ error: "Lieferant nicht gefunden" });
  }
  res.json(supplier);
});

router.get("/:id/history", (req, res) => {
  const supplier = db.getSupplierById(Number(req.params.id));
  if (!supplier) {
    return res.status(404).json({ error: "Lieferant nicht gefunden" });
  }
  res.json(db.getSupplierHistory(Number(req.params.id)));
});

router.post("/", (req, res) => {
  const supplier = db.saveSupplier(req.body);
  res.status(201).json(supplier);
});

router.put("/:id", (req, res) => {
  const updated = db.updateSupplier(Number(req.params.id), req.body);
  if (!updated) return res.status(404).json({ error: "Lieferant nicht gefunden" });
  res.json(updated);
});

export default router;
