import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { requireProfile } from "../middleware/requireProfile.js";
import { listEvents, createEvent, deleteEvent } from "../queries/event.js"

const router = Router();

// Anyone can view events
router.get("/", async (_req, res) => {
  res.json({ events: await listEvents() });
});

// Logged-in users can create an event
router.post("/", requireAuth, requireProfile, async (req, res) => {
  const userId = res.locals.userId as string;

  const { title, date, lat, lng, description, tags } = req.body ?? {};
  const cleanTitle = typeof title === "string" ? title.trim().slice(0, 100) : "";
  const validDate = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const validCoords =
    typeof lat === "number" && typeof lng === "number" &&
    Math.abs(lat) <= 90 && Math.abs(lng) <= 180;

  if (!cleanTitle || !validDate || !validCoords) {
    return res.status(400).json({ error: "Invalid event." });
  }

  const cleanTags = Array.isArray(tags)
    ? tags.filter((t): t is string => typeof t === "string").map((t) => t.trim().slice(0, 30)).filter(Boolean).slice(0, 10)
    : [];

  const event = await createEvent(
    {
      title: cleanTitle,
      date,
      lat,
      lng,
      description: typeof description === "string" ? description.slice(0, 500) : "",
      tags: cleanTags,
    },
    userId 
  );
  res.status(201).json({ event });
});

// Only the creator can delete their event
router.delete("/:id", requireAuth, async (req, res) => {
  if (typeof req.params.id !== "string") {
    return res.status(400).json({ error: "Invalid event ID" });
  }
  const ok = await deleteEvent(req.params.id, res.locals.userId);
  if (!ok) return res.status(404).json({ error: "Not found or not yours" });
  res.status(204).send();
});

export default router;