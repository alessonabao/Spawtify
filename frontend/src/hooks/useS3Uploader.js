import axios from "axios";

/**
 * hooks/useS3Uploader.js - Custom hook for uploading images to AWS S3.
 *
 * Handles the two-step image upload process so components don't need
 * to manage it themselves.
 *
 * Exported function:
 * - uploadToS3(file)
 *     Step 1: Calls GET /api/s3 to receive a temporary pre-signed URL
 *             from the backend (expires in 60 seconds).
 *     Step 2: Uploads the file directly to S3 using that URL via a
 *             PUT request (image data never passes through the backend).
 *     Returns the clean image URL (without query string parameters)
 *     which can then be saved to the database.
 *
 * Connects to:
 * - backend routes/api-s3.js  → GET /api/s3 for the pre-signed URL
 * - AWS S3                    → direct PUT upload using the pre-signed URL
 */

export default function useS3Uploader() {
  const SPAWTIFY_API_URL = import.meta.env.VITE_SPAWTIFY_API_URL;

  async function uploadToS3(file) {
    if (!file) throw new Error("No file provided");

    const response = await axios.get(`${SPAWTIFY_API_URL}/api/s3`);
    const { url } = response.data;

    await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": file.type
      },
      body: file
    });

    return url.split("?")[0];
  }

  return { uploadToS3 };
}
