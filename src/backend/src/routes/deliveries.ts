import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (_, res) => {
  res.json(db.getDeliveries());
});

router.post("/", (req, res) => {
  const delivery = db.createDelivery(req.body);
  res.status(201).json(delivery);
});

export default router;
