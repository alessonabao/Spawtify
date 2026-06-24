import { useState, useEffect } from "react";
import useAuth from "../hooks/useAuth";
import useS3Uploader from "../hooks/useS3Uploader";
import spawtifyIcon from "/spawtifyIcon.png";
import { useNavigate } from "react-router-dom";

/**
 * pages/ProfilePage.jsx - Profile management page for the logged-in user.
 *
 * What it does:
 * - Fetches and displays the currently logged-in user's profile data
 *   (username, email, phone number, address, profile picture)
 * - Allows the user to update their phone number and address,
 *   which re-geocodes the new address via the backend before saving
 * - Allows the user to upload a new profile picture, which is first
 *   uploaded to S3 and then the resulting URL is saved to the database
 * - Redirects unauthenticated users to the login page
 *
 * Hooks used:
 * - useAuth()        → provides userProfile(), editUserProfile(),
 *                      editUserProfilePic(), and checkAuth() for
 *                      fetching and updating user data
 * - useS3Uploader()  → uploads the new profile picture to S3
 *                      before saving the URL to the database
 *
 * Connects to:
 * - hooks/useAuth.js        → GET /api/users/profile
 *                             POST /api/users/profile
 *                             POST /api/users/updateProfilePic
 *                             POST /api/users/checkAuth
 * - hooks/useS3Uploader.js  → GET /api/s3, then PUT directly to S3
 */

