// backend/src/controllers/adminController.js

const productService = require("../services/productService");

// ============================================
// CREATE PRODUCT
// ============================================
// POST /api/admin/products
// The admin sends product data in the request body (req.body)
//
// Example request body:
// {
//   "name": "Amazon $100 Gift Card",
//   "description": "Redeemable Amazon gift card",
//   "image_url": "https://example.com/amazon.jpg",
//   "cost_price": 80,
//   "margin_percentage": 25,
//   "value_type": "STRING",
//   "value": "ABCD-1234-EFGH-5678"
// }

const createProduct = async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.body);

    // 201 = "Created" — the standard HTTP code for "new resource created"
    res.status(201).json(product);
  } catch (error) {
    // Pass the error to the global error handler
    next(error);
  }
};

// ============================================
// GET ALL PRODUCTS (Admin sees ALL — including sold ones)
// ============================================
// GET /api/admin/products

const getAllProducts = async (req, res, next) => {
  try {
    const products = await productService.getAllProducts();
    res.json(products);
  } catch (error) {
    next(error);
  }
};

// ============================================
// GET PRODUCT BY ID
// ============================================
// GET /api/admin/products/:id
// req.params.id contains the product ID from the URL

const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// ============================================
// UPDATE PRODUCT
// ============================================
// PUT /api/admin/products/:id

const updateProduct = async (req, res, next) => {
  try {
    const product = await productService.updateProduct(req.params.id, req.body);
    res.json(product);
  } catch (error) {
    next(error);
  }
};

// ============================================
// DELETE PRODUCT
// ============================================
// DELETE /api/admin/products/:id

const deleteProduct = async (req, res, next) => {
  try {
    await productService.deleteProduct(req.params.id);

    // 200 with a confirmation message
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
