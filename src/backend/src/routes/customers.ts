import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (_, res) => {
  res.json(db.getCustomers());
});

router.get("/:id", (req, res) => {
  const customer = db.getCustomerById(Number(req.params.id));
  if (!customer) return res.status(404).json({ error: "Kunde nicht gefunden" });
  res.json(customer);
});

router.get("/:id/history", (req, res) => {
  const customer = db.getCustomerById(Number(req.params.id));
  if (!customer) return res.status(404).json({ error: "Kunde nicht gefunden" });
  res.json(db.getCustomerHistory(Number(req.params.id)));
});

router.post("/", (req, res) => {
  const customer = db.saveCustomer(req.body);
  res.status(201).json(customer);
});

router.put("/:id", (req, res) => {
  const updated = db.updateCustomer(Number(req.params.id), req.body);
  if (!updated) return res.status(404).json({ error: "Kunde nicht gefunden" });
  res.json(updated);
});

export default router;
