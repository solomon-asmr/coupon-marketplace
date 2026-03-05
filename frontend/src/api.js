// frontend/src/api.js

import axios from "axios";

// ============================================
// API BASE CONFIGURATION
// ============================================
// Create an axios "instance" with default settings.
//
// Why? Instead of writing the full URL every time:
//   axios.get('http://localhost:5000/api/customer/products')
//
// We create a pre-configured version:
//   api.get('/api/customer/products')
//
// The baseURL is empty because our nginx config (from Milestone 1)
// forwards /api/ requests to the backend automatically.
// So the frontend just calls /api/... and nginx routes it.

const api = axios.create({
  headers: {
    "Content-Type": "application/json",
  },
});

// ============================================
// ADMIN API CALLS
// ============================================

// Create a new product
export const createProduct = async (productData) => {
  const response = await api.post("/api/admin/products", productData);
  return response.data;
};

// Get ALL products (including sold ones)
export const getAllProducts = async () => {
  const response = await api.get("/api/admin/products");
  return response.data;
};

// Delete a product
export const deleteProduct = async (id) => {
  const response = await api.delete(`/api/admin/products/${id}`);
  return response.data;
};

// ============================================
// CUSTOMER API CALLS
// ============================================

// Get available (unsold) products
export const getAvailableProducts = async () => {
  const response = await api.get("/api/customer/products");
  return response.data;
};

// Purchase a product (direct customer)
export const purchaseProduct = async (productId) => {
  const response = await api.post(
    `/api/customer/products/${productId}/purchase`,
  );
  return response.data;
};

export default api;
