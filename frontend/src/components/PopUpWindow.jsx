/**
 * components/PopUpWindow.jsx - Popup content inside each map marker.
 *
 * What it does:
 * - Displays spot details: photo, species, breed, description,
 *   last spotted time, and confirmation count
 * - Renders a "Click to Confirm!" button that calls onConfirm,
 *   which is handled by LeafletMap
 *
 * Props:
 * - marker    → spot object with species, breed, time, confirmed, pic
 * - onConfirm → callback wired to handleConfirm() in LeafletMap
 *
 * No hooks, no API calls. Pure presentational component.
 *
 * Connects to:
 * - components/LeafletMap.jsx → rendered inside each marker's Popup
 */

export default function PopUpWindow({ marker, onConfirm }) {
  return (
    <div className="text-sm space-y-1 max-w-xs">
      {marker.pic && (
        <img src={marker.pic} alt="Animal spotted" className="w-full h-auto rounded mt-2 border" />
      )}
      {marker.animal_id && (
        <p className="text-sm text-[#ff9689] font-bold">
          <strong>Known pet</strong>
        </p>
      )}
      <p>
        <strong>Species:</strong> {marker.species}
      </p>
      <p>
        <strong>Breed:</strong> {marker.breed}
      </p>
      <p>
        <strong>Description:</strong> {marker.description}
      </p>
      <p>
        <strong>Last spawtted:</strong> {new Date(marker.time).toLocaleString()}
      </p>
      <p>
        {marker.confirmed > 0 ? (
          <span>
            <strong>Confirmed by:</strong> {marker.confirmed}{" "}
            {marker.confirmed === 1 ? "spawtter" : "spawtters"} 👀
          </span>
        ) : (
          <span>Not yet confirmed 👀</span>
        )}
      </p>

      <button
        className="cursor-pointer bg-[#ff9689] text-white rounded-lg px-1 py-1 hover:bg-[#EC8E7F] transition duration-200 hover:scale-105 ease-in-out"
        onClick={onConfirm}
      >
        Click to Confirm!
      </button>
    </div>
  );
}
