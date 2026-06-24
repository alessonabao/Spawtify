import { useState, useEffect } from "react";
import axios from "axios";

/**
 * hooks/useGet.js - General-purpose hook for GET requests.
 *
 * Accepts a URL, automatically fetches data when the component mounts
 * or when the URL changes, and returns the result with loading and
 * error state.
 *
 * Automatically prepends VITE_SPAWTIFY_API_URL/api to relative URLs.
 * Accepts full URLs as-is.
 *
 * Returns:
 * - data    → the response data once fetched, null initially
 * - loading → true while the request is in progress
 * - error   → error message string if the request failed
 *
 * Skips the fetch entirely if no URL is provided.
 *
 * Shared state note:
 * - Each component that calls useGet() gets its own independent state.
 *   There is no caching — the same URL called from two components
 *   results in two separate requests.
 *
 * Connects to:
 * - Any backend /api/* endpoint depending on the URL passed in
 */

export function useGet(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const SPAWTIFY_API_URL = import.meta.env.VITE_SPAWTIFY_API_URL;

  useEffect(() => {
    if (!url) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const fullUrl = url.startsWith("http") ? url : `${SPAWTIFY_API_URL}/api${url}`;

        const response = await axios.get(fullUrl);

        setData(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
        setLoading(false);
      }
    };

    fetchData();
  }, [url]);

  return { data, loading, error };
}
