// backend/src/repositories/productRepository.js

const Product = require("../models/Product");

// ============================================
// CREATE — Add a new product to the database
// ============================================
const create = async (productData) => {
  // Product.create() makes a new document and saves it to MongoDB
  // The pre('save') hook will automatically calculate minimum_sell_price
  const product = await Product.create(productData);
  return product;
};

// ============================================
// FIND ALL — Get all products
// ============================================
// The 'filter' parameter lets us pass conditions
// e.g., { is_sold: false } to get only unsold products
const findAll = async (filter = {}) => {
  const products = await Product.find(filter);
  return products;
};

// ============================================
// FIND BY ID — Get one specific product
// ============================================
const findById = async (id) => {
  const product = await Product.findById(id);
  return product;
};

// ============================================
// UPDATE — Change a product's fields
// ============================================
// { new: true } means "return the UPDATED product, not the old one"
// { runValidators: true } means "check the schema rules on update too"
const update = async (id, updateData) => {
  const product = await Product.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
  return product;
};

// ============================================
// DELETE — Remove a product from the database
// ============================================
const remove = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  return product;
};

// ============================================
// ATOMIC PURCHASE — The Most Important Function!
// ============================================
// This is where "atomicity" happens.
//
// PROBLEM:
// Imagine two customers click "buy" on the same coupon at the same time.
// Without atomicity:
//   1. Customer A checks: is it sold? → No
//   2. Customer B checks: is it sold? → No (A hasn't finished yet!)
//   3. Customer A marks it as sold ✓
//   4. Customer B marks it as sold ✓ — OOPS! Sold twice!
//
// SOLUTION:
// findOneAndUpdate does the CHECK and the UPDATE in ONE atomic step.
// It's like a single, indivisible action — nobody can sneak in between.
//
// Analogy: Think of it like a revolving door that only fits one person.
// Two people might approach it at the same time, but only one goes through.
// The other gets: "Sorry, already sold!"

const atomicPurchase = async (id) => {
  const product = await Product.findOneAndUpdate(
    {
      // CONDITIONS: Find a product that matches ALL of these
      _id: id, // Must be this specific product
      is_sold: false, // Must NOT be sold yet
    },
    {
      // ACTION: If found, do this update
      $set: { is_sold: true }, // Mark it as sold
    },
    {
      new: true, // Return the updated product (with is_sold: true)
    },
  );

  // If product is null, either:
  // - The product doesn't exist, OR
  // - It was already sold
  // The service layer will figure out which one
  return product;
};

// Export all functions so the service can use them
module.exports = {
  create,
  findAll,
  findById,
  update,
  remove,
  atomicPurchase,
};
