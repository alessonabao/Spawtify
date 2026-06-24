import express from "express";
import { generateUploadURL } from "../scripts/s3.js";

/**
 * routes/api-s3.js - Route handler for AWS S3 pre-signed upload URLs.
 *
 * Responsibilities:
 * - GET  /   → Generates and returns a pre-signed S3 URL that the frontend
 *              can use to upload an image file directly to S3.
 *              The URL expires after 60 seconds.
 *
 * Upload flow:
 * 1. Frontend calls GET /api/s3 to receive a temporary upload URL
 * 2. Frontend uploads the image directly to S3 using that URL
 * 3. Image data never passes through the Express server
 *
 * Connects to:
 * - scripts/s3.js → generateUploadURL() function
 */

const router = express.Router();

router.use(express.static("front"));

router.get("/", async (req, res) => {
  const url = await generateUploadURL();
  res.send({ url });
});

export default router;
