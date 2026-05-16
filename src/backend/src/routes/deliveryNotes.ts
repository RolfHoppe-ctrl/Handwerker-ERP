import { Router } from "express";

const router = Router();
const deliveryNotes = [] as any[];

router.get("/", (_, res) => {
  res.json(deliveryNotes);
});

router.post("/", (req, res) => {
  const note = { id: deliveryNotes.length + 1, createdAt: new Date(), ...req.body };
  deliveryNotes.push(note);
  res.status(201).json(note);
});

export default router;
