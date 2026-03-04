// backend/src/services/productService.js

const productRepository = require("../repositories/productRepository");
const {
  NotFoundError,
  AlreadySoldError,
  PriceTooLowError,
  ValidationError,
} = require("../utils/errors");

// ============================================
// CREATE PRODUCT (Admin only)
// ============================================
// The admin provides: name, description, image_url, cost_price,
// margin_percentage, value_type, value
// The server CALCULATES: minimum_sell_price (via the model hook)
//
// SECURITY: We explicitly pick only allowed fields.
// This prevents "mass assignment" attacks where someone sneaks in
// extra fields like { is_sold: true } or { minimum_sell_price: 1 }

const createProduct = async (data) => {
  // Only allow these fields from the input
  const allowedData = {
    name: data.name,
    description: data.description,
    type: data.type || "COUPON",
    image_url: data.image_url,
    cost_price: data.cost_price,
    margin_percentage: data.margin_percentage,
    value_type: data.value_type,
    value: data.value,
  };

  // Basic validation
  if (!allowedData.name || !allowedData.description) {
    throw new ValidationError("Name and description are required");
  }

  if (!allowedData.image_url) {
    throw new ValidationError("Image URL is required");
  }

  if (allowedData.cost_price === undefined || allowedData.cost_price < 0) {
    throw new ValidationError("Cost price must be a non-negative number");
  }

  if (
    allowedData.margin_percentage === undefined ||
    allowedData.margin_percentage < 0
  ) {
    throw new ValidationError(
      "Margin percentage must be a non-negative number",
    );
  }

  if (!allowedData.value_type || !allowedData.value) {
    throw new ValidationError("Value type and value are required");
  }

  // Create the product (minimum_sell_price is auto-calculated in the model hook)
  const product = await productRepository.create(allowedData);
  return product;
};

// ============================================
// GET ALL PRODUCTS (Available/unsold)
// ============================================
// Used by both the customer frontend and reseller API
// Returns ONLY unsold products

const getAvailableProducts = async () => {
  const products = await productRepository.findAll({ is_sold: false });
  return products;
};

// ============================================
// GET ALL PRODUCTS (Admin view — includes sold ones)
// ============================================

const getAllProducts = async () => {
  const products = await productRepository.findAll();
  return products;
};

// ============================================
// GET PRODUCT BY ID
// ============================================

const getProductById = async (id) => {
  const product = await productRepository.findById(id);

  if (!product) {
    throw new NotFoundError();
  }

  return product;
};

// ============================================
// UPDATE PRODUCT (Admin only)
// ============================================
// Admin can update name, description, image_url, cost_price,
// margin_percentage, value_type, value
// If cost_price or margin_percentage change, we recalculate minimum_sell_price

const updateProduct = async (id, data) => {
  // First, check if the product exists
  const existingProduct = await productRepository.findById(id);
  if (!existingProduct) {
    throw new NotFoundError();
  }

  // Only allow specific fields to be updated (same security as create)
  const allowedUpdates = {};

  if (data.name !== undefined) allowedUpdates.name = data.name;
  if (data.description !== undefined)
    allowedUpdates.description = data.description;
  if (data.image_url !== undefined) allowedUpdates.image_url = data.image_url;
  if (data.value_type !== undefined)
    allowedUpdates.value_type = data.value_type;
  if (data.value !== undefined) allowedUpdates.value = data.value;

  // Handle pricing updates
  if (data.cost_price !== undefined) {
    if (data.cost_price < 0) {
      throw new ValidationError("Cost price cannot be negative");
    }
    allowedUpdates.cost_price = data.cost_price;
  }

  if (data.margin_percentage !== undefined) {
    if (data.margin_percentage < 0) {
      throw new ValidationError("Margin percentage cannot be negative");
    }
    allowedUpdates.margin_percentage = data.margin_percentage;
  }

  // If EITHER pricing field changed, recalculate minimum_sell_price
  // We need to use the new value if provided, otherwise use the existing value
  if (data.cost_price !== undefined || data.margin_percentage !== undefined) {
    const finalCostPrice =
      allowedUpdates.cost_price !== undefined
        ? allowedUpdates.cost_price
        : existingProduct.cost_price;

    const finalMarginPercentage =
      allowedUpdates.margin_percentage !== undefined
        ? allowedUpdates.margin_percentage
        : existingProduct.margin_percentage;

    allowedUpdates.minimum_sell_price =
      finalCostPrice * (1 + finalMarginPercentage / 100);
  }

  const updatedProduct = await productRepository.update(id, allowedUpdates);
  return updatedProduct;
};

