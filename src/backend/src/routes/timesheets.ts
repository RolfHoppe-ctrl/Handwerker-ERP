import { Router } from "express";

const router = Router();
const timesheets = [] as any[];

router.get("/", (_, res) => {
  res.json(timesheets);
});

router.post("/", (req, res) => {
  const sheet = { id: timesheets.length + 1, createdAt: new Date(), ...req.body };
  timesheets.push(sheet);
  res.status(201).json(sheet);
});

export default router;
