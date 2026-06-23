import { useState } from "react";
import axios from "axios";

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
