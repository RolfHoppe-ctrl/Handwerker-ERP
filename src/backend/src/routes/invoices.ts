import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (req, res) => {
  const invoices = db.getInvoices({ overdue: req.query.overdue });
  res.json(invoices);
});

router.get("/:id", (req, res) => {
  const invoice = db.getInvoiceById(Number(req.params.id));
  if (!invoice) return res.status(404).json({ error: "Rechnung nicht gefunden" });
  res.json(invoice);
});

router.post("/", (req, res) => {
  const invoice = db.createInvoice(req.body);
  res.status(201).json(invoice);
});

router.put("/:id/status", (req, res) => {
  const { status, reminderLevel } = req.body;
  const invoice = db.updateInvoiceStatus(Number(req.params.id), status, reminderLevel);
  if (!invoice) return res.status(404).json({ error: "Rechnung nicht gefunden" });
  res.json(invoice);
});

export default router;
