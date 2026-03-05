// backend/src/routes/adminRoutes.js

const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");

// ============================================
// ADMIN ROUTES
// ============================================
// These are for the shop owner (admin) to manage products.
// Base path: /api/admin/products
//
// REST principles (the task says "must follow REST principles"):
// - GET    = Read (retrieve data)
// - POST   = Create (add new data)
// - PUT    = Update (modify existing data)
// - DELETE = Delete (remove data)
//
// The URL should represent the RESOURCE (products), and
// the HTTP method represents the ACTION.

// POST   /api/admin/products        → Create a new product
router.post("/", adminController.createProduct);

// GET    /api/admin/products        → Get ALL products (including sold)
router.get("/", adminController.getAllProducts);

// GET    /api/admin/products/:id    → Get one specific product
router.get("/:id", adminController.getProductById);

// PUT    /api/admin/products/:id    → Update a product
router.put("/:id", adminController.updateProduct);

// DELETE /api/admin/products/:id    → Delete a product
router.delete("/:id", adminController.deleteProduct);

module.exports = router;
