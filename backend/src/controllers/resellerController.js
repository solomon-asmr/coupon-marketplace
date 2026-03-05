// backend/src/controllers/resellerController.js

const productService = require("../services/productService");

// ============================================
// GET AVAILABLE PRODUCTS (Unsold only)
// ============================================
// GET /api/v1/products
//
// Returns products in the EXACT format the task specifies:
// {
//   "id": "uuid",
//   "name": "Amazon $100 Coupon",
//   "description": "Gift card",
//   "image_url": "https://...",
//   "price": 100.00
// }
//
// CRITICAL: Must NOT include cost_price or margin_percentage!
// Those are our internal business secrets.
// Only show the minimum_sell_price as "price".

const getAvailableProducts = async (req, res, next) => {
  try {
    const products = await productService.getAvailableProducts();

    // Transform products to match the required API format
    // We "shape" the data to only expose what resellers should see
    const response = products.map((product) => ({
      id: product._id,
      name: product.name,
      description: product.description,
      image_url: product.image_url,
      price: product.minimum_sell_price,
      // Notice: NO cost_price, NO margin_percentage!
    }));

    res.json(response);
  } catch (error) {
    next(error);
  }
};

// ============================================
// GET PRODUCT BY ID
// ============================================
// GET /api/v1/products/:productId
//
// Same format as above, but for a single product

const getProductById = async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.productId);

    // Transform to safe format (hide internal pricing)
    const response = {
      id: product._id,
      name: product.name,
      description: product.description,
      image_url: product.image_url,
      price: product.minimum_sell_price,
    };

    res.json(response);
  } catch (error) {
    next(error);
  }
};

// ============================================
// PURCHASE PRODUCT (Reseller)
// ============================================
// POST /api/v1/products/:productId/purchase
//
// Request body: { "reseller_price": 120.00 }
//
// The reseller says: "I want to buy this coupon, and I'll resell it for $120"
// We check: Is $120 >= our minimum ($100)? If yes, sale goes through.

const purchaseProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { reseller_price } = req.body;

    const result = await productService.purchaseAsReseller(
      productId,
      reseller_price,
    );

    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAvailableProducts,
  getProductById,
  purchaseProduct,
};
