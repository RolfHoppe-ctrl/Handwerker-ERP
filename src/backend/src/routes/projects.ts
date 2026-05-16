import { Router } from "express";
import db from "../services/dbService";

const router = Router();

router.get("/", (_, res) => {
  res.json(db.getProjects());
});

router.get("/:id", (req, res) => {
  const project = db.getProjectById(Number(req.params.id));
  if (!project) return res.status(404).json({ error: "Projekt nicht gefunden" });
  res.json(project);
});

router.post("/", (req, res) => {
  const project = db.createProject(req.body);
  res.status(201).json(project);
});

export default router;
