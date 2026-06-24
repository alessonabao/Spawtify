import express from "express";
const router = express.Router();
import { Spots } from "../data/DB_schemas.js";

/**
 * routes/api-spots.js - Route handler for animal sighting (spawt) operations.
 *
 * Responsibilities:
 * - GET  /       → Retrieve all spots reported in the last 6 months
 * - GET  /:id    → Retrieve a specific spot by its MongoDB ObjectId
 * - PUT  /:id    → Confirm a spot (increments confirmed counter, updates timestamp
 *                  and user_id; prevents a user from confirming their own spot)
 * - POST /       → Create a new spot (sighting) record
 *
 * Connects to:
 * - data/DB_schemas.js → Spots model (direct Mongoose queries, no DAO layer)
 */

const sixMonthsAgo = new Date();
sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

// Get all spots from the last 6 months
router.get("/", async (req, res) => {
  try {
    const spots = await Spots.find({
      time: { $gte: sixMonthsAgo }
    });

    return res.json(spots.length === 0 ? { message: "No spots in the last 6 months!" } : spots);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error! Cannot find available spots." });
  }
});

// Get a specific spot by ID
router.get("/:id", async (req, res) => {
  try {
    const spot = await Spots.findById(req.params.id);

    if (!spot) {
      return res.status(404).json({ message: "Spot not found." });
    }

    return res.json(spot);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error. Failed to fetch the spawt." });
  }
});

// Confirm a spot with verification
router.put("/:id", async (req, res) => {
  try {
    const spot = await Spots.findById(req.params.id);

    if (!spot) {
      return res.status(404).json({ message: "Oops... Spawt not found." });
    }

    // Prevent same user from confirming their own spot
    if (spot.user_id.toString() === req.body.confirmInfo.userinfo) {
      return res
        .status(403)
        .json({ message: "You confirmed/spawtted that spaw last time, try again later!" });
    }

    const update = {
      $inc: { confirmed: 1 },
      $set: {
        time: req.body.confirmInfo.time,
        user_id: req.body.confirmInfo.userinfo
      }
    };

    await Spots.findByIdAndUpdate(req.params.id, update, { new: true });

    const updatedSpots = await Spots.find({
      time: { $gte: sixMonthsAgo }
    });

    return res.status(200).json({ message: "Spawt confirmed successfully.", spots: updatedSpots });
  } catch (error) {
    console.error("Error confirming spot:", error);
    return res.status(500).json({ message: "Server error. Failed to confirm spawt." });
  }
});

// Add a new spot
router.post("/", async (req, res) => {
  try {
    const newSpot = req.body.newSpot;

    const spot = new Spots(newSpot);
    await spot.save();

    return res.status(201).json({ message: "Spawt saved successfully." });
  } catch (error) {
    console.error("Failed to save spot:", error);
    return res.status(500).json({ message: "Internal server error. Cannot add the new spawt." });
  }
});

export default router;
