const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User'); // Make sure this is imported

const protect = asyncHandler(async (req, res, next) => {
  console.log("Authorization Header:", req.headers.authorization);

  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      console.log("Token:", token);

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      console.log("Decoded:", decoded);

      // FIX: Use MongoDB instead of in-memory store
      req.user = await User.findById(decoded.id).select("-password");

      console.log("User:", req.user);

      if (!req.user) {
        res.status(401);
        throw new Error("Not authorized, user not found");
      }

      return next();
    } catch (err) {
      console.log("Auth Error:", err.message);
      res.status(401);
      throw new Error("Not authorized, token failed");
    }
  }

  console.log("No token provided");
  res.status(401);
  throw new Error("No token");
});

module.exports = { protect };