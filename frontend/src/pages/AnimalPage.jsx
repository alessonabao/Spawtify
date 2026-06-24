import { useGet } from "../hooks/useGet";
import SearchBar from "../components/SearchBar";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import LeafletMap from "../components/LeafletMap";

/**
 * pages/AnimalPage.jsx - Page for browsing and managing registered animals.
 *
 * What it does:
 * - Fetches and displays all registered animals as a grid of cards,
 *   each showing the animal's photo, species, breed, colour,
 *   description, owner username, and roaming area
 * - Provides a search bar to filter animals by any field
 *   (name, species, breed, colour, description, or owner)
 * - Shows an Edit button on each card only if the logged-in user
 *   is the owner of that animal
 * - Clicking "View on map" for a roaming area opens a map modal
 *   showing the animal's registered location as a marker
 * - Shows a "Register My Pet" button at the bottom for authenticated
 *   users; redirects unauthenticated users to the login page
 * - Maps owner IDs to usernames by cross-referencing the users list
 *
 * Hooks used:
 * - useGet()    → fetches all animals from /api/animals
 * - useGet()    → fetches all users from /api/users (for owner usernames)
 * - useAuth()   → calls checkAuth() to determine if the user is logged
 *                 in and get their user ID for ownership checks
 *
 * Components used:
 * - SearchBar   → filters the animal list by keyword
 * - LeafletMap  → renders inside a modal to show a roaming area location
 *
 * Connects to:
 * - hooks/useGet.js        → GET /api/animals, GET /api/users
 * - hooks/useAuth.js       → POST /api/users/checkAuth
 * - pages/EditAnimalPage.jsx → Edit button links to /animals/:id/edit
 *                              Register My Pet button links to /animals/new
 */

