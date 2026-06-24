import express from "express";

const router = express.Router();
import {
  createAnimal,
  retrieveAnimals,
  retrieveAnimalById,
  updateAnimal,
  deleteAnimal
} from "../data/animals-dao.js";

/**
 * routes/api-animals.js - Route handler for all animal-related operations.
 *
 * Responsibilities:
 * - GET    /          → Retrieve all animals
 * - GET    /:id       → Retrieve a specific animal by its MongoDB ObjectId
 * - POST   /          → Create a new animal record
 * - PUT    /:id       → Update an existing animal by its MongoDB ObjectId
 * - DELETE /:id       → Delete an animal by its MongoDB ObjectId
 *
 * All database logic is delegated to the DAO layer rather than
 * being written directly in this file.
 *
 * Connects to:
 * - data/animals-dao.js → all DB operations are handled there
 */

//All requests are made to the /api/animals

//Get all the info
router.get("/", async (req, res) => {
  try {
    const animals = await retrieveAnimals();
    return res.json(animals.length <= 0 ? { message: "There are no animals" } : animals);
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving animals", error: error.message });
  }
});

//Get an specific animal, based on its id
router.get("/:id", async (req, res) => {
  try {
    const animal = await retrieveAnimalById(req.params.id);
    return res.json(animal);
  } catch (error) {
    if (error.message === "Animal not found") {
      return res.status(404).json({ message: "Animal not found" });
    }
    return res.status(500).json({ message: "Error retrieving animal", error: error.message });
  }
});

//Create a new animal
router.post("/", async (req, res) => {
  try {
    const newAnimal = await createAnimal(req.body);
    return res.status(201).json(newAnimal);
  } catch (error) {
    return res.status(400).json({ message: "Error creating animal", error: error.message });
  }
});

//Update an existing animal
router.put("/:id", async (req, res) => {
  try {
    const updatedAnimal = await updateAnimal(req.params.id, req.body);
    return res.json(updatedAnimal);
  } catch (error) {
    if (error.message === "Animal not found") {
      return res.status(404).json({ message: "Animal not found" });
    }
    return res.status(400).json({ message: "Error updating animal", error: error.message });
  }
});

//Delete an animal
router.delete("/:id", async (req, res) => {
  try {
    await deleteAnimal(req.params.id);
    return res.json({ message: "Animal deleted successfully" });
  } catch (error) {
    if (error.message === "Animal not found") {
      return res.status(404).json({ message: "Animal not found" });
    }
    return res.status(400).json({ message: "Error deleting animal", error: error.message });
  }
});

export default router;
