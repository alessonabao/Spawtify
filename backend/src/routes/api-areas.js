import express from "express";
const router = express.Router();
import { Areas } from "../data/DB_schemas.js";

//All requests are made to the /api/areas

//Get all the info
router.get("/", async (req, res) => {
  const areas = await Areas.find({});
  return res.json(areas.length <= 0 ? {message: "There are no areas"} : areas);
});

//Get an specific area, based on its id
router.get("/:id", async (req, res) => {
  const area = await Areas.findById(req.params.id);
  if (!area) return res.status(404).send("area not found");

  return res.json(area);
});

export default router;