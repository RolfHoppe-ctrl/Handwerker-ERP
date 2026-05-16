import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (_, res) => {
  res.json(db.getOrders());
});

router.get("/:id", (req, res) => {
  const order = db.getOrderById(Number(req.params.id));
  if (!order) return res.status(404).json({ error: "Auftrag nicht gefunden" });
  res.json(order);
});

router.post("/", (req, res) => {
  const order = db.createOrder(req.body);
  res.status(201).json(order);
});

export default router;
