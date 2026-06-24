import pagenotfound from "/pagenotfound.png";
import { NavLink } from "react-router-dom";

/**
 * pages/PageNotFound.jsx - Fallback 404 page.
 *
 * What it does:
 * - Displays a "page not found" illustration image
 * - Provides a button that navigates the user back to the home page
 * - Rendered by React Router whenever a route does not match any
 *   defined path in the application
 *
 * Connects to:
 * - pages/HomePage.jsx → "GO BACK HOME" button links to /
 */

function PageNotFound() {
  return (
    <div className="max-w-screen-sm mx-auto">
      {/* Displays a "Page Not Found" image and a button that navigates back to the home page */}
      <img src={pagenotfound} alt="Page not found" />
      <NavLink to="/">
        <button className="w-full text-white bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-2 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2">
          GO BACK HOME
        </button>
      </NavLink>
    </div>
  );
}

export default PageNotFound;
