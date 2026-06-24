import { useGeolocated } from "react-geolocated";

/**
 * hooks/useUserLocation.js - Custom hook for retrieving the user's GPS location.
 *
 * A thin wrapper around the react-geolocated library. Requests the
 * user's current GPS coordinates from the browser with high accuracy.
 *
 * Returns:
 * - coords                  → latitude, longitude, and accuracy from the browser
 * - isGeolocationAvailable  → false if the browser doesn't support geolocation
 * - isGeolocationEnabled    → false if the user has denied location permission
 *
 * No backend calls. Uses the browser's built-in Geolocation API.
 *
 * Connects to:
 * - utils/homePageFx.js → coords are passed to getNearAnimals() to
 *                         calculate which spots are near the user
 * - Map components      → coords are used to centre the map on the user
 */

//Retrieve the user location (coordinates) from the browser
export default function useUserLocation() {
  const { coords, isGeolocationAvailable, isGeolocationEnabled } = useGeolocated({
    positionOptions: {
      enableHighAccuracy: true
    }
  });
  return { coords, isGeolocationAvailable, isGeolocationEnabled };
}
