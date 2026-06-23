import { useState, useEffect } from "react";
import axios from "axios";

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
