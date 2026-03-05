// backend/src/middlewares/auth.js

const { UnauthorizedError } = require("../utils/errors");

// ============================================
// RESELLER AUTHENTICATION MIDDLEWARE
// ============================================
// This middleware checks for a valid Bearer token in the request header.
//
// How HTTP headers work:
// When a reseller sends a request, they include extra info in "headers"
// (think of headers as the envelope, and the body as the letter inside).
//
// The Authorization header looks like:
//   Authorization: Bearer my-super-secret-token-123
//
// We need to:
// 1. Check if the header exists
// 2. Check if it starts with "Bearer "
// 3. Extract the token (everything after "Bearer ")
// 4. Compare it to our secret token from .env

const authenticateReseller = (req, res, next) => {
  // req.headers contains all HTTP headers
  // We look for the "authorization" header (lowercase in Express)
  const authHeader = req.headers.authorization;

  // Check 1: Does the header exist at all?
  if (!authHeader) {
    throw new UnauthorizedError("Authorization header is missing");
  }

  // Check 2: Does it start with "Bearer "?
  if (!authHeader.startsWith("Bearer ")) {
    throw new UnauthorizedError("Authorization header must start with Bearer");
  }

  // Extract the token — split "Bearer my-token" into ["Bearer", "my-token"]
  // and take the second part [1]
  const token = authHeader.split(" ")[1];

  // Check 3: Is the token empty?
  if (!token) {
    throw new UnauthorizedError("Token is missing");
  }

  // Check 4: Does it match our secret token?
  if (token !== process.env.RESELLER_TOKEN) {
    throw new UnauthorizedError("Invalid token");
  }

  // All checks passed! Let the request continue to the controller.
  // next() means "OK security guard, let them through"
  next();
};

module.exports = authenticateReseller;
