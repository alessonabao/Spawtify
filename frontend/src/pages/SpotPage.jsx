import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import useSpawtify from "../hooks/useSpawtify";
import useS3Uploader from "../hooks/useS3Uploader";
import { getNearPets } from "../utils/homePageFx";
import useAuth from "../hooks/useAuth";
import MessageModal from "../components/MessageModal";
import LoginModal from "../components/LoginModal";

/**
 * pages/SpotPage.jsx - Form page for submitting a new animal sighting.
 *
 * What it does:
 * - Receives the dropped location and species from HomePage via
 *   React Router's location state (state.droppedSpot)
 * - Checks if the user is logged in on mount; shows a login modal
 *   if not authenticated
 * - Calculates nearby registered animals within 1km of the dropped
 *   pin and shows them in a dropdown so the user can link the sighting
 *   to a known pet
 * - If a known pet is selected, auto-fills species and breed fields
 *   and locks them so they cannot be changed
 * - Allows the user to upload a photo of the sighting, which is
 *   uploaded to S3 before the spot is saved
 * - On successful submission, shows a confirmation modal and
 *   redirects back to the home page after 4 seconds
 * - If no droppedSpot data is found, shows an error modal and
 *   redirects home automatically
 *
 * Hooks used:
 * - useSpawtify()      → provides animals list for nearby pet lookup
 *                        and addSpot() to submit the new sighting
 * - useAuth()          → calls checkAuth() to verify the user is
 *                        logged in and get their user ID
 * - useS3Uploader()    → uploads the sighting photo to S3 before
 *                        saving the spot
 *
 * Utils used:
 * - getNearPets()      → filters registered animals to those within
 *                        1km of the dropped pin location
 *
 * Components used:
 * - MessageModal       → shows success or error feedback after submit
 * - LoginModal         → prompts unauthenticated users to log in
 *
 * Connects to:
 * - hooks/useSpawtify.js   → GET /api/animals, POST /api/spots
 * - hooks/useAuth.js       → POST /api/users/checkAuth
 * - hooks/useS3Uploader.js → GET /api/s3, then PUT directly to S3
 * - utils/homePageFx.js    → getNearPets()
 * - pages/HomePage.jsx     → navigated to from drag-and-drop on the map
 */

