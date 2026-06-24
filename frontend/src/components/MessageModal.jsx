/**
 * components/MessageModal.jsx - Temporary feedback overlay modal.
 *
 * What it does:
 * - Displays a message string in a centred overlay
 * - Has no buttons; hidden by the parent via setTimeout
 * - Returns null when show is false
 *
 * Props:
 * - show, message
 *
 * No hooks, no API calls. Pure presentational component.
 *
 * Used by:
 * - components/LeafletMap.jsx → shown 2 seconds after confirming a spot
 * - pages/SpotPage.jsx        → shown after submitting a new spot
 */

export default function SuccessModal({ show, message }) {
  if (!show) return null;

  return (
    <div class="fixed inset-0 z-[9999] flex items-center justify-center bg-[rgba(0,0,0,0.3)] animate-fade-in">
      <div class="bg-white rounded-lg shadow-lg p-6 w-80 text-center transform transition-all duration-300 ease-out scale-100">
        <p class="text-lg font-semibold text-[#ff9689]">{message}</p>
      </div>
    </div>
  );
}
