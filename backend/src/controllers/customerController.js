// backend/src/controllers/customerController.js

const productService = require("../services/productService");

// ============================================
// GET AVAILABLE PRODUCTS (Customer view)
// ============================================
// GET /api/customer/products
//
// Customers see available coupons with the display price
// (which is the minimum_sell_price — they can't negotiate)

const getAvailableProducts = async (req, res, next) => {
  try {
    const products = await productService.getAvailableProducts();

    // Transform for customer view
    const response = products.map((product) => ({
      id: product._id,
      name: product.name,
      description: product.description,
      image_url: product.image_url,
      price: product.minimum_sell_price,
    }));

    res.json(response);
  } catch (error) {
    next(error);
  }
};

// ============================================
// PURCHASE PRODUCT (Direct Customer)
// ============================================
// POST /api/customer/products/:productId/purchase
//
// Customer clicks "Buy" — no price negotiation.
// They pay the minimum_sell_price automatically.

const purchaseProduct = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const result = await productService.purchaseDirectly(productId);

    res.json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAvailableProducts,
  purchaseProduct,
};