export default function SpotPage() {
  const { state } = useLocation();
  const droppedSpot = state?.droppedSpot;
  const { addSpot, animals } = useSpawtify();
  const { uploadToS3 } = useS3Uploader();
  const { checkAuth } = useAuth();

  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedNearbyPetId, setSelectedNearbyPetId] = useState(null);
  const [isSpeciesFrozen, setIsSpeciesFrozen] = useState(false);
  const nearbyAnimals = droppedSpot.latlng ? getNearPets(droppedSpot.latlng, animals) : [];

  const navigate = useNavigate();

  useEffect(() => {
    const checkUserAuth = async () => {
      try {
        const response = await checkAuth();
        if (response && response._id) {
          setCurrentUserId(response._id);
        } else {
          setShowLoginModal(true);
        }
      } catch (error) {
        setCurrentUserId(null);
        console.error("Error checking authentication:", error);
        setShowLoginModal(true);
      }
    };

    checkUserAuth();

    if (!droppedSpot) {
      setMessage("No spawt data found.");

      setShowMessageModal(true);

      setTimeout(() => {
        navigate("/");
      }, 4000);
    } else {
      setFormData({
        location: { type: "Point", coordinates: droppedSpot.latlng },
        specie: droppedSpot.specie,
        breed: "",
        description: "",
        previewUrl: "",
        file: null,
        animal_id: null
      });
    }
  }, [droppedSpot, currentUserId]);

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === "nearbyPets") {
      setSelectedNearbyPetId(value);
      const selectedAnimal = nearbyAnimals.find((animal) => animal._id === value);

      // If an animal is selected, set the form data with its details
      if (selectedAnimal) {
        const normalizedSpecies = selectedAnimal.species?.toLowerCase();
        const isKnownSpecies = ["cat", "dog", "bird", "fish", "others"].includes(normalizedSpecies);

        setFormData((prev) => ({
          ...prev,
          specie: isKnownSpecies ? normalizedSpecies : "others",
          breed: selectedAnimal.breed || " ",
          description: "",
          previewUrl: "",
          file: null,
          animal_id: selectedAnimal._id
        }));

        setIsSpeciesFrozen(true);
      }

      if (value === "") {
        setSelectedNearbyPetId(null);
        setIsSpeciesFrozen(false);
      }
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  }

  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      previewUrl: URL.createObjectURL(file),
      file: file
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validateForm(formData);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors([]);

    let uploadedImageUrl = "";

    if (formData.file) {
      try {
        uploadedImageUrl = await uploadToS3(formData.file);
      } catch (err) {
        setErrors(["Failed to upload image. Try again."]);
        return;
      }
    }

    const newSpot = {
      time: new Date().toISOString(),
      location: formData.location,
      user_id: currentUserId,
      species: formData.specie,
      breed: formData.breed,
      description: formData.description,
      pic: uploadedImageUrl,
      animal_id: selectedNearbyPetId
    };

    try {
      const response = await addSpot(newSpot);

      setMessage(response);
      setShowMessageModal(true);

      setTimeout(() => {
        navigate("/");
      }, 4000);
    } catch (error) {
      setMessage(response || "An error occurred while adding the spawt.");

      setShowMessageModal(true);

      setTimeout(() => {
        navigate("/");
      }, 4000);
    }
  }

  function validateForm(data) {
    const errors = [];

    if (!data.specie) errors.push("Species is required.");
    if (!data.description.trim()) errors.push("Description is required.");

    return errors;
  }

  return (
    <div className="mb-40">
      <h1 class="text-xl font-bold mb-4 text-center text-[#ff9689] mt-10">Add a New Spot</h1>
      <div class="p-6 max-w-md mx-auto bg-white shadow-lg rounded-lg">
        {errors.length > 0 && (
          <div class="mb-4 p-3 bg-red-100 text-red-700 rounded">
            <ul class="list-disc pl-5">
              {errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}
        <form onSubmit={handleSubmit} class="space-y-4">
          {nearbyAnimals && nearbyAnimals.length > 0 && (
            <div>
              <label class="block mb-1 font-medium text-gray-700">Nearby Pets:</label>
              <select
                name="nearbyPets"
                value={selectedNearbyPetId}
                onChange={handleChange}
                class="w-full border-2 border-gray-300 rounded p-2 focus:outline-none focus:ring-0 focus:border-[#ff9689]"
              >
                <option value="">Select from known pets</option>
                {nearbyAnimals.map((animal) => (
                  <option key={animal._id} value={animal._id}>
                    {animal.species} - {animal.breed ? animal.breed : "Not Specified"}
                  </option>
                ))}
              </select>
            </div>
          )}
          {selectedNearbyPetId && (
            <div className="mt-4 flex items-center gap-4 bg-gray-50 p-3 rounded shadow">
              <img
                src={nearbyAnimals.find((a) => a._id === selectedNearbyPetId)?.photo || null}
                alt="Selected Animal"
                className="w-16 h-16 rounded-full object-cover border"
              />
              <div>
                <p className="font-semibold text-gray-800">
                  {nearbyAnimals.find((a) => a._id === selectedNearbyPetId)?.name}
                </p>
                <p className="font-sm text-gray-600">
                  {nearbyAnimals.find((a) => a._id === selectedNearbyPetId)?.description}
                </p>
              </div>
            </div>
          )}
          <div>
            <label class="block mb-1 font-medium text-gray-700">Species:</label>
            <select
              disabled={isSpeciesFrozen}
              name="specie"
              value={formData.specie}
              onChange={handleChange}
              class="w-full border-2 border-gray-300 rounded p-2 focus:outline-none focus:ring-0 focus:border-[#ff9689]"
            >
              <option value="cat">Cat</option>
              <option value="dog">Dog</option>
              <option value="bird">Bird</option>
              <option value="fish">Fish</option>
              <option value="others">Others</option>
            </select>
          </div>

          <div>
            <label class="block mb-1 font-medium text-gray-700">Breed:</label>
            <input
              disabled={isSpeciesFrozen}
              type="text"
              name="breed"
              placeholder={
                isSpeciesFrozen ? formData.breed : "What kind of lovely creature is this? 💗✨"
              }
              value={formData.breed}
              onChange={handleChange}
              class="w-full border-2 border-gray-300 rounded p-2 focus:outline-none focus:ring-0 focus:border-[#ff9689]"
            />
          </div>

          <div>
            <label class="block mb-1 font-medium text-gray-700">Description:</label>
            <textarea
              name="description"
              rows="4"
              placeholder={`Tell us what this animal was up to 🐾 Was it napping? Zooming?!\nAny special markings, colors, or behavior? 👀`}
              value={formData.description}
              onChange={handleChange}
              class="w-full border-2 border-gray-300 rounded p-2 focus:outline-none focus:ring-0 focus:border-[#ff9689]"
            />
          </div>

          <div>
            <div class="w-full rounded-md bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 p-1">
              <div class="flex h-full w-full items-center justify-center bg-white back">
                <label
                  for="picture"
                  class="cursor-pointer rounded-lg text-sm px-5 py-2.5 text-cente text-[#ff9689]"
                >
                  Show us what you saw!
                </label>
              </div>
            </div>
            <input
              type="file"
              id="picture"
              name="picture"
              accept="image/*"
              onChange={handleImageChange}
              class="hidden"
            />
            {formData.previewUrl && (
              <>
                <p class="mt-2 text-sm text-gray-600">Image uploaded for preview </p>
                <img
                  src={formData.previewUrl}
                  alt="Preview"
                  class="mt-4 w-full max-w-full h-auto object-cover rounded"
                />
              </>
            )}
          </div>
          <button
            type="submit"
            class="cursor-pointer text-white w-full bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-2 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
          >
            SPAWTTED!
          </button>
        </form>
      </div>

      <MessageModal show={showMessageModal} message={message} />

      <LoginModal show={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}
