import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (_, res) => {
  res.json(db.getTours());
});

router.post("/", (req, res) => {
  const tour = db.createTour(req.body);
  res.status(201).json(tour);
});

export default router;
