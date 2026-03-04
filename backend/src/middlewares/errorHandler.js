// backend/src/middlewares/errorHandler.js

// ============================================
// GLOBAL ERROR HANDLER
// ============================================
// This middleware catches ANY error thrown in the app and
// sends a properly formatted JSON response.
//
// The task requires ALL errors to follow this format:
// { error_code: "ERROR_NAME", message: "Human readable message" }
//
// Without this, unhandled errors would crash the server or
// send ugly HTML error pages.
//
// How it works:
// When ANY route throws an error (or calls next(error)),
// Express skips all remaining routes and jumps to this handler.
// It's like a safety net under a trapeze artist.

const errorHandler = (err, req, res, next) => {
  // Log the error for debugging (only we see this, not the user)
  console.error("Error:", err.message);

  // If it's one of our custom AppError instances
  if (err.error_code) {
    return res.status(err.statusCode).json({
      error_code: err.error_code,
      message: err.message,
    });
  }

  // Handle Mongoose validation errors
  // (e.g., required field missing, value below minimum)
  if (err.name === "ValidationError") {
    return res.status(400).json({
      error_code: "VALIDATION_ERROR",
      message: err.message,
    });
  }

  // Handle invalid MongoDB ID format
  // (e.g., someone sends "abc" instead of a valid ObjectId)
  if (err.name === "CastError") {
    return res.status(400).json({
      error_code: "INVALID_ID",
      message: "The provided ID format is invalid",
    });
  }

  // For any other unexpected error
  // Don't expose internal error details in production!
  res.status(500).json({
    error_code: "INTERNAL_ERROR",
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "An unexpected error occurred",
  });
};

module.exports = errorHandler;
