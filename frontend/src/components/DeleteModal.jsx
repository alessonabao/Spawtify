/**
 * components/DeleteModal.jsx - Confirmation dialog for clearing a dropped marker.
 *
 * What it does:
 * - Renders a centred overlay with a custom message asking the user
 *   to confirm or cancel a delete action
 * - Calls onConfirm or onCancel based on the user's choice
 * - Returns null when show is false
 *
 * Props:
 * - show, message, onConfirm, onCancel
 *
 * No hooks, no API calls. Pure presentational component.
 *
 * Connects to:
 * - components/LeafletMap.jsx → opened when "Oops... Clear Spot" is clicked
 */

export default function DeleteModal({ show, message, onConfirm, onCancel }) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[rgba(0,0,0,0.3)] animate-fade-in">
      <div className="bg-white rounded-lg shadow-lg p-6 w-80 text-center transform transition-all duration-300 ease-out scale-100">
        <p className="text-lg font-semibold mb-4">{message}</p>
        <div className="flex justify-around mt-4">
          <button
            onClick={onConfirm}
            className="cursor-pointer px-4 py-2 bg-gray-300 text-black rounded-lg shadow-sm transition-all duration-200 ease-in-out hover:bg-gray-400 hover:scale-105"
          >
            Yes, Delete
          </button>
          <button
            onClick={onCancel}
            className="cursor-pointer px-4 py-2 bg-[#ff9689] text-white rounded-lg shadow-sm transition-all duration-200 ease-in-out hover:bg-[#EC8E7F] hover:scale-105"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
