import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (_, res) => {
  res.json(db.getMaterialOrders());
});

router.post("/", (req, res) => {
  const order = db.createMaterialOrder(req.body);
  res.status(201).json(order);
});

export default router;
