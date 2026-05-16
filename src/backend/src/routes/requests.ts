import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (_, res) => {
  res.json(db.getRequests());
});

router.post("/", (req, res) => {
  const request = db.createRequest(req.body);
  res.status(201).json(request);
});

export default router;
