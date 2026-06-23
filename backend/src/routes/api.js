import express from "express";

//Using the express router to better divide our backend
const router = express.Router();

router.get("/", (req, res) => {
  return res.json({ message: "You are entering our project api, navigate to api/users or api/animals or api/spots or api/areas"});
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