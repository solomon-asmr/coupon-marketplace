// backend/src/utils/errors.js

// ============================================
// CUSTOM ERROR CLASSES
// ============================================
// Why custom errors? The task requires SPECIFIC error formats:
// { error_code: "ERROR_NAME", message: "Human readable message" }
//
// By creating custom error classes, we can attach error_code and
// statusCode (HTTP status) to each error, making it easy to
// handle them consistently.
//
// Analogy: Instead of yelling "SOMETHING WENT WRONG!" every time,
// we have specific signs:
// - "PRODUCT_NOT_FOUND" (404) — couldn't find it
// - "PRODUCT_ALREADY_SOLD" (409) — someone already bought it
// - "RESELLER_PRICE_TOO_LOW" (400) — you're trying to pay too little

class AppError extends Error {
  constructor(errorCode, message, statusCode) {
    super(message); // Call the parent Error class
    this.error_code = errorCode; // e.g., "PRODUCT_NOT_FOUND"
    this.statusCode = statusCode; // e.g., 404
  }
}

class NotFoundError extends AppError {
  constructor(message = "Product not found") {
    super("PRODUCT_NOT_FOUND", message, 404);
  }
}

class AlreadySoldError extends AppError {
  constructor(message = "Product has already been sold") {
    super("PRODUCT_ALREADY_SOLD", message, 409);
  }
}

class PriceTooLowError extends AppError {
  constructor(message = "Reseller price is below the minimum sell price") {
    super("RESELLER_PRICE_TOO_LOW", message, 400);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = "Missing or invalid authentication token") {
    super("UNAUTHORIZED", message, 401);
  }
}

class ValidationError extends AppError {
  constructor(message = "Validation failed") {
    super("VALIDATION_ERROR", message, 400);
  }
}

module.exports = {
  AppError,
  NotFoundError,
  AlreadySoldError,
  PriceTooLowError,
  UnauthorizedError,
  ValidationError,
};
