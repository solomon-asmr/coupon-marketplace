// frontend/src/CustomerPage.jsx

import { useState, useEffect } from "react";
import { getAvailableProducts, purchaseProduct } from "./api";

function CustomerPage() {
  // ============================================
  // STATE
  // ============================================

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Stores the purchased coupon value to display to the user
  // { productId: { value_type, value, final_price } }
  const [purchasedCoupons, setPurchasedCoupons] = useState({});

  // ============================================
  // FETCH PRODUCTS — On page load
  // ============================================
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getAvailableProducts();
      setProducts(data);
    } catch (error) {
      setMessage("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // HANDLE PURCHASE
  // ============================================
  // When customer clicks "Buy":
  // 1. Call the backend to purchase
  // 2. Show the coupon value (the secret code!)
  // 3. Remove the product from the available list

  const handlePurchase = async (productId) => {
    if (!window.confirm("Are you sure you want to purchase this coupon?")) {
      return;
    }

    try {
      const result = await purchaseProduct(productId);

      // Store the coupon value to display it
      setPurchasedCoupons({
        ...purchasedCoupons,
        [productId]: result,
      });

      setMessage("Purchase successful! Your coupon code is shown below.");

      // Remove the purchased product from the available list
      setProducts(products.filter((p) => p.id !== productId));
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Purchase failed";
      setMessage(errorMsg);
    }
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>
      <h1>Coupon Marketplace</h1>

      {/* ---- Feedback Message ---- */}
      {message && (
        <div
          style={{
            padding: "10px",
            marginBottom: "20px",
            backgroundColor: message.includes("successful")
              ? "#d4edda"
              : "#f8d7da",
            border: "1px solid",
            borderColor: message.includes("successful") ? "#c3e6cb" : "#f5c6cb",
            borderRadius: "4px",
            color: message.includes("successful") ? "#155724" : "#721c24",
          }}
        >
          {message}
        </div>
      )}

      {/* ---- Purchased Coupon Codes (revealed after purchase) ---- */}
      {Object.keys(purchasedCoupons).length > 0 && (
        <div
          style={{
            border: "2px solid #28a745",
            borderRadius: "8px",
            padding: "15px",
            marginBottom: "20px",
            backgroundColor: "#f0fff0",
          }}
        >
          <h2 style={{ marginTop: 0 }}>Your Purchased Coupons</h2>
          {Object.values(purchasedCoupons).map((coupon) => (
            <div
              key={coupon.product_id}
              style={{
                padding: "10px",
                marginBottom: "10px",
                backgroundColor: "white",
                borderRadius: "4px",
                border: "1px solid #ddd",
              }}
            >
              <p>
                <strong>Price Paid:</strong> ${coupon.final_price}
              </p>
              <p>
                <strong>Type:</strong> {coupon.value_type}
              </p>
              <p
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  color: "#28a745",
                  backgroundColor: "#e8f5e9",
                  padding: "10px",
                  borderRadius: "4px",
                  textAlign: "center",
                }}
              >
                {coupon.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ---- Available Products Grid ---- */}
      <h2>Available Coupons</h2>

      {loading ? (
        <p>Loading...</p>
      ) : products.length === 0 ? (
        <p>No coupons available at the moment.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            gap: "20px",
          }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "15px",
                textAlign: "center",
              }}
            >
              {/* Product Image */}
              <img
                src={product.image_url}
                alt={product.name}
                style={{
                  width: "100%",
                  height: "150px",
                  objectFit: "cover",
                  borderRadius: "4px",
                  backgroundColor: "#f0f0f0",
                }}
                onError={(e) => {
                  // If image fails to load, show a placeholder
                  e.target.style.display = "none";
                }}
              />

              {/* Product Info */}
              <h3 style={{ margin: "10px 0 5px" }}>{product.name}</h3>
              <p style={{ color: "#666", fontSize: "14px" }}>
                {product.description}
              </p>

              {/* Price */}
              <p
                style={{
                  fontSize: "24px",
                  fontWeight: "bold",
                  color: "#007bff",
                  margin: "10px 0",
                }}
              >
                ${product.price}
              </p>

              {/* Buy Button */}
              <button
                onClick={() => handlePurchase(product.id)}
                style={{
                  width: "100%",
                  padding: "10px",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "16px",
                }}
              >
                Buy Now
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CustomerPage;
