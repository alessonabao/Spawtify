import express from "express";

/**
 * routes/api.js - Central API router for the Spawtify backend.
 *
 * Responsibilities:
 * - Acts as the single entry point for all /api/* routes
 * - Delegates each resource to its own dedicated route file
 *
 * Route map:
 * - GET  /api/            → health check message
 * - /api/users/*          → routes/api-users.js
 * - /api/animals/*        → routes/api-animals.js
 * - /api/spots/*          → routes/api-spots.js
 * - /api/areas/*          → routes/api-areas.js
 * - /api/s3/*             → routes/api-s3.js
 *
 * Connects to:
 * - routes/api-users.js
 * - routes/api-animals.js
 * - routes/api-spots.js
 * - routes/api-areas.js
 * - routes/api-s3.js
 */

//Using the express router to better divide our backend
const router = express.Router();

router.get("/", (req, res) => {
  return res.json({
    message:
      "You are entering our project api, navigate to api/users or api/animals or api/spots or api/areas"
  });
});

//Linking route /users to project /api
import userRoutes from "./api-users.js";
router.use("/users", userRoutes);

//Linking route /animals to project /api
import animalRoutes from "./api-animals.js";
router.use("/animals", animalRoutes);

//Linking route /spots to project /api
import spotRoutes from "./api-spots.js";
router.use("/spots", spotRoutes);

//Linking route /areas to project /api
import areaRoutes from "./api-areas.js";
router.use("/areas", areaRoutes);

import s3Routes from "./api-s3.js";
router.use("/s3", s3Routes);

export default router;
