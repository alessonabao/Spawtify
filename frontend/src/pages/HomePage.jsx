import LeafletMap from "../components/LeafletMap";
import useSpawtify from "../hooks/useSpawtify";
import Creators from "../components/Creators";
import useUserLocation from "../hooks/useUserLocation";
import { getNearAnimals } from "../utils/homePageFx";
import SearchBar from "../components/SearchBar";
import { useEffect, useState } from "react";
import NearbyAnimalCard from "../components/NearbyAnimalCard";
import useAuth from "../hooks/useAuth";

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
