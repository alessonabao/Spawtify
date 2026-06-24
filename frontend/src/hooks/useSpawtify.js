import axios from "axios";
import { useState, useEffect } from "react";

/**
 * hooks/useSpawtify.js - Custom hook for spots and animals data.
 *
 * The main data hook for the map. Fetches and holds the spots and
 * animals lists in React state, and provides functions to add and
 * confirm sightings.
 *
 * State:
 * - spots    → list of animal sightings from the last 6 months
 * - animals  → list of all registered animal profiles
 * - loading  → true while either fetch is in progress
 *
 * Automatically fetches both spots and animals when first mounted
 * via useEffect.
 *
 * Exported functions:
 * - addSpot(newSpot)       → POST /api/spots
 *                            Submits a new sighting. Does not update
 *                            local state automatically — caller should
 *                            re-fetch or handle the UI update.
 *
 * - confirmSpot(confirmInfo) → PUT /api/spots/:id
 *                            Confirms an existing sighting. On success,
 *                            updates the spots state directly from the
 *                            response. On failure, falls back to a fresh
 *                            GET /api/spots to keep the UI consistent.
 *
 * Shared state note:
 * - spots and animals are only shared if this hook is called once in a
 *   parent component and passed down as props. Each component that calls
 *   useSpawtify() independently gets its own separate state.
 *
 * Connects to:
 * - backend routes/api-spots.js   → spots endpoints
 * - backend routes/api-animals.js → animals endpoint
 */

export default function useSpawtify() {
  const SPAWTIFY_API_URL = import.meta.env.VITE_SPAWTIFY_API_URL;

  const [spots, setSpots] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);

  //Fetching the spots from the API
  async function fetchSpots() {
    setLoading(true);
    try {
      const response = await axios.get(`${SPAWTIFY_API_URL}/api/spots`);
      setSpots(response.data);
    } catch (error) {
      return null;
    } finally {
      setLoading(false);
    }
  }

  //Fetching the animals from the API
  async function fetchAnimals() {
    setLoading(true);
    try {
      const response = await axios.get(`${SPAWTIFY_API_URL}/api/animals`);
      setAnimals(response.data);
    } catch (error) {
      return null;
    } finally {
      setLoading(false);
    }
  }

  //Loading spots and animals when the page loads for the first time
  useEffect(() => {
    fetchSpots();
    fetchAnimals();
  }, []);

  async function addSpot(newSpot) {
    try {
      const response = await axios.post(`${SPAWTIFY_API_URL}/api/spots`, { newSpot });

      return response.data.message;
    } catch (error) {
      return error.response?.data?.message || "An error occurred while adding the spot.";
    }
  }

  async function confirmSpot(confirmInfo) {
    try {
      const response = await axios.put(`${SPAWTIFY_API_URL}/api/spots/${confirmInfo.id}`, {
        confirmInfo
      });
      const spots = response.data.spots;
      setSpots(spots);

      const message = response.data.message;

      return { spots: spots, message };
    } catch (error) {
      const message =
        error.response?.data?.message || "An error occurred while confirming the spot.";

      const fallback = await axios.get(`${SPAWTIFY_API_URL}/api/spots`);
      const fallbackSpots = fallback.data;
      setSpots(fallbackSpots);
      return { spots: fallbackSpots, message };
    }
  }

  return { spots, animals, addSpot, confirmSpot };
}