export default function AnimalPage() {
  const SPAWTIFY_API_URL = import.meta.env.VITE_SPAWTIFY_API_URL;
  const { data: animals, loading, error } = useGet(`${SPAWTIFY_API_URL}/api/animals`);
  const { data: users } = useGet(`${SPAWTIFY_API_URL}/api/users`);
  const [filteredAnimals, setFilteredAnimals] = useState([]);
  const { checkAuth } = useAuth();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [showMap, setShowMap] = useState(false);

  //Only the owner of the animal can edit it
  const [currentUserId, setCurrentUserId] = useState(null);
  const [ownerUsernames, setOwnerUsernames] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (animals && Array.isArray(animals)) {
      setFilteredAnimals(animals);
    }
  }, [animals]);

  useEffect(() => {
    const checkUserAuth = async () => {
      try {
        const response = await checkAuth();
        setIsAuthenticated(!!response);
        if (response) {
          setCurrentUserId(response._id);
        }
      } catch (error) {
        setIsAuthenticated(false);
        setCurrentUserId(null);
        console.error("Error checking authentication:", error);
      }
    };
    checkUserAuth();
  }, [checkAuth]);

  // Map owner IDs to usernames when users data is loaded
  useEffect(() => {
    if (users && Array.isArray(users) && animals && Array.isArray(animals)) {
      const usernameMap = {};
      animals.forEach((animal) => {
        if (animal.owner) {
          const owner = users.find((user) => user._id === animal.owner);
          if (owner) {
            usernameMap[animal.owner] = owner.userName;
          }
        }
      });
      setOwnerUsernames(usernameMap);
    }
  }, [users, animals]);

  //Only logged in users can register a pet
  const handleRegisterPet = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    navigate("/animals/new");
  };

  const handleSearch = (query) => {
    if (!animals || !Array.isArray(animals)) {
      setFilteredAnimals([]);
      return;
    }

    const trimmedQuery = query.trim().toLowerCase();
    if (!trimmedQuery) {
      setFilteredAnimals(animals);
      return;
    }

    const filtered = animals.filter((animal) => {
      return [
        animal.name,
        animal.species,
        animal.breed,
        animal.colour,
        animal.description,
        animal.roaming_area,
        animal.owner
      ].some((field) => field && field.toString().toLowerCase().includes(trimmedQuery));
    });

    setFilteredAnimals(filtered);
  };

  const isOwner = (animalOwnerId) => {
    return currentUserId && animalOwnerId && currentUserId === animalOwnerId;
  };

  const getOwnerUsername = (ownerId) => {
    return ownerUsernames[ownerId] || "Michelle Stevens";
  };

  const getAreaInfo = (roamingArea) => {
    if (!roamingArea) {
      return { name: "Not specified", coordinates: null };
    }

    let areaData;
    try {
      // Only try to parse if it's a string
      areaData = typeof roamingArea === "string" ? JSON.parse(roamingArea) : roamingArea;
    } catch (e) {
      console.log("Error parsing roaming area:", e);
      return { name: "Not specified", coordinates: null };
    }

    if (
      !areaData.coordinates ||
      !Array.isArray(areaData.coordinates) ||
      areaData.coordinates.length !== 2
    ) {
      return { name: "Not specified", coordinates: null };
    }

    const [longitude, latitude] = areaData.coordinates;

    return {
      name: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      coordinates: { lat: latitude, lng: longitude }
    };
  };

  const handleViewLocation = (roamingArea) => {
    const areaInfo = getAreaInfo(roamingArea);
    if (areaInfo.coordinates) {
      setSelectedLocation(areaInfo.coordinates);
      setShowMap(true);
    }
  };

  const handleCloseMap = () => {
    setShowMap(false);
    setSelectedLocation(null);
  };

  if (loading) return <div className="text-center text-lg py-10">Loading animals...</div>;
  if (error)
    return (
      <div className="text-center text-red-500 py-10">Error loading animals: {error.message}</div>
    );

  if (!animals || !Array.isArray(animals) || animals.length === 0) {
    return <div className="text-center text-gray-500 py-10">No animals found.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-5 px-4 flex flex-col items-center">
      <h1 className="text-center text-[#ff9689] text-2xl m-10 font-bold">Animal List</h1>
      <div className="w-full max-w-5xl mb-8">
        <SearchBar onSearch={handleSearch} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-5xl">
        {filteredAnimals.map((animal) => (
          <div
            key={animal._id}
            className="bg-white rounded-xl shadow-md p-6 flex flex-col gap-2 border border-gray-200 hover:shadow-lg transition-shadow"
          >
            {animal.photo && (
              <div className="mb-4">
                <img
                  src={animal.photo}
                  alt={`${animal.name}'s photo`}
                  className="w-full h-48 object-cover rounded-lg"
                />
              </div>
            )}
            <div className="flex justify-between items-start">
              <div className="text-2xl font-semibold text-gray-800 mb-2">{animal.name}</div>
              {isAuthenticated && isOwner(animal.owner) && (
                <Link
                  to={`/animals/${animal._id}/edit`}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  Edit
                </Link>
              )}
            </div>
            <div className="text-gray-600">
              <span className="font-medium">Species:</span> {animal.species || "Not specified"}
            </div>
            <div className="text-gray-600">
              <span className="font-medium">Breed:</span> {animal.breed || "Not specified"}
            </div>
            <div className="text-gray-600">
              <span className="font-medium">Colour:</span> {animal.colour || "Not specified"}
            </div>
            <div className="text-gray-600">
              <span className="font-medium">Roaming Area:</span>{" "}
              {animal.roaming_area?.coordinates &&
              Array.isArray(animal.roaming_area.coordinates) &&
              animal.roaming_area.coordinates.length === 2 ? (
                <button
                  onClick={() => {
                    handleViewLocation(animal.roaming_area);
                  }}
                  className="cursor-pointer text-blue-600 hover:text-blue-800 hover:underline"
                >
                  <p>View on map</p>
                </button>
              ) : (
                "Not specified"
              )}
            </div>
            <div className="text-gray-600">
              <span className="font-medium">Description:</span>{" "}
              {animal.description || "No description available"}
            </div>
            <div className="text-gray-600">
              <span className="font-medium">Owner:</span> {getOwnerUsername(animal.owner)}
            </div>
          </div>
        ))}
      </div>

      {isAuthenticated && (
        <div className="mt-12 w-full max-w-5xl flex justify-center">
          <button
            onClick={handleRegisterPet}
            className="text-white w-full bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-2 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
          >
            Register My Pet
          </button>
        </div>
      )}

      {/* Map Modal */}
      {showMap && selectedLocation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-4 w-[120%] max-w-4xl h-[80vh] relative">
            <button
              onClick={handleCloseMap}
              className="absolute top-0 right-0 text-gray-500 hover:text-gray-700 z-10 bg-red-500 rounded-full p-2 shadow-md"
            >
              ✕
            </button>
            <div className="h-full w-full rounded-lg overflow-hidden">
              <LeafletMap
                latitude={selectedLocation.lat}
                longitude={selectedLocation.lng}
                markers={[
                  {
                    location: {
                      coordinates: [selectedLocation.lng, selectedLocation.lat]
                    },
                    species: "paw",
                    name: "Selected Location"
                  }
                ]}
                selectedLocation={selectedLocation}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
