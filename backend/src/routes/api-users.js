import express from "express";
import validator from "validator";
import { Types } from "mongoose";
import dotenv from "dotenv";
import axios from "axios";
dotenv.config();
import { UserInfo } from "../data/DB_schemas.js";
import jwt from "jsonwebtoken";
//password handler
import bcrypt, { hash } from "bcrypt";
import { verify_token } from "../middleware/verify_token.js";

/**
 * routes/api-users.js - Route handler for all user-related operations.
 *
 * Responsibilities:
 * - POST /signup             → Validates NZ phone number and street address (via OpenStreetMap
 *                                Nominatim geocoding), hashes password with bcrypt, saves new user
 * - POST /login              → Authenticates user, returns a signed JWT token
 * - POST /checkAuth          → Verifies JWT token and returns the current user's data
 * - POST /reset              → Resets a user's password by username (no email verification)
 * - GET  /profile            → Returns the logged-in user's profile (protected)
 * - POST /profile            → Updates phone number and address with re-geocoding (protected)
 * - POST /updateProfilePic   → Updates the user's profile picture URL (protected)
 * - GET  /                   → Returns all users (no auth guard)
 *
 * Connects to:
 * - data/DB_schemas.js         → UserInfo model
 * - middleware/verify_token.js → protects profile and updateProfilePic routes
 * - bcrypt                     → password hashing and comparison
 * - jsonwebtoken               → JWT creation (login) and verification (via middleware)
 * - axios                      → calls OpenStreetMap Nominatim API for address geocoding
 */

const router = express.Router();
router.use(express.json());
router.use(express.urlencoded({ extended: false }));

