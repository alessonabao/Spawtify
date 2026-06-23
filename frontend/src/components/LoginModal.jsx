import { useNavigate } from "react-router-dom";

export default function LoginModal({ show, onClose }) {
  const navigate = useNavigate();

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[rgba(0,0,0,0.3)] animate-fade-in">
      <div className="bg-white rounded-lg shadow-lg p-6 w-80 text-center transform transition-all duration-300 ease-out scale-100">
        <h2 className="text-xl font-semibold mb-4 text-black">Login Required</h2>
        <p className="text-gray-700 mb-6">Please log in to confirm a spot.</p>
        <button
          onClick={() => navigate("/login")}
          className="cursor-pointer px-4 py-2 bg-[#ff9689] text-white cursor-pointer rounded-lg shadow-sm hover:bg-[#EC8E7F] hover:scale-105 transition"
        >
          Navigate to Login
        </button>
      </div>
    </div>
  );
}
