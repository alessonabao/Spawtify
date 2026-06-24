import LeafletMap from "../components/LeafletMap";
import useSpawtify from "../hooks/useSpawtify";
import Creators from "../components/Creators";
import useUserLocation from "../hooks/useUserLocation";
import { getNearAnimals } from "../utils/homePageFx";
import SearchBar from "../components/SearchBar";
import { useEffect, useState } from "react";
import NearbyAnimalCard from "../components/NearbyAnimalCard";
import useAuth from "../hooks/useAuth";

/**
 * pages/HomePage.jsx - The main landing page and core feature of Spawtify.
 *
 * What it does:
 * - Displays the interactive Leaflet map centred on Auckland with all
 *   recent animal sightings (spots) as markers
 * - Lets users drag and drop a species emoji onto the map to initiate
 *   a new sighting, which navigates to SpotPage with the drop location
 * - Shows a search bar to filter visible spots by species or breed
 * - Displays a "Animals Nearby" section below the map showing spots
 *   within 1km of the user's current GPS location
 * - Fetches and displays the logged-in user's registered home address
 *   as a house marker on the map
 * - Renders the Creators section at the bottom of the page
 *
 * Hooks used:
 * - useSpawtify()      → provides spots and animals data for the map
 *                        and nearby animal calculations
 * - useAuth()          → calls userProfile() to get the user's home
 *                        address coordinates for the map marker
 * - useUserLocation()  → gets the user's live GPS coordinates from
 *                        the browser for the nearby animals feature
 *
 * Utils used:
 * - getNearAnimals()   → filters spots to only those within 1km of
 *                        the user's current location
 *
 * Components used:
 * - LeafletMap         → renders the interactive map with markers
 * - SearchBar          → filters the spots shown on the map
 * - NearbyAnimalCard   → displays each nearby animal sighting below the map
 * - Creators           → shows the team members section
 *
 * Connects to:
 * - hooks/useSpawtify.js    → GET /api/spots, GET /api/animals
 * - hooks/useAuth.js        → GET /api/users/profile
 * - hooks/useUserLocation.js → browser Geolocation API
 * - utils/homePageFx.js     → getNearAnimals()
 * - pages/SpotPage.jsx      → drag-and-drop navigates here with spot data
 */

export default function HomePage() {
  const { spots, animals } = useSpawtify();
  const { userProfile } = useAuth();
  const [filteredSpots, setFilteredSpots] = useState([]);
  const userLocation = useUserLocation().coords;
  const nearbyAnimals = userLocation ? getNearAnimals(userLocation, spots, animals) : [];
  const [userAddress, setUserAddress] = useState([]);

  useEffect(() => {
    setFilteredSpots(spots);
  }, [spots]);

  useEffect(() => {
    getUserHouse();
  }, []);

  async function getUserHouse() {
    const response = await userProfile();
    const lat = response.data.loggedUser.address.coordinates[1];
    const long = response.data.loggedUser.address.coordinates[0];
    setUserAddress([lat, long]);
  }

  function executeSearch(query) {
    //Check if spots is empty or is not an array, then the filter should be also empty
    if (!spots || !Array.isArray(spots)) {
      setFilteredSpots([]);
      return;
    }

    //Check if query is empty then we shouldnt filter, we keep all the spots
    if (!query) {
      setFilteredSpots(spots);
      return;
    }
    //If there is a query and spots, we are going to do something
    const normalizedQuery = query.trim().toLowerCase();
    const resultSpots = spots.filter((spot) => {
      return [spot.species, spot.breed].some((attribute) => {
        return attribute.toString().trim().toLowerCase().includes(normalizedQuery);
      });
    });
    setFilteredSpots(resultSpots);
  }

  return (
    <>
      <div class="w-[85%] mx-auto my-5 flex items-center gap-4 justify-between flex-wrap">
        <p class="text-lg">Drag and drop an icon on the map to add a sighting..</p>

        <div class="flex gap-4 text-2xl">
          <div
            draggable
            onDragStart={(e) => e.dataTransfer.setData("newSpot", "cat")}
            class="cursor-move"
          >
            🐱
          </div>
          <div
            draggable
            onDragStart={(e) => e.dataTransfer.setData("newSpot", "dog")}
            class="cursor-move"
          >
            🐶
          </div>
          <div
            draggable
            onDragStart={(e) => e.dataTransfer.setData("newSpot", "bird")}
            class="cursor-move"
          >
            🐦
          </div>
          <div
            draggable
            onDragStart={(e) => e.dataTransfer.setData("newSpot", "fish")}
            class="cursor-move"
          >
            🐠
          </div>
          <div
            draggable
            onDragStart={(e) => e.dataTransfer.setData("newSpot", "others")}
            class="cursor-move"
          >
            🐾
          </div>
        </div>
        <div>
          <SearchBar onSearch={executeSearch} />
        </div>
      </div>
      <div class="m-0">
        <div class="w-[85%] mx-auto my-5">
          {userLocation ? (
            <LeafletMap
              latitude={-36.84853}
              longitude={174.76349}
              markers={filteredSpots}
              userPosition={[userLocation.latitude, userLocation.longitude]}
              userAddress={userAddress}
            />
          ) : (
            <LeafletMap latitude={-36.84853} longitude={174.76349} markers={filteredSpots} />
          )}
        </div>
      </div>

      <div class="text-black text-center w-[85%] mx-auto">
        <h1 class="text-[#ff9689] text-4xl mb-10 font-bold">Animals Nearby</h1>
        <div class="flex gap-[30px] flex-wrap justify-center">
          {nearbyAnimals.length > 0 ? (
            nearbyAnimals.map((animal, index) => {
              return <NearbyAnimalCard key={index} info={animal} />;
            })
          ) : !userLocation ? (
            <p>Enable location to see nearby animals</p>
          ) : (
            <p>There are not any animals near your location :(</p>
          )}
        </div>
      </div>
      {/* Component to show all developers of this app */}
      <Creators />
    </>
  );
}
