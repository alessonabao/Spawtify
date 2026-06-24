import express from "express";
const router = express.Router();
import { Areas } from "../data/DB_schemas.js";

/**
 * routes/api-areas.js - Route handler for geographic area lookups.
 *
 * Responsibilities:
 * - GET  /       → Retrieve all areas
 * - GET  /:id    → Retrieve a specific area by its MongoDB ObjectId
 *
 * Note: These routes are read-only and have no error handling.
 * A database failure here will crash the route handler.
 *
 * Connects to:
 * - data/DB_schemas.js → Areas model (direct Mongoose queries, no DAO layer)
 */

// All requests are made to the /api/areas

// Get all the info
router.get("/", async (req, res) => {
  const areas = await Areas.find({});
  return res.json(areas.length <= 0 ? { message: "There are no areas" } : areas);
});

// Get an specific area, based on its id
router.get("/:id", async (req, res) => {
  const area = await Areas.findById(req.params.id);
  if (!area) return res.status(404).send("area not found");

  return res.json(area);
});

export default router;
