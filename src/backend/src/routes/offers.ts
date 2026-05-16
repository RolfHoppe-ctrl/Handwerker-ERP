import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (_, res) => {
  res.json(db.getOffers());
});

router.get("/:id", (req, res) => {
  const offer = db.getOfferById(Number(req.params.id));
  if (!offer) return res.status(404).json({ error: "Angebot nicht gefunden" });
  res.json(offer);
});

router.post("/", (req, res) => {
  const offer = db.createOffer(req.body);
  res.status(201).json(offer);
});

export default router;
