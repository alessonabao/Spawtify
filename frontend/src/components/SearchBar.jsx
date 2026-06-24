import { useState } from "react";

/**
 * components/SearchBar.jsx - Reusable search input component.
 *
 * What it does:
 * - Renders a controlled text input with search and clear buttons
 * - Calls onSearch(query) on submit and onSearch("") on clear
 * - Filtering logic lives in the parent page, not here
 *
 * Props:
 * - onSearch(query) → callback the parent provides to handle filtering
 *
 * Used by:
 * - pages/HomePage.jsx   → filters spots by species or breed
 * - pages/AnimalPage.jsx → filters animals by any field
 */

export default function SearchBar({ onSearch }) {
  // State hook to manage the query string in the component
  const [query, setQuery] = useState("");

  // used to update the `query` state whenever the user types in the input
  const handleChange = (e) => {
    setQuery(e.target.value);
  };

  // Prevents the default form behavior and triggers the `onSearch` function with the current query
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };

  // Resets the `query` state to an empty string and triggers the `onSearch` function with an empty value
  const handleReset = () => {
    setQuery("");
    onSearch("");
  };

  return (
    <div class="relative">
      {/* Form - handles search input and submits the query */}
      <form onSubmit={handleSubmit}>
        {/* Search input field */}
        <input
          class="appearance-none border-2 pl-10 border-gray-300 hover:border-gray-400 transition-colors rounded-md w-full py-2 px-3 text-gray-800 leading-tight focus:outline-none focus:ring-[#ff9689] focus:border-[#ff9689] focus:shadow-outline"
          value={query}
          onChange={handleChange}
          placeholder="Search animal..."
        />
        {/* Reset button to clear the search input */}
        <div class="absolute right-0 inset-y-0 flex items-center">
          <button type="button" onClick={handleReset}>
            {/* SVG for the "X" icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="-ml-1 mr-3 h-5 w-5 text-gray-400 hover:text-[#ff9689]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {/* "X" path that creates the X icon */}
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        {/* Search button to search based on search input field */}
        <div class="absolute left-0 inset-y-0 flex items-center">
          <button type="submit">
            {/* SVG for the search icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-6 w-6 ml-3 text-gray-400 hover:text-[#ff9689]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {/* Magnifying glass path to represent search */}
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
