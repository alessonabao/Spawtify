import axios from "axios";

export default function useS3Uploader() {

  const SPAWTIFY_API_URL = import.meta.env.VITE_SPAWTIFY_API_URL;

  async function uploadToS3(file) {
    if (!file) throw new Error("No file provided");

    const response = await axios.get(`${SPAWTIFY_API_URL}/api/s3`);
    const { url } = response.data;

    await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    return url.split("?")[0];
  };

  return { uploadToS3 };
}
