import { Router } from "express";
import { createFeedback, getFeedback } from "../services/dbService";

const router = Router();

router.post("/", (req, res) => {
  try {
    const { page, subject, message } = req.body ?? {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Die Nachricht darf nicht leer sein." });
    }

    const feedback = createFeedback({
      page: typeof page === "string" && page.trim() ? page.trim() : "Portal",
      subject: typeof subject === "string" && subject.trim() ? subject.trim() : "Feedback",
      message: message.trim(),
      createdAt: new Date().toISOString()
    });

    return res.status(201).json(feedback);
  } catch (error) {
    console.error("Feedback speichern fehlgeschlagen:", error);
    return res.status(500).json({ error: "Fehler beim Speichern des Feedbacks." });
  }
});

router.get("/", (req, res) => {
  try {
    const feedback = getFeedback();
    return res.json(feedback);
  } catch (error) {
    console.error("Feedback laden fehlgeschlagen:", error);
    return res.status(500).json({ error: "Fehler beim Laden des Feedbacks." });
  }
});

export default router;
