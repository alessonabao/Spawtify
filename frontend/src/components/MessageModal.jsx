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
