import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import MarkerClusterGroup from "react-leaflet-markercluster";
import "leaflet/dist/leaflet.css";
import "react-leaflet-markercluster/styles";
import PopUpWindow from "./PopUpWindow";
import icons from "../utils/mapIcons";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DragDropHandler from "../utils/dragDropHandler";
import DeleteModal from "./DeleteModal";
import ConfirmModal from "./ConfirmModal";
import MessageModal from "./MessageModal";
import LoginModal from "../components/LoginModal";
import useAuth from "../hooks/useAuth";
import useSpawtify from "../hooks/useSpawtify";

/**
 * components/LeafletMap.jsx - The core interactive map component.
 *
 * What it does:
 * - Renders a Leaflet map with clustered animal sighting markers,
 *   each showing a species emoji icon and a PopUpWindow on click
 * - Handles drag-and-drop via DragDropHandler; dropped markers show
 *   an "Add Spot" popup that navigates to SpotPage
 * - Confirms sightings via ConfirmModal; shows LoginModal if the
 *   user is not authenticated
 * - Optionally renders GPS position, home address, and selected
 *   location markers depending on which props are passed in
 * - Supports map click events for location selection when embedded
 *   in EditAnimalPage and AnimalPage
 *
 * Props:
 * - latitude, longitude    → map centre (required)
 * - markers                → spot objects to render (optional)
 * - userPosition           → [lat, lng] GPS marker (optional)
 * - userAddress            → [lat, lng] house marker (optional)
 * - onMapClick             → map click callback (optional)
 * - selectedLocation       → { lat, lng } selected pin (optional)
 *
 * Connects to:
 * - hooks/useAuth.js        → POST /api/users/checkAuth
 * - hooks/useSpawtify.js    → PUT /api/spots/:id
 * - utils/mapIcons.js       → emoji icons per species
 * - utils/dragDropHandler.js → drag-and-drop events
 * - components/PopUpWindow, ConfirmModal, DeleteModal,
 *   MessageModal, LoginModal
 * - pages/SpotPage.jsx      → "Add Spot" navigates here
 */

// Component that handles map click events
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    }
  });
  return null;
}

//Component that renders a map, markers and the user position if allowed
//It receives as props latitude, longitude and as optional props an array of markers (optional), the userPosition, the userAddress

export default function LeafletMap({
  latitude,
  longitude,
  markers,
  userPosition,
  userAddress,
  onMapClick,
  selectedLocation
}) {
  const [droppedSpot, setDroppedSpot] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const navigate = useNavigate();
  const [currentUserId, setCurrentUserId] = useState(null);
  const { checkAuth } = useAuth();
  const { confirmSpot } = useSpawtify();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedMarkerId, setSelectedMarkerId] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [mapMarker, setMapMarker] = useState(markers);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const checkUserAuth = async () => {
      const response = await checkAuth();
      if (response && response._id) {
        setCurrentUserId(response._id);
      }
    };
    checkUserAuth();
  }, []);

  useEffect(() => {
    if (Array.isArray(markers)) {
      setMapMarker(markers);
    }
  }, [markers]);

  function addNewSpot() {
    navigate("/spot", { state: { droppedSpot: droppedSpot } });
  }

  function handleDelete() {
    setShowDeleteModal(false);
    setDroppedSpot(null);
  }

  function handleConfirm(markerId) {
    if (!currentUserId) {
      setShowLoginModal(true); // show login prompt
      return;
    }
    setSelectedMarkerId(markerId);
    setShowConfirmModal(true);
  }

  async function confirmAction() {
    const confirmInfo = {
      id: selectedMarkerId,
      userinfo: currentUserId,
      time: new Date().toISOString()
    };

    try {
      const response = await confirmSpot(confirmInfo);

      setMapMarker(response.spots);
      setMessage(response.message);

      setShowConfirmModal(false);
      setShowMessageModal(true);
      setTimeout(() => {
        setShowMessageModal(false);
      }, 2000);
    } catch (error) {
      setMessage(error);
    }
  }

  return (
    <div class="border">
      <MapContainer
        className="h-[80vh]"
        center={[latitude, longitude]}
        zoom={12}
        scrollWheelZoom={false}
      >
        {/* Defining the style of the map */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {/* Defining cluster group to group several markers */}
        <MarkerClusterGroup chunkedLoading={true} showCoverageOnHover={false}>
          {mapMarker &&
            mapMarker.map((marker, index) => {
              const icon = icons[marker.species?.toLowerCase()] || icons.paw;
              return (
                // Defining a Marker
                <Marker key={index} position={marker.location.coordinates} icon={icon}>
                  {/* Giving a popup to each marker */}
                  <Popup>
                    <PopUpWindow marker={marker} onConfirm={() => handleConfirm(marker._id)} />
                  </Popup>
                </Marker>
              );
            })}
        </MarkerClusterGroup>

        {/* If the user position is allowed, then display it in the map */}
        {userPosition && <Marker position={userPosition} icon={icons.user}></Marker>}

        {/* If the user position is logged in and has a valid address, display it in the map */}
        {userAddress && userAddress.length === 2 && (
          <Marker position={userAddress} icon={icons.house}></Marker>
        )}

        {selectedLocation && (
          <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={icons.paw} />
        )}
        {onMapClick && <MapClickHandler onMapClick={onMapClick} />}

        <DragDropHandler
          onDrop={({ latlng, specie }) => {
            setDroppedSpot({ latlng, specie });
          }}
        />

        {droppedSpot && (
          <Marker
            position={droppedSpot.latlng}
            icon={icons[droppedSpot.specie] || icons.paw}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const newLatLng = e.target.getLatLng();
                setDroppedSpot((prev) => ({
                  ...prev,
                  latlng: newLatLng
                }));
              }
            }}
          >
            <Popup>
              <div className="flex flex-col items-center gap-2">
                <button
                  className="w-full cursor-pointer bg-[#ff9689] text-white rounded-lg px-1 py-1 hover:bg-[#EC8E7F] transition duration-200 hover:scale-105 ease-in-out"
                  onClick={addNewSpot}
                >
                  Add Spot!
                </button>
                <button
                  className="w-full cursor-pointer bg-gray-300 text-black rounded-lg px-1 py-1 hover:bg-gray-400 transition duration-200 hover:scale-105 ease-in-out"
                  onClick={() => setShowDeleteModal(true)}
                >
                  Oops... Clear Spot
                </button>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>

      <DeleteModal
        show={showDeleteModal}
        message="Are you sure you want to delete this spot? 🗑️"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />

      <ConfirmModal
        show={showConfirmModal}
        onConfirm={confirmAction}
        onCancel={() => setShowConfirmModal(false)}
      />

      <MessageModal show={showMessageModal} message={message} />

      <LoginModal show={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
}
