// backend/src/routes/customerRoutes.js

const express = require("express");
const router = express.Router();
const customerController = require("../controllers/customerController");

// ============================================
// CUSTOMER ROUTES
// ============================================
// These are for direct customers on our website.
// Base path: /api/customer/products
//
// No authentication needed — customers are anonymous.
// They just browse and buy.

// GET  /api/customer/products                      → View available products
router.get("/", customerController.getAvailableProducts);

// POST /api/customer/products/:productId/purchase  → Buy a product
router.post("/:productId/purchase", customerController.purchaseProduct);

module.exports = router;
