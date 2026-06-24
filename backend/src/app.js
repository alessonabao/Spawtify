// Configure environment variables

import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import mongoose from "mongoose";

/**
 * app.js - Main entry point for the Spawtify backend server.
 *
 * Responsibilities:
 * - Loads environment variables from .env (DB credentials, port, JWT secret, frontend URL)
 * - Creates and configures the Express application
 * - Enables CORS to allow requests from the frontend (VITE_SPAWTIFY_URL)
 * - Serves static files from the /uploads directory
 * - Mounts all API routes under /api via routes/api.js
 * - Connects to MongoDB Atlas before starting the server
 *
 * Connects to:
 * - routes/api.js         → all /api/* routes are delegated here
 * - data/DB_schemas.js    → indirectly, via the route handlers
 * - .env                  → DB_USER, DB_PASSWORD, PORT, VITE_SPAWTIFY_URL
 */

// Sets our port to the PORT environment variable, or 3000 by default if the env is not configured.
const port = process.env.PORT ?? 3000;

const { DB_USER, DB_PASSWORD } = process.env;
const DB_NAME = "test-spawtify";

console.log(DB_USER);
console.log(DB_PASSWORD);

// Connect to the database
const db = `mongodb+srv://${DB_USER}:${DB_PASSWORD}@spawtify.yu6g2tq.mongodb.net/${DB_NAME}?retryWrites=true&w=majority&appName=Spawtify`;

// Creates the express server
const app = express();
// Allows the Cross Origin Resource Sharing (CORS) so we can connect frontend and backend
app.use(
  cors({
    origin: process.env.VITE_SPAWTIFY_URL, // Specify your frontend origin
    credentials: true // Allow credentials
  })
);
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Defining our routes (/)
app.get("/", (req, res) => {
  return res.json({ message: "Welcome to Spawtify API" });
});

// Setting our routes to go to the routers/api.js
import apiRoutes from "./routes/api.js";
app.use("/api", apiRoutes);

// Connect to the database
await mongoose.connect(db);
console.log("DB Connected");

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

// added for testing
export default app;
