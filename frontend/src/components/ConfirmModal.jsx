export default function ConfirmModal({ show, onConfirm, onCancel }) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[rgba(0,0,0,0.3)] animate-fade-in">
      <div className="bg-white rounded-lg shadow-lg p-6 w-80 text-center transform transition-all duration-300 ease-out scale-100">
        <h2 className="text-xl font-semibold mb-4">Confirm Spot</h2>
        <p className="text-gray-700 mb-6">Are you sure you want to confirm this spot?</p>
        <div className="flex justify-around mt-4">
          <button
            onClick={onConfirm}
            className="cursor-pointer px-4 py-2 bg-[#ff9689] text-white rounded-lg shadow-sm transition-all duration-200 ease-in-out hover:bg-[#EC8E7F] hover:scale-105"
          >
            Confirm
          </button>
          <button
            onClick={onCancel}
            className="cursor-pointer px-4 py-2 bg-gray-300 text-gray-800 rounded-lg shadow-sm transition-all duration-200 ease-in-out hover:bg-gray-400 hover:scale-105"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
