import { Router } from "express";
import { readMasterData, updateMasterData } from "../services/dataService";

const router = Router();

router.get("/:category", (req, res) => {
  const category = req.params.category;
  const data = readMasterData(category);
  if (!data) {
    return res.status(404).json({ error: "Kategorie nicht gefunden" });
  }
  res.json(data);
});

router.put("/:category/:id", (req, res) => {
  const category = req.params.category;
  const id = req.params.id;
  const updated = updateMasterData(category, id, req.body);
  if (!updated) {
    return res.status(404).json({ error: "Eintrag nicht gefunden" });
  }
  res.json(updated);
});

export default router;
