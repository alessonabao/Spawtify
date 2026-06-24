import jwt from "jsonwebtoken";

// if you use verify_token middleware on your API route,
// you can get the current logged in user with req.id
// Refer to backend/src/routes/api-users.js for examples.

/**
 * middleware/verify_token.js - JWT authentication middleware.
 *
 * Responsibilities:
 * - Reads the Bearer token from the Authorization request header
 * - Verifies the token against TOKEN_SECRET from .env
 * - Attaches the decoded user ID to req.id for use in downstream route handlers
 * - Rejects requests with missing or invalid tokens before they reach the route
 *
 * Usage:
 *   import { verify_token } from "../middleware/verify_token.js";
 *   router.get("/protected-route", verify_token, async (req, res) => {
 *     const userId = req.id; // available after middleware runs
 *   });
 *
 * Connects to:
 * - routes/api-users.js → applied to /profile, /checkAuth, /updateProfilePic
 * - .env                → TOKEN_SECRET
 */

// middleware function to verify the JWT token
export const verify_token = (req, res, next) => {
  // you get the token from your headers
  let token = "";

  if (req.headers.authorization) {
    token = req.headers.authorization.split(" ")[1];
  }

  // check if token is set, meaning user is logged in
  if (!token) {
    return res.status(500).json({
      status: "FAILED",
      message: "Token not found."
    });
  }

  try {
    // check if token is verified by JWT
    const decodedToken = jwt.verify(token, process.env.TOKEN_SECRET);

    if (!decodedToken) {
      return res.status(500).json({
        status: "FAILED",
        message: "Token not verified."
      });
    } else {
      // refer to the req.id to find user
      req.id = decodedToken.id;

      // Proceed to the next middleware or route handler
      next();
    }
  } catch (err) {
    return res.status(500).json({
      status: "FAILED",
      message: "Token error"
    });
  }
};
