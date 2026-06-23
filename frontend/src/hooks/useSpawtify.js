import axios from "axios";
import { useState, useEffect } from "react";

export default function useSpawtify() {

  const SPAWTIFY_API_URL = import.meta.env.VITE_SPAWTIFY_API_URL;

  const [spots, setSpots] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetching the spots from the API
  async function fetchSpots() {
    setLoading(true);
    try {     
      const response = await axios.get(`${SPAWTIFY_API_URL}/api/spots`);
      setSpots(response.data);
    }
    catch (error) {
      return null;
    }
    finally {
      setLoading(false)
    }
  }

  // Fetching the animals from the API
  async function fetchAnimals() {
    setLoading(true);
    try {     
      const response = await axios.get(`${SPAWTIFY_API_URL}/api/animals`);
      setAnimals(response.data);
    }
    catch (error) {
      return null;
    }
    finally {
      setLoading(false)
    }
  }

  //Loading spots and animals when the page loads for the first time
  useEffect(() => {
    fetchSpots();
    fetchAnimals();
  }, []);

  async function addSpot(newSpot){
    try{
      const response = await axios.post(`${SPAWTIFY_API_URL}/api/spots`, {newSpot});

      return response.data.message;
    }catch(error){
      
      return error.response?.data?.message || "An error occurred while adding the spot.";
    }
  }

  async function confirmSpot(confirmInfo){
    try {
      const response = await axios.put(`${SPAWTIFY_API_URL}/api/spots/${confirmInfo.id}`, {confirmInfo});
      const spots = response.data.spots;
      setSpots(spots);

      const message = response.data.message;

      return {spots: spots, message};
      
    } catch (error) {
      
      const message = error.response?.data?.message || "An error occurred while confirming the spot.";

      const fallback = await axios.get(`${SPAWTIFY_API_URL}/api/spots`);
      const fallbackSpots = fallback.data;
      setSpots(fallbackSpots);
      return { spots: fallbackSpots, message };
    }
  }

  return ({spots, animals, addSpot, confirmSpot})
}