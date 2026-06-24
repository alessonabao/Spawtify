import axios from "axios";
import { useState } from "react";

/**
 * hooks/useAuth.js - Custom hook for all user authentication operations.
 *
 * Wraps all user-related API calls and manages loading and error state
 * for each operation. The JWT token is stored in and read from
 * localStorage so it persists across page refreshes.
 *
 * Exported functions:
 * - login(credentials)        → POST /api/users/login
 *                               Authenticates the user and stores the
 *                               returned JWT token in localStorage.
 *
 * - signup(userData)          → POST /api/users/signup
 *                               Registers a new user account.
 *
 * - checkAuth()               → POST /api/users/checkAuth
 *                               Verifies the stored token is still valid
 *                               and returns the current user's data.
 *
 * - resetPassword(credentials)→ POST /api/users/reset
 *                               Resets the user's password by username.
 *
 * - userProfile()             → GET /api/users/profile
 *                               Fetches the logged-in user's profile.
 *                               Attaches the stored token as a Bearer header.
 *
 * - editUserProfile(userData) → POST /api/users/profile
 *                               Updates the user's phone number and address.
 *                               Attaches the stored token as a Bearer header.
 *
 * - editUserProfilePic(userData) → POST /api/users/updateProfilePic
 *                               Updates the user's profile picture URL.
 *                               Attaches the stored token as a Bearer header.
 *
 * Shared state note:
 * - loading and error are local to each hook instance.
 * - The JWT token is shared across the app via localStorage, not React state.
 *
 * Connects to:
 * - backend routes/api-users.js → all the above endpoints
 */

export default function useAuth() {
  // State management for loading and error handling
  // 'loading' state tracks the loading status (e.g., during API calls)
  // 'error' state stores any errors that occur during API interactions
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // SPAWTIFY_API_URL: The base URL for the Spawtify API, fetched from environment variables
  const SPAWTIFY_API_URL = import.meta.env.VITE_SPAWTIFY_API_URL;

  // login function handles user authentication
  // - Accepts user credentials (username and password) as input
  // - Sends a POST request to the backend API to authenticate the user
  // - On success, stores the authentication token in localStorage and returns the response data
  // - If there's an error, sets the error state and throws the error to be handled elsewhere
  // - Loading state is managed to indicate the ongoing request process
  const login = async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${SPAWTIFY_API_URL}/api/users/login`, credentials);
      if (response.data.status === "SUCCESS") {
        localStorage.setItem("authToken", response.data.data.token);
        return response.data;
      } else {
        throw new Error(response.data.message || "Login failed");
      }
    } catch (error) {
      setError(error.response?.data?.message || error.message || "Login failed");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // checkAuth function verifies if the user is authenticated
  // - Retrieves the authentication token (authToken) from localStorage
  // - If the token exists, sends a POST request to the backend API to validate the token
  // - The token is sent in the Authorization header as a Bearer token
  // - Returns the response data if authentication is successful, otherwise false
  // - Catches and logs any errors that occur during the API call
  const checkAuth = async () => {
    try {
      const bearerToken = localStorage.getItem("authToken");
      if (bearerToken) {
        const response = await axios.post(`${SPAWTIFY_API_URL}/api/users/checkAuth`, null, {
          headers: { Authorization: `Bearer ${bearerToken}` }
        });
        return response.data;
      }
    } catch (error) {
      console.error("Error checking authentication:", error);
      return false;
    }
  };

  // signup function handles user registration
  // - Sends a POST request with the provided user data to the backend API
  // - If the response status is "SUCCESS", it returns the response data
  // - If the registration fails, it throws an error with the failure message
  // - Catches any errors that occur during the API call and updates the error state
  // - Sets loading state to true while the request is in progress and false once the request completes
  const signup = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${SPAWTIFY_API_URL}/api/users/signup`, userData);

      if (response.data.status === "SUCCESS") {
        return response.data;
      } else {
        throw new Error(response.data.message || "Registration failed");
      }
    } catch (error) {
      setError(error.response?.data?.message || error.message || "Registration failed");

      throw error;
    } finally {
      setLoading(false);
    }
  };

  // resetPassword function handles the password reset process
  // - Sends a POST request with the provided credentials to the backend API for password reset
  // - If the response indicates success, it returns the response data
  // - If the password reset fails, it throws an error with the failure message
  // - Catches any errors that occur during the API call and updates the error state
  // - Sets loading state to true while the request is in progress and false once the request completes
  const resetPassword = async (credentials) => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${SPAWTIFY_API_URL}/api/users/reset`, credentials);
      if (response.data.success) {
        return response.data;
      } else {
        throw new Error(response.data.message || "Reset password failed");
      }
    } catch (error) {
      setError(error.response?.data?.message || error.message || "Reset password failed");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // userProfile function retrieves the authenticated user's profile data
  // - Gets the stored auth token from localStorage and attaches it to the request header
  // - Sends a GET request to the backend API to fetch the user's profile data
  // - If the response is successful, it returns the profile data
  // - If the request fails, it throws an error with the failure message
  // - Catches any errors during the API call and updates the error state
  // - Manages loading state, setting it to true during the request and false afterward
  const userProfile = async () => {
    const bearerToken = localStorage.getItem("authToken");

    setLoading(true);
    setError(null);

    try {
      const response = await axios.get(`${SPAWTIFY_API_URL}/api/users/profile`, {
        headers: { Authorization: `Bearer ${bearerToken}` }
      });

      if (response.data.status === "SUCCESS") {
        return response.data;
      } else {
        throw new Error(response.data.message || "Profile failed");
      }
    } catch (error) {
      setError(error.response?.data?.message || error.message || "Profile failed");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // editUserProfile function updates the authenticated user's profile data
  // - Retrieves the stored auth token from localStorage and includes it in the request header
  // - Sends a POST request to the backend API to update the user's profile with the provided userData
  // - If the response indicates success, it returns the updated profile data
  // - If the request fails, it throws an error with the failure message
  // - Catches any errors during the API call and updates the error state
  // - Manages loading state, setting it to true during the request and false afterward
  const editUserProfile = async (userData) => {
    const bearerToken = localStorage.getItem("authToken");

    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${SPAWTIFY_API_URL}/api/users/profile`, userData, {
        headers: { Authorization: `Bearer ${bearerToken}` }
      });
      if (response.data.status === "SUCCESS") {
        return response.data;
      } else {
        throw new Error(response.data.message || "Profile failed");
      }
    } catch (error) {
      setError(error.response?.data?.message || error.message || "Profile failed");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // editUserProfilePic function updates the authenticated user's profile picture
  // - Retrieves the stored auth token from localStorage and includes it in the request header
  // - Sends a POST request to the backend API to update the user's profile picture with the provided userData
  // - If the response indicates success, it returns the updated profile picture data
  // - If the request fails, it throws an error with the failure message
  // - Catches any errors during the API call and updates the error state
  // - Manages loading state, setting it to true during the request and false afterward
  const editUserProfilePic = async (userData) => {
    const bearerToken = localStorage.getItem("authToken");

    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(
        `${SPAWTIFY_API_URL}/api/users/updateProfilePic`,
        userData,
        { headers: { Authorization: `Bearer ${bearerToken}` } }
      );
      if (response.data.status === "SUCCESS") {
        return response.data;
      } else {
        throw new Error(response.data.message || "Profile pic upload failed");
      }
    } catch (error) {
      setError(error.response?.data?.message || error.message || "Profile pic upload failed");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    signup,
    login,
    resetPassword,
    loading,
    error,
    checkAuth,
    userProfile,
    editUserProfile,
    editUserProfilePic
  };
}
