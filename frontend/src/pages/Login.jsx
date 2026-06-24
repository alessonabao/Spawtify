import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

/**
 * pages/Login.jsx - Login page for existing users.
 *
 * What it does:
 * - Renders a controlled form with username and password fields
 * - On submit, calls login() from useAuth which sends the credentials
 *   to the backend and stores the returned JWT token in localStorage
 * - On successful login, navigates to the home page and reloads
 *   the window so the navbar and auth-dependent UI refresh
 * - Displays a green success message or a red error message
 *   depending on the response from useAuth
 * - Shows a loading state on the submit button while the request
 *   is in progress
 * - Provides a link to the reset password page for forgotten passwords
 * - Provides a link to the signup page for new users
 *
 * Hooks used:
 * - useAuth()     → provides login(), loading, and error state
 *
 * Connects to:
 * - hooks/useAuth.js    → POST /api/users/login
 * - pages/ResetPage.jsx → "Forgot password?" link
 * - pages/SignUp.jsx    → "Join Us!" link
 */

export default function Login() {
  // Sets up authentication, navigation, and initializes user login credentials state
  const { login, loading, error } = useAuth();
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({
    userName: "",
    password: ""
  });

  // Logs in the user with provided credentials, navigates to home, and reloads the page
  const handleLoginUser = async (event) => {
    event.preventDefault();

    try {
      await login(credentials);
      navigate("/", { replace: true });

      window.location.reload();
    } catch (error) {
      //The error has been handled in useAuth
    }
  };

  return (
    <div className="mb-40">
      <h1 class="text-center text-[#ff9689] text-2xl m-30 font-bold">Login</h1>
      {/* Displays a green success message or a red error message based on the login status */}
      {error && (
        <>
          {error == "Login successful" ? (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 md:ml-35 md:mr-35 md:mb-15 sm:ml-40 sm:mr-40 sm:mb-15 rounded relative">
              {error}
            </div>
          ) : (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 md:ml-35 md:mr-35 md:mb-15 sm:ml-40 sm:mr-40 sm:mb-15 rounded relative">
              {error}
            </div>
          )}
        </>
      )}
      {/* Renders a styled login form with controlled inputs, validation, and a submit button that shows a loading state */}
      <form id="logUser" onSubmit={(event) => handleLoginUser(event)} class="max-w-md mx-auto">
        <div class="relative z-0 w-full mb-5 group">
          <input
            type="username"
            name="userName"
            value={credentials.userName}
            onChange={(e) => setCredentials({ ...credentials, userName: e.target.value })}
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
            placeholder=" "
            required
          />
          <label
            for="userName"
            class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
          >
            Username
          </label>
        </div>
        <div class="relative z-0 w-full mb-5 group">
          <input
            type="password"
            name="password"
            value={credentials.password}
            onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
            placeholder=" "
            required
          />
          <label
            for="password"
            class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
          >
            Password
          </label>
        </div>
        {/* Link to reset password */}
        <div class="max-w-md mx-auto mb-15 text-gray-400 hover:text-[#ff9689]">
          <NavLink to="/reset">Forgot password?</NavLink>
        </div>
        {/* Submit button for the login form that shows a loading state and disables interaction while processing */}
        <button
          type="submit"
          form="logUser"
          disabled={loading}
          class={`text-white w-full bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-2 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2" 
                ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {loading ? "Processing..." : "Login"}
        </button>
      </form>
      {/* Link to signup */}
      <div class="max-w-md mx-auto mt-5">
        <label class="mr-3">Not a member?</label>
        <NavLink to="/signup">
          <label class="text-[#ff9689] font-extrabold hover:text-[#bd4f53]">Join Us!</label>
        </NavLink>
      </div>
    </div>
  );
}
