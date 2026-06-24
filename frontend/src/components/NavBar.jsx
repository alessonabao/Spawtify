import { NavLink } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { useEffect, useState } from "react";
import { GiTripleScratches } from "react-icons/gi";

/**
 * components/NavBar.jsx - Top navigation bar rendered on every page.
 *
 * What it does:
 * - Calls checkAuth() on mount to determine if a user is logged in
 * - Shows "Hello, {username}" and a Logout button for authenticated
 *   users, or a Login button for guests
 * - Logout removes the JWT token from localStorage and reloads the page
 * - Renders a horizontal link bar on desktop and a collapsible
 *   burger menu on mobile
 *
 * Connects to:
 * - hooks/useAuth.js      → POST /api/users/checkAuth
 * - pages/HomePage.jsx, AnimalPage.jsx, ProfilePage.jsx, Login.jsx
 */

export default function NavBar() {
  // hook to check if the user is authenticated
  const { checkAuth } = useAuth();
  // state to store the current logged in user's name
  const [userName, setUserName] = useState("");
  // state to track whether burger menu is open or closed
  const [menuIsOpen, setMenuIsOpen] = useState(false);

  // runs when component mounts, useEffect only runs once
  useEffect(() => {
    async function fetchData() {
      // call checkAuth to verify authentication status and get user data
      const response = await checkAuth();
      // set user's name to state once the data is successfully fetched
      setUserName(response.userName);
    }
    fetchData();
  }, []);

  return (
    <nav className="bg-[#f38b86]">
      <div className="h-16 items-center flex justify-between">
        {/* Display the name of the app */}
        <div className="text-3x1 text-white font-bold px-4">Spawtify</div>
        {/* Buttons for desktop view */}
        <div className="hidden sm:block">
          {/* Navifation link to the animals page */}
          <NavLink to="/" className="text-gray-100 text-lg px-4">
            HOME
          </NavLink>
          {/* If the user is logged in, show the profile link */}
          <NavLink to="/animals" className="text-gray-100 text-lg px-4">
            ANIMALS
          </NavLink>
          {userName ? (
            <NavLink to="/profile" className="text-gray-100 text-lg px-4">
              Hello, {userName}
            </NavLink>
          ) : null}
          {/* If the user is logged in, show the logout button */}
          {userName ? (
            <button
              className="text-white bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-2 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
              onClick={() => {
                // Remove authentication token and reload the page
                localStorage.removeItem("authToken");
                window.location.reload();
              }}
            >
              Logout
            </button>
          ) : (
            // If the user is not logged in, show the login button
            <NavLink to="/login">
              <button className="text-white bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-1 focus:outline-none focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2">
                LOGIN
              </button>
            </NavLink>
          )}
        </div>
        {/* Burger menu for opening and closing the mobile version navbar */}
        <button
          onClick={() => setMenuIsOpen(!menuIsOpen)}
          className="block sm:hidden px-4 text-3xl text-white"
        >
          {/* Hamburger icon */}
          <GiTripleScratches />
        </button>
      </div>
      {/* Buttons for mobile view - hidden by default, shows when the menuIsOpen state is true */}
      <div
        className={`${menuIsOpen ? "block" : "hidden"} sm:hidden bg-gray-100 space-y-2 pb-3 pt-2`}
      >
        {/* Navigation link to the home page in mobile view */}
        <NavLink to="/" className="text-gray-600 text-lg px-4 block">
          HOME
        </NavLink>
        {/* Navigation link to the animal page in mobile view */}
        <NavLink to="/animals" className="text-gray-600 text-lg px-4 block">
          ANIMALS
        </NavLink>
        {/* If the user is logged in, show the profile link for mobile */}
        {userName ? (
          <NavLink to="/profile" className="text-gray-600 text-lg px-4 block">
            PROFILE
          </NavLink>
        ) : null}
        {userName ? (
          <a
            className="text-gray-600 text-lg px-4 block"
            onClick={() => {
              // Remove authentication token and reload the page
              localStorage.removeItem("authToken");
              window.location.reload();
            }}
          >
            LOGOUT
          </a>
        ) : (
          // If the user is not logged in, show the login link for mobile
          <NavLink to="/login" className="text-gray-600 text-lg px-4 block">
            LOGIN
          </NavLink>
        )}
      </div>
    </nav>
  );
}
