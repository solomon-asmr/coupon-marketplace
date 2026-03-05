// backend/src/routes/resellerRoutes.js

const express = require("express");
const router = express.Router();
const resellerController = require("../controllers/resellerController");
const authenticateReseller = require("../middlewares/auth");

// ============================================
// RESELLER ROUTES
// ============================================
// These are for external resellers who integrate via API.
// Base path: /api/v1/products
//
// IMPORTANT: All reseller routes require authentication!
// We apply the auth middleware to ALL routes in this router.
// This means every request to /api/v1/products/* must include
// a valid Bearer token.

// Apply auth middleware to ALL routes in this router
// Think of it as: "Before entering this section of the building,
// EVERYONE must show their badge"
router.use(authenticateReseller);

// GET  /api/v1/products                      → Get available (unsold) products
router.get("/", resellerController.getAvailableProducts);

// GET  /api/v1/products/:productId           → Get one product by ID
router.get("/:productId", resellerController.getProductById);

// POST /api/v1/products/:productId/purchase  → Purchase a product
router.post("/:productId/purchase", resellerController.purchaseProduct);

module.exports = router;