//Signup
router.post("/signup", async (req, res) => {
  let { userName, email, password, repeatPassword, ph_number, streetAddress, city, postCode } =
    req.body;

  const fullAddress = `${streetAddress}, ${city}, ${postCode}, New Zealand`;
  const geoResult = await validateAndGeocodeAddress(fullAddress);

  // House number + street name
  const addressPatterns = [
    /^[\dA-Za-z]+\s+[\w\s-]+$/,
    /(street|st|road|rd|avenue|ave|lane|ln|drive|dr)/i
  ];

  if (!addressPatterns.every((pattern) => pattern.test(streetAddress))) {
    return res.status(400).json({
      status: "FAILED",
      message:
        "The address must include the street name and the house number(for example:100 Queen Street)"
    });
  }
  if (!geoResult.isValid) {
    return res.status(400).json({
      //
      status: "FAILED",
      message:
        "The validity of the address cannot be verified. Please enter a real physical address"
    });
  }

  //// Use the verified standardized address
  streetAddress = geoResult.verifiedAddress;
  console.log("Constructed full address:", fullAddress);
  console.log("Geo Result:", geoResult);

  //Address verification and geocoding service function
  async function validateAndGeocodeAddress(fullAddress) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}&addressdetails=1`,
        {
          signal: controller.signal
        }
      );

      const validResult = response.data.find((result) => {
        const hasStreet = result.address?.road || result.address?.footway;
        const hasHouseNumber = result.address?.house_number;
        const hasCity = result.address?.city || result.address?.town;

        return (
          (result.type === "house" ||
            result.type === "residential" ||
            result.type === "building" ||
            result.type === "hostel" ||
            result.type === "apartments") && // It must be a specific building
          hasStreet &&
          hasHouseNumber &&
          hasCity
        );
      });

      if (!validResult) {
        return { isValid: false };
      }

      // Coordinate verification
      const lat = parseFloat(validResult.lat);
      const lon = parseFloat(validResult.lon);
      if (isNaN(lat) || isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
        return { isValid: false };
      }

      return {
        isValid: true,
        coordinates: [lon, lat],
        verifiedAddress: `${validResult.address.house_number} ${validResult.address.road}, ${validResult.address.city}`
      };
    } catch (error) {
      console.error("Details of geocoding errors:", {
        errorCode: error.code,
        message: error.message,
        responseStatus: error.response?.status
      });
      return {
        isValid: false,
        error: error.code === "ECONNABORTED" ? "Timeout" : "Address verification failed."
      };
    } finally {
      clearTimeout(timeout);
    }
  }

  if (
    userName == "" ||
    email == "" ||
    password == "" ||
    repeatPassword == "" ||
    ph_number == "" ||
    streetAddress == "" ||
    city == "" ||
    postCode == ""
  ) {
    res.status(400).json({
      status: "FAILED",
      message: "There's an empty field. Please check the form before register."
    });
  } else if (!/^[a-zA-Z0-9]+$/.test(userName)) {
    res.json({
      status: "FAILED",
      message: "Username must only contain letters, numbers and cannot be empty."
    });
  } else if (!validator.isEmail(email)) {
    res.json({
      status: "FAILED",
      message: "Invalid email entered"
    });
  } else if (password.length < 8) {
    res.json({
      status: "FAILED",
      message: "The password length should exceed 8 characters."
    });
  } else if (password != repeatPassword) {
    res.json({
      status: "FAILED",
      message:
        "Passwords did not match. Please make sure password and confirm password is the same. "
    });
  }
  // Match strings that start with 02, followed by one of the numbers 1, 2 or 7, and then 6 to 7 digits
  else if (!/^02[1|2|7]\d{6,7}$/.test(ph_number)) {
    res.json({
      status: "FAILED",
      message:
        "Invalid mobile number entered. Please enter a valid New Zealand mobile number starting with '02' and containing 9 or 10 digits (e.g., 02x xxx xxx or 02x xxx xxxx)."
    });
  } else {
    // checking if user already exists
    UserInfo.find({ email })
      .then((result) => {
        if (result.length) {
          res.status(409).json({
            status: "FAILED",
            message: "User with the provided email already exists"
          });
        } else {
          // create new user

          //password handling
          const saltRounds = 10;
          bcrypt
            .hash(password, saltRounds)
            .then((hashedPassword) => {
              const newUser = new UserInfo({
                userName,
                //name,
                email,
                password: hashedPassword,
                ph_number,
                address: {
                  coordinates: geoResult.coordinates,
                  streetAddress,
                  city,
                  postCode
                }
              });

              newUser
                .save()
                .then((result) => {
                  res.json({
                    status: "SUCCESS",
                    message: "Signup successful",
                    data: result
                  });
                })
                .catch((err) => {
                  console.error("The user failed to save.:", err);
                  res.status(500).json({
                    status: "FAILED",
                    message:
                      err.message ||
                      "The user failed to save. Please check the field format and uniqueness constraints"
                  });
                });
            })
            .catch((err) => {
              res.json({
                status: "FAILED",
                message: "An error occurred while hashing password!"
              });
            });
        }
      })
      .catch((err) => {
        res.json({
          status: "FAILED",
          message: "An error occurred while checking for existing email!"
        });
      });
  }
});

// Login
router.post("/login", async (req, res) => {
  let { userName, password } = req.body;
  userName = userName.trim();
  password = password.trim();

  // Check if the input is empty - Return 400
  if (userName === "" || password === "") {
    return res.status(400).json({
      status: "FAILED",
      message: "Username and password cannot be empty"
    });
  }

  try {
    // check if a user exists
    const user = await UserInfo.findOne({ userName });

    // The user does not exist - Return 401
    if (!user) {
      return res.status(401).json({
        status: "FAILED",
        message: "User not found"
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    // Password error - Return 401
    if (!isPasswordValid) {
      return res.status(401).json({
        status: "FAILED",
        message: "Invalid password"
      });
    }

    //create authentication token with username and id
    //token expires in 1 hour
    const token = jwt.sign(
      //payload data
      {
        userName: user.userName,
        id: user._id
      },
      process.env.TOKEN_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // Login successful - Return 200
    res.status(200).json({
      status: "SUCCESS",
      message: "Login successful",
      data: {
        id: user._id,
        userName: user.userName,
        email: user.email,
        token
      }
    });
  } catch (err) {
    // Other errors (such as database connection issues)  Return 500
    console.error("Login error:", err);
    res.status(500).json({
      status: "FAILED",
      message: "Internal server error"
    });
  }
});

// Route to check if the user is authenticated and retrieve their information
router.post("/checkAuth", verify_token, async (req, res) => {
  try {
    // Retrieve the currently logged-in user using the ID from the verified token
    const user = await UserInfo.findById(req.id);

    // If no user is found, respond with a 404 Not Found status
    if (!user) {
      res.status(404).send("user not found");
    } else {
      // If user exists, return user data as JSON
      return res.json(user);
    }
  } catch (err) {
    // In case of any errors (e.g., invalid ID format or DB error), return 404
    return res.status(404).send("user not found");
  }
});

// Define a route to handle password reset requests
router.post("/reset", async (req, res) => {
  let { userName, newPassword } = req.body;

  // Trim any whitespace from input fields
  userName = userName.trim();
  newPassword = newPassword.trim();

  try {
    // Check if the input is empty - Return 400
    if (userName === "") {
      return res.status(400).json({
        status: "FAILED",
        message: "Username cannot be empty"
      });
    }

    // Find the user by their username
    const user = await UserInfo.findOne({ userName });

    // If user doesn't exist, respond with 401 Unauthorized
    if (!user) {
      return res.status(401).json({
        status: "FAILED",
        message: "User not found"
      });
    } else {
      // Proceed to hash the new password
      const saltRounds = 10;

      bcrypt.hash(newPassword, saltRounds).then(async (hashedNewPassword) => {
        // Update the user's password with the newly hashed one
        await UserInfo.updateOne(
          { userName },
          {
            $set: {
              password: hashedNewPassword
            }
          }
        );
      });

      // Reset successful - Return 200
      return res.status(200).json({
        status: "SUCCESS",
        message: "Reset successful"
      });
    }
  } catch (err) {
    // Catch any unexpected server errors
    console.error("Reset password error:", err);
    return res.status(500).json({
      status: "FAILED",
      message: "Internal server error"
    });
  }
});

// Define a route to retrieve the profile of the currently logged-in user
router.get("/profile", verify_token, async (req, res) => {
  try {
    // Find the user in the database using the ID extracted from the token
    const loggedUser = await UserInfo.findOne({ _id: new Types.ObjectId(`${req.id}`) });

    // Return a successful response with the user's data
    return res.send({
      status: "SUCCESS",
      message: "Profile successful",
      data: {
        loggedUser
      }
    });
  } catch (err) {
    // Return an error response if something goes wrong during the process
    return res.send({
      success: false,
      message: `Error: ${err.message}`
    });
  }
});

// Endpoint to update user's profile info, including phone number and address
router.post("/profile", verify_token, async (req, res) => {
  let { ph_number, streetAddress, city, postCode } = req.body;

  // Combine full address for geocoding
  const fullAddress = `${streetAddress}, ${city}, ${postCode},New Zealand`;
  const geoResult = await validateAndGeocodeAddress(fullAddress);

  // Define address validation patterns:
  // 1. Ensure address starts with a number followed by a street name
  // 2. Ensure it contains common street keywords
  const addressPatterns = [
    /^[\dA-Za-z]+\s+[\w\s-]+$/,
    /(street|st|road|rd|avenue|ave|lane|ln|drive|dr)/i
  ];

  // If street address doesn't match patterns, return error
  if (!addressPatterns.every((pattern) => pattern.test(streetAddress))) {
    return res.status(400).json({
      status: "FAILED",
      message:
        "The address must include the street name and the house number(for example:100 Queen Street)"
    });
  }

  // If address couldn't be verified via geocoding API
  if (!geoResult.isValid) {
    return res.status(400).json({
      status: "FAILED",
      message:
        "The validity of the address cannot be verified. Please enter a real physical address"
    });
  }

  // Replace with verified, standardized address
  streetAddress = geoResult.verifiedAddress;

  // Inline helper function to validate and geocode the address using OpenStreetMap Nominatim API
  async function validateAndGeocodeAddress(fullAddress) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000); // Set timeout of 5s
    try {
      const response = await axios.get(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}&addressdetails=1`,
        {
          headers: { "User-Agent": "Your-App-Name" },
          signal: controller.signal
        }
      );

      // Look for a result with road, house number, and city
      const validResult = response.data.find((result) => {
        const hasStreet = result.address?.road || result.address?.footway;
        const hasHouseNumber = result.address?.house_number;
        const hasCity = result.address?.city || result.address?.town;

        return hasStreet && hasHouseNumber && hasCity;
      });

      if (!validResult) {
        return { isValid: false };
      }

      // Coordinate verification
      console.log("validateResult in update", validResult);

      // Extract and verify coordinates
      const lat = parseFloat(validResult.lat);
      const lon = parseFloat(validResult.lon);
      if (isNaN(lat) || isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
        return { isValid: false };
      }

      // Return validated result
      return {
        isValid: true,
        coordinates: [lon, lat],
        verifiedAddress: `${validResult.address.house_number} ${validResult.address.road}, ${validResult.address.city}`
      };
    } catch (error) {
      console.error("Details of geocoding errors:", {
        errorCode: error.code,
        message: error.message,
        responseStatus: error.response?.status
      });

      // Return failure with specific timeout messages
      return {
        isValid: false,
        error: error.code === "ECONNABORTED" ? "Timeout" : "Address verification failed."
      };
    } finally {
      clearTimeout(timeout); // Always clear the timeout
    }
  }

  try {
    // Basic form validation for empty fields
    if (ph_number == "" || streetAddress == "" || city == "" || postCode == "") {
      return res.status(400).json({
        status: "FAILED",
        message: "There's an empty field. Please check the form before register."
      });
    }
    // Match strings that start with 02, followed by one of the numbers 1, 2 or 7, and then 6 to 7 digits
    else if (!/^02[1|2|7]\d{6,7}$/.test(ph_number)) {
      return res.json({
        status: "FAILED",
        message:
          "Invalid mobile number entered. Please enter a valid New Zealand mobile number starting with '02' and containing 9 or 10 digits (e.g., 02x xxx xxx or 02x xxx xxxx)."
      });
    } else {
      // Check if user exists in DB using token-extracted ID
      const validateUser = await UserInfo.findById(req.id);

      // Build update object
      const updateObject = {
        address: {
          coordinates: geoResult.coordinates,
          streetAddress,
          city,
          postCode
        }
      };

      // Only update phone number if it's different
      if (validateUser.ph_number !== ph_number) {
        updateObject.ph_number = ph_number;
      }

      // Update user profile in DB
      const loggedUser = await UserInfo.updateOne(
        { _id: new Types.ObjectId(`${req.id}`) },
        {
          $set: updateObject
        }
      );

      // Return success response
      return res.send({
        status: "SUCCESS",
        message: "Profile successful",
        data: {
          loggedUser
        }
      });
    }
  } catch (err) {
    // Catch and report errors
    return res.send({
      success: false,
      message: `Error: ${err.message}`
    });
  }
});

router.get("/", async (req, res) => {
  const users = await UserInfo.find();
  res.json(users);
});

// Route to update the user's profile picture
router.post("/updateProfilePic", verify_token, async (req, res) => {
  // Destructure profile_picture from the request body
  let { profile_picture } = req.body;

  try {
    // Input validation: ensure the profile_picture is not empty
    if (profile_picture == "") {
      return res.status(400).json({
        status: "FAILED",
        message: "Profile picture is empty."
      });
    } else {
      // Find the user by ID (extracted from the verified token)
      const validateUser = await UserInfo.findById(req.id);

      // Update the profile_picture for the logged-in user
      const loggedUser = await UserInfo.updateOne(
        { _id: new Types.ObjectId(`${req.id}`) }, // filter by user ID
        {
          $set: { profile_picture } // set new profile picture
        }
      );

      // Respond with success message and update result
      return res.send({
        status: "SUCCESS",
        message: "Profile pic upload successful",
        data: {
          loggedUser
        }
      });
    }
  } catch (err) {
    // Handle any server or database errors
    return res.send({
      success: false,
      message: `Error: ${err.message}`
    });
  }
});

export default router;
