import jwt from "jsonwebtoken";

// if you use verify_token middleware on your API route,
// you can get the current logged in user with req.id
// Refer to backend/src/routes/api-users.js for examples.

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
