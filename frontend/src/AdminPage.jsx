// frontend/src/AdminPage.jsx

import { useState, useEffect } from "react";
import { createProduct, getAllProducts, deleteProduct } from "./api";

function AdminPage() {
  // ============================================
  // STATE — The "whiteboards" that React watches
  // ============================================

  // The list of all products from the backend
  const [products, setProducts] = useState([]);

  // The form data for creating a new product
  // Each field matches what our backend expects
  const [form, setForm] = useState({
    name: "",
    description: "",
    image_url: "",
    cost_price: "",
    margin_percentage: "",
    value_type: "STRING",
    value: "",
  });

  // Feedback messages to show the user ("Product created!", "Error!", etc.)
  const [message, setMessage] = useState("");

  // Loading state — shows "Loading..." while fetching data
  const [loading, setLoading] = useState(false);

  // ============================================
  // FETCH PRODUCTS — Runs when the page first loads
  // ============================================
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getAllProducts();
      setProducts(data);
    } catch (error) {
      setMessage("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // HANDLE FORM INPUT CHANGES
  // ============================================
  // When the user types in any form field, this updates the state.
  //
  // e.target.name = which field changed (e.g., "name", "cost_price")
  // e.target.value = what the user typed
  //
  // The [e.target.name] syntax is called "computed property name" —
  // it dynamically sets the key. So if you type in the "name" field:
  // { ...form, name: "whatever you typed" }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ============================================
  // HANDLE FORM SUBMISSION — Creates a new product
  // ============================================
  const handleSubmit = async (e) => {
    // Prevent the default form behavior (which would refresh the page)
    e.preventDefault();

    try {
      // Convert price fields from strings to numbers
      // (HTML inputs always give strings, but our backend expects numbers)
      const productData = {
        ...form,
        cost_price: parseFloat(form.cost_price),
        margin_percentage: parseFloat(form.margin_percentage),
      };

      await createProduct(productData);

      // Show success message
      setMessage("Product created successfully!");

      // Clear the form (reset to empty)
      setForm({
        name: "",
        description: "",
        image_url: "",
        cost_price: "",
        margin_percentage: "",
        value_type: "STRING",
        value: "",
      });

      // Refresh the product list to show the new product
      fetchProducts();
    } catch (error) {
      // Show the error message from the backend
      const errorMsg =
        error.response?.data?.message || "Failed to create product";
      setMessage(errorMsg);
    }
  };

  // ============================================
  // HANDLE DELETE — Removes a product
  // ============================================
  const handleDelete = async (id) => {
    // Ask for confirmation before deleting
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await deleteProduct(id);
      setMessage("Product deleted successfully!");
      // Refresh the list
      fetchProducts();
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || "Failed to delete product";
      setMessage(errorMsg);
    }
  };

  // ============================================
  // RENDER — What the user sees
  // ============================================
  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>Admin Panel</h1>

      {/* ---- Feedback Message ---- */}
      {message && (
        <div
          style={{
            padding: "10px",
            marginBottom: "20px",
            backgroundColor: message.includes("success")
              ? "#d4edda"
              : "#f8d7da",
            border: "1px solid",
            borderColor: message.includes("success") ? "#c3e6cb" : "#f5c6cb",
            borderRadius: "4px",
            color: message.includes("success") ? "#155724" : "#721c24",
          }}
        >
          {message}
        </div>
      )}

      {/* ---- Create Product Form ---- */}
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "8px",
          padding: "20px",
          marginBottom: "30px",
        }}
      >
        <h2>Create New Coupon</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "10px" }}>
            <label>Name:</label>
            <br />
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            />
          </div>

          <div style={{ marginBottom: "10px" }}>
            <label>Description:</label>
            <br />
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            />
          </div>

          <div style={{ marginBottom: "10px" }}>
            <label>Image URL:</label>
            <br />
            <input
              type="text"
              name="image_url"
              value={form.image_url}
              onChange={handleChange}
              required
              style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            />
          </div>

          <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
            <div style={{ flex: 1 }}>
              <label>Cost Price:</label>
              <br />
              <input
                type="number"
                name="cost_price"
                value={form.cost_price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                style={{
                  width: "100%",
                  padding: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label>Margin %:</label>
              <br />
              <input
                type="number"
                name="margin_percentage"
                value={form.margin_percentage}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                style={{
                  width: "100%",
                  padding: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
            <div style={{ flex: 1 }}>
              <label>Value Type:</label>
              <br />
              <select
                name="value_type"
                value={form.value_type}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "8px",
                  boxSizing: "border-box",
                }}
              >
                <option value="STRING">STRING</option>
                <option value="IMAGE">IMAGE</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label>Coupon Value (secret code):</label>
              <br />
              <input
                type="text"
                name="value"
                value={form.value}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  padding: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            style={{
              padding: "10px 20px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            Create Coupon
          </button>
        </form>
      </div>

      {/* ---- Products Table ---- */}
      <h2>All Products</h2>

      {loading ? (
        <p>Loading...</p>
      ) : products.length === 0 ? (
        <p>No products yet. Create one above!</p>
      ) : (
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginTop: "10px",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#f8f9fa" }}>
              <th style={tableHeaderStyle}>Name</th>
              <th style={tableHeaderStyle}>Cost</th>
              <th style={tableHeaderStyle}>Margin %</th>
              <th style={tableHeaderStyle}>Min Price</th>
              <th style={tableHeaderStyle}>Sold</th>
              <th style={tableHeaderStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} style={{ borderBottom: "1px solid #ddd" }}>
                <td style={tableCellStyle}>{product.name}</td>
                <td style={tableCellStyle}>${product.cost_price}</td>
                <td style={tableCellStyle}>{product.margin_percentage}%</td>
                <td style={tableCellStyle}>${product.minimum_sell_price}</td>
                <td style={tableCellStyle}>
                  <span
                    style={{
                      color: product.is_sold ? "red" : "green",
                      fontWeight: "bold",
                    }}
                  >
                    {product.is_sold ? "SOLD" : "Available"}
                  </span>
                </td>
                <td style={tableCellStyle}>
                  <button
                    onClick={() => handleDelete(product._id)}
                    style={{
                      padding: "5px 10px",
                      backgroundColor: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// Simple style objects for the table
const tableHeaderStyle = {
  padding: "10px",
  textAlign: "left",
  borderBottom: "2px solid #dee2e6",
};

const tableCellStyle = {
  padding: "10px",
};

export default AdminPage;
