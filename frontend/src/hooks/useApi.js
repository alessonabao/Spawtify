import { useState } from "react";
import axios from "axios";

/**
 * hooks/useApi.js - General-purpose hook for POST, PUT, and DELETE requests.
 *
 * Provides a reusable way to make mutating API calls from any component,
 * with built-in loading, error, and data state management.
 *
 * Automatically prepends VITE_SPAWTIFY_API_URL/api to relative URLs.
 * Accepts full URLs as-is for direct calls (e.g. to S3).
 *
 * Exported functions:
 * - post(url, data, config) → sends a POST request
 * - put(url, data, config)  → sends a PUT request
 * - del(url)                → sends a DELETE request
 *
 * Returned state:
 * - loading → true while a request is in progress
 * - error   → error message string if the request failed
 * - data    → response data from the last successful request
 *
 * Shared state note:
 * - Each component that calls useApi() gets its own independent
 *   loading, error, and data state.
 *
 * Connects to:
 * - Any backend /api/* endpoint depending on the URL passed in
 */

export function useApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const SPAWTIFY_API_URL = import.meta.env.VITE_SPAWTIFY_API_URL;

  const post = async (url, data, config = {}) => {
    setLoading(true);
    setError(null);
    try {
      const fullUrl = url.startsWith("http") ? url : `${SPAWTIFY_API_URL}/api${url}`;
      console.log(fullUrl);

      const response = await axios.post(fullUrl, data, {
        ...config,
        withCredentials: true
      });
      setData(response.data);
      setLoading(false);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setLoading(false);
      throw err;
    }
  };

  const put = async (url, data, config = {}) => {
    setLoading(true);
    setError(null);
    try {
      const fullUrl = url.startsWith("http") ? url : `${SPAWTIFY_API_URL}/api${url}`;
      const response = await axios.put(fullUrl, data, {
        ...config,
        withCredentials: true
      });
      setData(response.data);
      setLoading(false);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setLoading(false);
      throw err;
    }
  };

  const del = async (url) => {
    setLoading(true);
    setError(null);
    try {
      const fullUrl = url.startsWith("http") ? url : `${SPAWTIFY_API_URL}/api${url}`;
      const response = await axios.delete(fullUrl);
      setData(response.data);
      setLoading(false);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setLoading(false);
      throw err;
    }
  };

  return { post, put, del, loading, error, data };
}