export default function ProfilePage() {
  const { userProfile, error, editUserProfile, editUserProfilePic } = useAuth();

  // Initializing user data and form state
  const [user, setUser] = useState({
    userName: "",
    email: "",
    ph_number: "",
    address: {
      streetAddress: "",
      city: "",
      postCode: ""
    },
    profile_picture: spawtifyIcon // Default profile picture
  });

  // State to track if the user can edit their profile
  const [isEditable, setIsEditable] = useState(false);

  // State for handling profile pic uploads
  const [formData, setFormData] = useState({
    previewUrl: spawtifyIcon,
    file: null
  });

  // S3 uploader function for handling image uploads
  const { uploadToS3 } = useS3Uploader();
  const navigate = useNavigate();

  // Fetches user profile data on mount and sets user info and profile picture preview if available
  useEffect(() => {
    async function fetchData() {
      const response = await userProfile();

      setUser(response.data.loggedUser);
      if (response.data.loggedUser.profile_picture) {
        setFormData({ previewUrl: response.data.loggedUser.profile_picture });
      }
    }
    fetchData();
  }, []);

  // Redirects to home page if a token error is detected
  useEffect(() => {
    if (error === "Token error") {
      navigate("/");
    }
  }, [error]);

  // enables textbox edit when the user wants to edit their info
  const handleEditProfile = (e) => {
    e.preventDefault();

    setIsEditable(true);
  };

  // Saves updated profile info by sending form data to the server and disables editing in the form
  const handleSaveProfileChanges = async (e) => {
    e.preventDefault();

    const data = new FormData(e.target);

    const formData = {
      ph_number: data.get("ph_number").trim(),
      streetAddress: data.get("streetAddress").trim(),
      city: data.get("city").trim(),
      postCode: data.get("postCode").trim()
    };

    const response = await editUserProfile(formData);
    setIsEditable(false);
  };

  // Updates form data with selected image file and sets a preview URL
  function handleImageChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      previewUrl: URL.createObjectURL(file),
      file: file
    }));
  }

  // Uploads selected profile picture to S3 and updates user profile with the image URL
  const handleUploadProfilePic = async (e) => {
    e.preventDefault();

    let uploadedImageUrl = "";

    if (formData.file) {
      try {
        uploadedImageUrl = await uploadToS3(formData.file);
        await editUserProfilePic({ profile_picture: uploadedImageUrl });
      } catch (err) {
        setErrors(["Failed to upload image. Try again."]);
        return;
      }
    }
  };

  return (
    <div className="py-10 bg-white">
      <div className="px-6 mx-auto text-center max-w-7xl lg:px-8">
        {/*  Displays a profile section with a conditional error message if an error exists */}
        <div className="max-w-2xl mx-auto">
          <h3 className="text-3xl font-bold tracking-tight text-[#ff9689] sm:text-4x1">Profile</h3>
        </div>
        {error && (
          <>
            {error == "Profile pic upload successful" ? (
              " "
            ) : (
              <div className="bg-red-100 border border-red-400 text-red-700 mt-8 px-4 py-3 md:ml-35 md:mr-35 md:mb-15 sm:ml-40 sm:mr-40 sm:mb-15 rounded relative">
                {error}
              </div>
            )}
          </>
        )}

        <div className="mt-15 mx-auto max-w-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 2xl::grid-cols-2 gap-x-8 gap-y-16 lg:mx-0 lg:max-w-none">
          {/* Form 1 - allows user to change their profile picture */}
          <form id="picUpload" onSubmit={(e) => handleUploadProfilePic(e)}>
            <div>
              <img
                src={formData.previewUrl}
                alt="Profile Picture"
                className="rounded-full w-42 h-42 mx-auto mb-4 transition-transform duration-300 hover:scale-105 ring ring-gray-300"
              />
              <input
                type="file"
                name="upload_profile"
                accept="image/*"
                onChange={handleImageChange}
                id="upload_profile"
                hidden
                required
              />

              <label for="upload_profile" class="inline-flex items-center">
                <svg
                  data-slot="icon"
                  className="w-5 h-5 text-[#ff9689]"
                  fill="none"
                  strokeWidth="1.5"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"
                  />
                </svg>
              </label>
            </div>
            <button
              type="submit"
              class="text-white bg-gradient-to-br from-orange-400 to-pink-500 hover:bg-gradient-to-bl focus:ring-1 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
            >
              Save Profile Picture
            </button>
          </form>
          <div className="text-left">
            {/* Form 2 - allows user to change their mobile number and address */}
            <form
              id="userProfile"
              onSubmit={(e) => handleSaveProfileChanges(e)}
              class="max-w-md mx-auto"
            >
              <div class="relative z-0 w-full mb-5 group">
                <input
                  type="username"
                  name="userName"
                  defaultValue={user.userName}
                  class="block py-2.5 px-0 w-full text-sm text-gray-500 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                  placeholder=" "
                  disabled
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
                  defaultValue={user.email}
                  class="block py-2.5 px-0 w-full text-sm text-gray-500 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                  placeholder=" "
                  disabled
                />
                <label
                  for="email"
                  class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                >
                  Email address
                </label>
              </div>

              <div class="relative z-0 w-full mb-5 group">
                {isEditable ? (
                  <input
                    type="tel"
                    name="ph_number"
                    defaultValue={user.ph_number}
                    class="block py-2.5 px-0 w-full text-sm text-[#ff9689] bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                    placeholder=" "
                  />
                ) : (
                  <input
                    type="tel"
                    name="ph_number_disabled"
                    defaultValue={user.ph_number}
                    class="block py-2.5 px-0 w-full text-sm text-gray-500 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                    placeholder=" "
                    disabled
                  />
                )}
                <label
                  for="ph_number"
                  class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                >
                  Mobile number
                </label>
              </div>

              <div class="relative z-0 w-full mb-5 group">
                {isEditable ? (
                  <input
                    type="text"
                    name="streetAddress"
                    defaultValue={user.address.streetAddress}
                    class="block py-2.5 px-0 w-full text-sm text-[#ff9689] bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                    placeholder=" "
                  />
                ) : (
                  <input
                    type="text"
                    name="streetAddress_disabled"
                    defaultValue={user.address.streetAddress}
                    class="block py-2.5 px-0 w-full text-sm text-gray-500 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                    placeholder=" "
                    disabled
                  />
                )}
                <label
                  for="streetAddress"
                  class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                >
                  Street Address
                </label>
              </div>

              <div class="grid md:grid-cols-2 md:gap-6">
                <div class="relative z-0 w-full mb-5 group">
                  {isEditable ? (
                    <input
                      type="text"
                      name="city"
                      defaultValue={user.address.city}
                      class="block py-2.5 px-0 w-full text-sm text-[#ff9689] bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                      placeholder=" "
                    />
                  ) : (
                    <input
                      type="city"
                      name="city_disabled"
                      defaultValue={user.address.city}
                      class="block py-2.5 px-0 w-full text-sm text-gray-500 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                      placeholder=" "
                      disabled
                    />
                  )}
                  <label
                    for="city"
                    class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                  >
                    City
                  </label>
                </div>
                <div class="relative z-0 w-full mb-5 group">
                  {isEditable ? (
                    <input
                      type="number"
                      name="postCode"
                      defaultValue={user.address.postCode}
                      class="block py-2.5 px-0 w-full text-sm text-[#ff9689] bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                      placeholder=" "
                    />
                  ) : (
                    <input
                      type="postCode"
                      name="postCode_disabled"
                      defaultValue={user.address.postCode}
                      class="block py-2.5 px-0 w-full text-sm text-gray-500 bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-[#ff9689] peer"
                      placeholder=" "
                      disabled
                    />
                  )}
                  <label
                    for="postCode"
                    class="peer-focus:font-medium absolute text-sm text-gray-500 dark:text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:start-0 rtl:peer-focus:translate-x-1/4 rtl:peer-focus:left-auto peer-focus:text-[#ff9689] peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                  >
                    Postcode
                  </label>
                </div>
              </div>
              <div className="mt-15 mx-auto max-w-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 2xl::grid-cols-2 gap-x-8 gap-y-16 lg:mx-0 lg:max-w-none">
                <button
                  onClick={(e) => handleEditProfile(e)}
                  class="text-white w-full bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-1 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
                >
                  Edit Profile
                </button>
                <button
                  type="submit"
                  class="text-white w-full bg-gradient-to-br from-pink-500 to-orange-400 hover:bg-gradient-to-bl focus:ring-1 focus:ring-pink-200 dark:focus:ring-pink-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
