import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useGet } from "../hooks/useGet";
import { useApi } from "../hooks/useApi";
import useAuth from "../hooks/useAuth";
import LeafletMap from "../components/LeafletMap";
import useS3Uploader from "../hooks/useS3Uploader";

/**
 * pages/EditAnimalPage.jsx - Form page for adding or editing a registered animal.
 *
 * What it does:
 * - Serves two modes depending on whether an :id param is present
 *   in the URL:
 *   - Edit mode (/animals/:id/edit) → pre-fills the form with the
 *     existing animal's data and submits a PUT request to update it
 *   - Add mode (/animals/new) → shows an empty form and submits a
 *     POST request to create a new animal
 * - Redirects unauthenticated users to the login page on mount
 * - Redirects users to /animals if they try to edit an animal
 *   they do not own
 * - Lets the user pick a roaming area by clicking directly on
 *   the embedded Leaflet map, which sets the GeoJSON coordinates
 * - Allows uploading a photo of the animal, which is uploaded to
 *   S3 before the form is submitted
 * - Shows a success message on save and redirects to /animals
 *   after 2 seconds
 *
 * Hooks used:
 * - useGet()         → fetches the existing animal data by ID (edit mode only)
 * - useGet()         → fetches all areas to show as markers on the map
 * - useApi()         → provides post() and put() for form submission
 * - useAuth()        → calls checkAuth() to verify login and get the
 *                      current user's ID for the owner field
 * - useS3Uploader()  → uploads the animal photo to S3 before saving
 *
 * Components used:
 * - LeafletMap       → embedded in the form so the user can click to
 *                      select the animal's roaming area coordinates
 *
 * Connects to:
 * - hooks/useGet.js        → GET /api/animals/:id, GET /api/areas
 * - hooks/useApi.js        → POST /api/animals, PUT /api/animals/:id
 * - hooks/useAuth.js       → POST /api/users/checkAuth
 * - hooks/useS3Uploader.js → GET /api/s3, then PUT directly to S3
 * - pages/AnimalPage.jsx   → redirects here on cancel or after save
 */

