import dotenv from "dotenv";
import aws from "aws-sdk";
import crypto from "crypto";
import { promisify } from "util";

/**
 * scripts/s3.js - AWS S3 utility for generating pre-signed upload URLs.
 *
 * Responsibilities:
 * - Configures an AWS S3 client using credentials from .env
 *   (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY)
 * - Exports generateUploadURL(), which creates a pre-signed putObject URL
 *   for the 'spawtify' bucket in ap-southeast-2 (Sydney), expiring in 60 seconds
 * - Each call generates a random 16-byte hex filename to avoid collisions
 *
 * Connects to:
 * - routes/api-s3.js → called by the GET /api/s3 route handler
 * - .env             → AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY
 */

const randomBytes = promisify(crypto.randomBytes);

dotenv.config();

const region = "ap-southeast-2";
const bucketName = "spawtify";
const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

const s3 = new aws.S3({
  region,
  accessKeyId,
  secretAccessKey,
  signatureVersion: "v4"
});

export async function generateUploadURL() {
  const rawBytes = await randomBytes(16);
  const imageName = rawBytes.toString("hex");

  const params = {
    Bucket: bucketName,
    Key: imageName,
    Expires: 60
  };

  const uploadURL = await s3.getSignedUrlPromise("putObject", params);
  return uploadURL;
}
