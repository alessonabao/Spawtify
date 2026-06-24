import { useState } from "react";
import useAuth from "../hooks/useAuth";

/**
 * pages/ResetPage.jsx - Password reset page.
 *
 * What it does:
 * - Renders a form with username, new password, and confirm
 *   new password fields
 * - Validates that the new password and confirm password match
 *   before sending the request; shows a frontend error if not
 * - On submit, calls resetPassword() from useAuth which sends
 *   the username and new password to the backend
 * - Displays the backend response as a green success or red
 *   error message depending on the outcome
 *
 * Note: There is no email verification or identity check beyond
 * the username. Anyone who knows a username can reset that
 * account's password.
 *
 * Hooks used:
 * - useAuth()     → provides resetPassword() and error state
 *
 * Connects to:
 * - hooks/useAuth.js  → POST /api/users/reset
 * - pages/Login.jsx   → linked from the "Forgot password?" link there
 */

export default function ResetPage() {
  const [errorMessage, setErrorMessage] = useState("");
  let { resetPassword, error } = useAuth();
  const [credentials, setCredentials] = useState({
    userName: "",
    newPassword: "",
    repeatNewPassword: ""
  });

  // Handles password reset by validating inputs and calling the reset function if passwords match
  const handleResetPassword = async (event) => {
    setErrorMessage("");
    event.preventDefault();

    try {
      if (credentials.newPassword === credentials.repeatNewPassword) {
        await resetPassword(credentials);
      } else {
        setErrorMessage("New password not confirmed.");
      }
    } catch (e) {
      // The error has been handled in useAuth
    }
  };

  return (
    <div className="mb-40">
      <h1 class="text-center text-[#ff9689] text-2xl m-30 font-bold">Reset Password</h1>

      {/*  error validation message in frontend */}
      {errorMessage && (
        <>
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 md:ml-35 md:mr-35 md:mb-15 sm:ml-40 sm:mr-40 sm:mb-15 rounded relative">
            {errorMessage}
          </div>
        </>
      )}

      {/*  error validation message from backend */}
      {error && (
        <>
          {error === "Reset successful" ? (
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

      <form
        id="resetPass"
        onSubmit={(event) => handleResetPassword(event)}
        class="max-w-md mx-auto"
      >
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
            name="newPassword"
            value={credentials.newPassword}
            onChange={(e) => setCredentials({ ...credentials, newPassword: e.target.value })}
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
            placeholder=" "
            required
          />
          <label
            for="newPassword"
            class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
          >
            New Password
          </label>
        </div>
        <div class="relative z-0 w-full mb-5 group">
          <input
            type="password"
            name="repeatNewPassword"
            value={credentials.repeatNewPassword}
            onChange={(e) => setCredentials({ ...credentials, repeatNewPassword: e.target.value })}
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
            placeholder=" "
            required
          />
          <label
            for="repeatNewPassword"
            class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
          >
            Confirm password
          </label>
        </div>

        <button
          type="submit"
          form="resetPass"
          class="text-white mt-10 w-full bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-2 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
        >
          Reset Password
        </button>
      </form>
    </div>
  );
}
