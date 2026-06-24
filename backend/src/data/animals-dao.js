//CRUD functions to createAnimal, retrieveAnimal, retrieveAnimalById, retrieveAnimalByOwner, retrieveAnimalByColour, retrieveAnimalByBreed, retrieveAnimalBySpecies, retrieveAnimalBySpecies, updateAnimal, deleteAnimal,

import { Animals } from "./DB_schemas.js";
import mongoose from "mongoose";

/**
 * data/animals-dao.js - Data Access Object (DAO) for the Animals collection.
 *
 * Provides a dedicated layer for all Animals database operations,
 * keeping query logic out of the route handlers.
 *
 * Exported functions:
 * - createAnimal(animalData)           → Insert a new animal document
 * - retrieveAnimals()                  → Fetch all animals
 * - retrieveAnimalById(id)             → Fetch a single animal by ObjectId
 * - retrieveAnimalsByOwner(ownerId)    → Fetch all animals belonging to an owner
 * - retrieveAnimalsByColour(colour)    → Fetch animals matching a colour (case-insensitive)
 * - retrieveAnimalsByBreed(breed)      → Fetch animals matching a breed (case-insensitive)
 * - retrieveAnimalsBySpecies(species)  → Fetch animals matching a species (case-insensitive)
 * - updateAnimal(id, updateData)       → Update an animal by ObjectId
 * - deleteAnimal(id)                   → Delete an animal by ObjectId
 *
 * Note: retrieveAnimalsByOwner, ByColour, ByBreed, and BySpecies are defined
 * here but not currently wired up to any route in api-animals.js.
 *
 * Connects to:
 * - data/DB_schemas.js    → Animals model
 * - routes/api-animals.js → consumes the exported functions above
 */

/**
 * Create a new animal in the database
 * @param {Object} animalData - The animal data to create
 * @returns {Promise<Object>} - The created animal
 */
export async function createAnimal(animalData) {
  try {
    console.log("Creating animal with data:", animalData);

    // Convert userName to ObjectId if it's a string
    if (animalData.userName && typeof animalData.userName === "string") {
      try {
        animalData.userName = new mongoose.Types.ObjectId(animalData.userName);
      } catch (error) {
        throw new Error(`Invalid userName format: ${error.message}`);
      }
    }

    // Convert owner to ObjectId if it's a string
    if (animalData.owner && typeof animalData.owner === "string") {
      try {
        animalData.owner = new mongoose.Types.ObjectId(animalData.owner);
      } catch (error) {
        throw new Error(`Invalid owner format: ${error.message}`);
      }
    }

    // Convert roaming_area to ObjectId if it's a string
    const newAnimal = new Animals(animalData);
    await newAnimal.save();
    return newAnimal;
  } catch (error) {
    console.error("Error creating animal:", error);
    throw new Error(`Error creating animal: ${error.message}`);
  }
}

/**
 * Retrieve all animals from the database
 * @returns {Promise<Array>} - Array of animals
 */
export async function retrieveAnimals() {
  try {
    const animals = await Animals.find({});
    return animals;
  } catch (error) {
    throw new Error(`Error retrieving animals: ${error.message}`);
  }
}

/**
 * Retrieve a specific animal by its ID
 * @param {string} id - The ID of the animal to retrieve
 * @returns {Promise<Object>} - The animal object
 */
export async function retrieveAnimalById(id) {
  try {
    const animal = await Animals.findById(id);
    if (!animal) {
      throw new Error("Animal not found");
    }
    return animal;
  } catch (error) {
    throw new Error(`Error retrieving animal: ${error.message}`);
  }
}

/**
 * Retrieve animals by owner ID
 * @param {string} ownerId - The ID of the owner
 * @returns {Promise<Array>} - Array of animals owned by the specified owner
 */
export async function retrieveAnimalsByOwner(ownerId) {
  try {
    const animals = await Animals.find({ owner: ownerId });
    return animals;
  } catch (error) {
    throw new Error(`Error retrieving animals by owner: ${error.message}`);
  }
}

/**
 * Retrieve animals by colour
 * @param {string} colour - The colour to search for
 * @returns {Promise<Array>} - Array of animals with the specified colour
 */
export async function retrieveAnimalsByColour(colour) {
  try {
    const animals = await Animals.find({ colour: { $regex: new RegExp(colour, "i") } });
    return animals;
  } catch (error) {
    throw new Error(`Error retrieving animals by colour: ${error.message}`);
  }
}

/**
 * Retrieve animals by breed
 * @param {string} breed - The breed to search for
 * @returns {Promise<Array>} - Array of animals with the specified breed
 */
export async function retrieveAnimalsByBreed(breed) {
  try {
    const animals = await Animals.find({ breed: { $regex: new RegExp(breed, "i") } });
    return animals;
  } catch (error) {
    throw new Error(`Error retrieving animals by breed: ${error.message}`);
  }
}

/**
 * Retrieve animals by species
 * @param {string} species - The species to search for
 * @returns {Promise<Array>} - Array of animals with the specified species
 */
export async function retrieveAnimalsBySpecies(species) {
  try {
    const animals = await Animals.find({ species: { $regex: new RegExp(species, "i") } });
    return animals;
  } catch (error) {
    throw new Error(`Error retrieving animals by species: ${error.message}`);
  }
}

/**
 * Update an existing animal
 * @param {string} id - The ID of the animal to update
 * @param {Object} updateData - The data to update
 * @returns {Promise<Object>} - The updated animal
 */
export async function updateAnimal(id, updateData) {
  try {
    console.log("Updating animal with data:", updateData);

    // Convert userName to ObjectId if it's a string
    if (updateData.userName && typeof updateData.userName === "string") {
      try {
        updateData.userName = new mongoose.Types.ObjectId(updateData.userName);
      } catch (error) {
        throw new Error(`Invalid userName format: ${error.message}`);
      }
    }

    // Convert owner to ObjectId if it's a string
    if (updateData.owner && typeof updateData.owner === "string") {
      try {
        updateData.owner = new mongoose.Types.ObjectId(updateData.owner);
      } catch (error) {
        throw new Error(`Invalid owner format: ${error.message}`);
      }
    }

    const updatedAnimal = await Animals.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    });

    if (!updatedAnimal) {
      throw new Error("Animal not found");
    }

    return updatedAnimal;
  } catch (error) {
    console.error("Error updating animal:", error);
    throw new Error(`Error updating animal: ${error.message}`);
  }
}

/**
 * Delete an animal
 * @param {string} id - The ID of the animal to delete
 * @returns {Promise<Object>} - The deleted animal
 */
export async function deleteAnimal(id) {
  try {
    const deletedAnimal = await Animals.findByIdAndDelete(id);

    if (!deletedAnimal) {
      throw new Error("Animal not found");
    }

    return deletedAnimal;
  } catch (error) {
    throw new Error(`Error deleting animal: ${error.message}`);
  }
}
