import { Router } from "express";
import { stock, receiveStock } from "../services/dataService";

const router = Router();

router.get("/", (_, res) => {
  res.json(stock);
});

router.post("/receive", (req, res) => {
  const entry = receiveStock(req.body);
  res.status(201).json(entry);
});

export default router;