export default function EditAnimalPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;
  const { checkAuth } = useAuth();
  const [currentUserId, setCurrentUserId] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const SPAWTIFY_API_URL = import.meta.env.VITE_SPAWTIFY_API_URL;
  const { uploadToS3 } = useS3Uploader();

  const {
    data: animal,
    loading: fetchLoading,
    error: fetchError
  } = useGet(isEditMode ? `/animals/${id}` : null);

  const { data: areas } = useGet(`${SPAWTIFY_API_URL}/api/areas`);
  const { post, put, loading: submitLoading, error: submitError } = useApi();

  const [formData, setFormData] = useState({
    name: "",
    species: "",
    breed: "",
    colour: "",
    description: "",
    roaming_area: "",
    owner: "",
    userName: "",
    photo: null
  });

  const [previewUrl, setPreviewUrl] = useState(null);

  const [formErrors, setFormErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const checkUserAuth = async () => {
      try {
        const response = await checkAuth();
        if (!response) {
          navigate("/login");
          return;
        }
        setCurrentUserId(response._id);
      } catch (error) {
        console.log(error);
        navigate("/login");
      }
    };
    checkUserAuth();
  }, [navigate, checkAuth]);

  // Check if user is the owner when animal data is loaded
  useEffect(() => {
    if (animal && currentUserId) {
      if (animal.owner !== currentUserId) {
        // If not the owner, redirect to animals page
        navigate("/animals");
      }
    }
  }, [animal, currentUserId, navigate]);

  // Load animal data if in edit mode
  useEffect(() => {
    if (animal) {
      console.log("Loading animal data:", animal);

      // Initialize form data
      setFormData({
        name: animal.name || "",
        species: animal.species || "",
        breed: animal.breed || "",
        colour: animal.colour || "",
        description: animal.description || "",
        roaming_area: animal.roaming_area || {
          type: "Point",
          coordinates: []
        },
        owner: animal.owner || "",
        userName: animal.userName || "",
        photo: animal.photo || null
      });

      // If animal has a roaming area with valid coordinates, set the location
      if (
        animal.roaming_area?.coordinates &&
        Array.isArray(animal.roaming_area.coordinates) &&
        animal.roaming_area.coordinates.length === 2
      ) {
        const [longitude, latitude] = animal.roaming_area.coordinates;
        console.log("Setting selected location from animal:", { latitude, longitude });
        setSelectedLocation({
          lat: latitude,
          lng: longitude
        });
      } else {
        // Reset selected location if no valid coordinates
        setSelectedLocation(null);
      }
    }
  }, [animal]);

  const handleMapClick = (lat, lng) => {
    setSelectedLocation({ lat, lng });
    const coordinate = { type: "Point", coordinates: [lng, lat] };
    setFormData((prev) => ({
      ...prev,
      roaming_area: coordinate
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
      setFormData((prev) => ({
        ...prev,
        photo: file
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.colour.trim()) errors.colour = "Colour is required";
    if (!formData.roaming_area) errors.roaming_area = "Please select a roaming area on the map";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      // 1. Upload to S3 if needed
      let photoUrl = formData.photo;
      if (formData.photo && typeof formData.photo !== "string") {
        photoUrl = await uploadToS3(formData.photo);
      }

      // 2. Construct clean object for backend
      const submissionData = {
        name: formData.name,
        species: formData.species,
        breed: formData.breed,
        colour: formData.colour,
        description: formData.description,
        roaming_area: formData.roaming_area,
        photo: photoUrl,
        owner: currentUserId
      };

      console.log("Submitting JSON:", submissionData);

      // 3. POST or PUT
      if (isEditMode) {
        await put(`/animals/${id}`, submissionData); // no headers needed
        setSuccessMessage("Animal updated successfully!");
      } else {
        await post("/animals", submissionData); // no headers needed
        setSuccessMessage("Animal added successfully!");
      }

      setTimeout(() => navigate("/animals"), 2000);
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  const handleCancel = () => {
    navigate("/animals");
  };

  if (fetchLoading) return <div className="text-center text-lg py-10">Loading animal data...</div>;
  if (fetchError)
    return (
      <div className="text-center text-red-500 py-10">
        Error loading animal: {fetchError.message}
      </div>
    );

  // Transform areas into the format of LeafletMap
  const mapMarkers = areas
    ? areas.map((area) => ({
        location: {
          coordinates: area.location.coordinates
        },
        species: "paw",
        name: area.name
      }))
    : [];

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 flex flex-col items-center">
      <h1 className="text-xl font-bold mb-8 text-[#ff9689]">
        {isEditMode ? "Edit Animal" : "Add New Animal"}
      </h1>

      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {successMessage}
        </div>
      )}

      {submitError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {submitError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-white rounded-xl shadow-md p-6 border border-gray-200"
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="mt-1 block w-full h-10 pl-3 rounded-md border-gray-300 shadow-sm focus:border-[#ff9689] focus:ring-[#ff9689]"
            />
          </div>

          <div>
            <label htmlFor="species" className="block text-sm font-medium text-gray-700">
              Species *
            </label>
            <input
              type="text"
              id="species"
              name="species"
              value={formData.species}
              onChange={handleChange}
              required
              className="mt-1 block w-full h-10 pl-3 rounded-md border-gray-300 shadow-sm focus:border-[#ff9689] focus:ring-[#ff9689]"
            />
          </div>

          <div>
            <label htmlFor="breed" className="block text-sm font-medium text-gray-700">
              Breed
            </label>
            <input
              type="text"
              id="breed"
              name="breed"
              value={formData.breed}
              onChange={handleChange}
              className="mt-1 block w-full h-10 pl-3 rounded-md border-gray-300 shadow-sm focus:border-[#ff9689] focus:ring-[#ff9689]"
            />
          </div>

          <div>
            <label htmlFor="colour" className="block text-sm font-medium text-gray-700">
              Colour *
            </label>
            <input
              type="text"
              id="colour"
              name="colour"
              value={formData.colour}
              onChange={handleChange}
              className={`mt-1 block w-full h-10 pl-3 rounded-md shadow-sm focus:border-[#ff9689] focus:ring-[#ff9689] ${
                formErrors.colour ? "border-red-500" : "border-gray-300"
              }`}
            />
            {formErrors.colour && <p className="mt-1 text-sm text-red-600">{formErrors.colour}</p>}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="mt-1 block w-full pl-3 rounded-md border-gray-300 shadow-sm focus:border-[#ff9689] focus:ring-[#ff9689]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Roaming Area *</label>
            <div className="h-64 w-full rounded-lg overflow-hidden border border-gray-300">
              <LeafletMap
                // Default location is somewhere in Auckland
                latitude={selectedLocation?.lat || -36.84853}
                longitude={selectedLocation?.lng || 174.76349}
                markers={mapMarkers}
                onMapClick={handleMapClick}
                selectedLocation={selectedLocation}
              />
            </div>
            {formErrors.roaming_area && (
              <p className="mt-1 text-sm text-red-600">{formErrors.roaming_area}</p>
            )}
            <p className="mt-2 text-sm text-gray-500">Click on the map to select a roaming area</p>
            {selectedLocation && (
              <p className="mt-2 text-sm text-gray-600">
                Selected coordinates: {selectedLocation.lat.toFixed(6)},{" "}
                {selectedLocation.lng.toFixed(6)}
              </p>
            )}
          </div>

          <div>
            <div class="w-full rounded-md bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 p-1">
              <div class="flex h-full w-full items-center justify-center bg-white back">
                <label
                  for="photo"
                  class="cursor-pointer rounded-lg text-sm px-5 py-2.5 text-cente text-[#ff9689]"
                >
                  Upload a photo of your cutie!
                </label>
              </div>
            </div>
            <input
              type="file"
              id="photo"
              name="photo"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            {previewUrl && (
              <>
                <p class="mt-2 text-sm text-gray-600">Image uploaded for preview </p>
                <img
                  src={previewUrl}
                  alt="Preview"
                  class="mt-4 w-full max-w-xs h-auto object-cover rounded"
                />
              </>
            )}
            {animal?.photo && (
              <div className="mt-2">
                <img
                  src={animal.photo}
                  alt="Current photo"
                  className="w-32 h-32 object-cover rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end space-x-4">
          <button
            type="button"
            onClick={handleCancel}
            disabled={submitLoading}
            className="cursor-pointer text-gray-100 bg-gradient-to-br from-gray-400 to-gray-500 hover:bg-gradient-to-bl focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-600 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitLoading}
            className="cursor-pointer text-white bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-1 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
          >
            {submitLoading ? "Saving..." : isEditMode ? "Update Animal" : "Add Animal"}
          </button>
        </div>
      </form>
    </div>
  );
}
