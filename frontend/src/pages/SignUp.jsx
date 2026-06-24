import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

/**
 * pages/SignUp.jsx - Registration page for new users.
 *
 * What it does:
 * - Renders a registration form collecting username, email, password,
 *   confirm password, NZ mobile number, street address, city,
 *   and postcode
 * - On submit, calls signup() from useAuth which sends the data to
 *   the backend for validation and account creation
 * - The backend validates the NZ phone number format, geocodes the
 *   street address via OpenStreetMap, hashes the password, and saves
 *   the new user to the database
 * - On success, redirects the user to the login page
 * - Displays a green success or red error alert based on the response
 * - Shows a loading state on the submit button while the request
 *   is in progress
 * - Phone number field has a client-side pattern matching NZ mobile
 *   format (02x-xxx-xxxx) as a first line of validation before
 *   the backend applies its own checks
 *
 * Hooks used:
 * - useAuth()     → provides signup(), loading, and error state
 *
 * Connects to:
 * - hooks/useAuth.js  → POST /api/users/signup
 * - pages/Login.jsx   → redirects here on successful registration
 */

export default function SignUp() {
  const navigate = useNavigate();
  const { signup, loading, error } = useAuth();
  const [formError, setFormError] = useState(null);

  // Handles user sign-up form submission, sends data to the server, and navigates to login on success
  const handleAddUser = async (e) => {
    e.preventDefault();

    const data = new FormData(e.target);
    const formData = {
      userName: data.get("userName").trim(),
      email: data.get("email").trim(),
      password: data.get("password"),
      repeatPassword: data.get("repeatPassword"),
      ph_number: data.get("ph_number").trim(),
      streetAddress: data.get("streetAddress").trim(),
      city: data.get("city").trim(),
      postCode: data.get("postCode").trim()
    };

    try {
      const result = await signup(formData);
      if (result.status === "SUCCESS") {
        navigate("/login");
      }
    } catch (error) {
      setFormError(error.message);
    }
  };

  return (
    <div className="mb-40">
      <h1 class="text-center text-[#ff9689]  text-2xl m-20 font-bold">Join the community</h1>
      {/* Conditionally renders a success or error alert based on the signup status */}
      {error && (
        <>
          {error == "Signup successful" ? (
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
      {/* 
        This is the registration form for creating a new user account.
        It includes fields for username, email, password, phone number, address, city, and postcode.
        Validation is included for required fields and specific formats for phone number and postcode.
        The submit button will display "Register" or "Registering..." based on the loading state.
      */}
      <form id="addUser" onSubmit={(e) => handleAddUser(e)} class="max-w-md mx-auto">
        <div class="relative z-0 w-full mb-5 group">
          <input
            type="username"
            name="userName"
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
            type="email"
            name="email"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
            placeholder=" "
            required
          />
          <label
            for="email"
            class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
          >
            Email address
          </label>
        </div>
        <div class="relative z-0 w-full mb-5 group">
          <input
            type="password"
            name="password"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
            placeholder=" "
            required
          />
          <label
            for="password"
            class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
          >
            Password (at least 8 characters)
          </label>
        </div>
        <div class="relative z-0 w-full mb-5 group">
          <input
            type="password"
            name="repeatPassword"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
            placeholder=" "
            required
          />
          <label
            for="repeatPassword"
            class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
          >
            Confirm password
          </label>
        </div>

        <div class="relative z-0 w-full mb-5 group">
          <input
            type="tel"
            name="ph_number"
            pattern="^02[1|2|7]\d{6,7}$"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
            placeholder=" "
          />
          <label
            for="ph_number"
            class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
          >
            Mobile number (021-234-567)
          </label>
        </div>

        <div class="relative z-0 w-full mb-5 group">
          <input
            type="text"
            name="streetAddress"
            class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
            placeholder=" "
          />
          <label
            for="streetAddress"
            class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
          >
            Street address (e.g. 123 Queen Street)
          </label>
        </div>

        <div class="grid md:grid-cols-2 md:gap-6">
          <div class="relative z-0 w-full mb-5 group">
            <input
              type="text"
              name="city"
              class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
              placeholder=" "
            />
            <label
              for="city"
              class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
            >
              City
            </label>
          </div>
          <div class="relative z-0 w-full mb-5 group">
            <input
              type="number"
              name="postCode"
              pattern="^02[1|2|7]\d{6,7}$"
              class="block py-2.5 px-0 w-full text-sm text-gray-900 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
              placeholder=" "
            />
            <label
              for="postCode"
              class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
            >
              Postcode
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          class="text-white mt-10 w-full bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-2 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
}