// ============================================
// DELETE PRODUCT (Admin only)
// ============================================

const deleteProduct = async (id) => {
  const product = await productRepository.findById(id);

  if (!product) {
    throw new NotFoundError();
  }

  await productRepository.remove(id);
  return product;
};

// ============================================
// PURCHASE PRODUCT — Direct Customer
// ============================================
// Customer buys at the minimum_sell_price (no price negotiation)
//
// Steps:
// 1. Check if product exists
// 2. Check if already sold
// 3. Atomically mark as sold
// 4. Return the coupon value (the secret code!)

const purchaseDirectly = async (productId) => {
  // First, check if the product exists at all
  const product = await productRepository.findById(productId);

  if (!product) {
    throw new NotFoundError();
  }

  if (product.is_sold) {
    throw new AlreadySoldError();
  }

  // Atomically mark as sold
  // Even though we checked above, we use atomic purchase as the REAL guard
  // because between our check and the update, someone else might buy it
  const soldProduct = await productRepository.atomicPurchase(productId);

  // If null, someone beat us to it (race condition)
  if (!soldProduct) {
    throw new AlreadySoldError();
  }

  // Return purchase result with the secret coupon value
  return {
    product_id: soldProduct._id,
    final_price: soldProduct.minimum_sell_price,
    value_type: soldProduct.value_type,
    value: soldProduct.value,
  };
};

// ============================================
// PURCHASE PRODUCT — Reseller
// ============================================
// Reseller provides their resale price. We validate it's not below our minimum.
//
// Steps:
// 1. Check if product exists
// 2. Check if already sold
// 3. Validate reseller_price ≥ minimum_sell_price
// 4. Atomically mark as sold
// 5. Return the coupon value
//
// Analogy:
// You're selling lemonade for $1 minimum. A reseller comes and says:
// "I'll buy it for $1.50 and resell for $2" — OK, $1.50 ≥ $1 ✓
// "I'll buy it for $0.75" — NOPE, $0.75 < $1 ✗

const purchaseAsReseller = async (productId, resellerPrice) => {
  // Step 1 & 2: Check existence and sold status
  const product = await productRepository.findById(productId);

  if (!product) {
    throw new NotFoundError();
  }

  if (product.is_sold) {
    throw new AlreadySoldError();
  }

  // Step 3: Validate reseller price
  if (resellerPrice === undefined || resellerPrice === null) {
    throw new ValidationError("Reseller price is required");
  }

  if (resellerPrice < product.minimum_sell_price) {
    throw new PriceTooLowError(
      `Reseller price (${resellerPrice}) is below minimum sell price (${product.minimum_sell_price})`,
    );
  }

  // Step 4: Atomically mark as sold
  const soldProduct = await productRepository.atomicPurchase(productId);

  if (!soldProduct) {
    throw new AlreadySoldError();
  }

  // Step 5: Return purchase result
  return {
    product_id: soldProduct._id,
    final_price: resellerPrice,
    value_type: soldProduct.value_type,
    value: soldProduct.value,
  };
};

// Export all functions
module.exports = {
  createProduct,
  getAvailableProducts,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  purchaseDirectly,
  purchaseAsReseller,
};
