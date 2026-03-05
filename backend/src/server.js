// backend/src/server.js

// ============================================
// STEP 1: Load environment variables FIRST
// ============================================
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const errorHandler = require("./middlewares/errorHandler");

// Import route files
const adminRoutes = require("./routes/adminRoutes");
const resellerRoutes = require("./routes/resellerRoutes");
const customerRoutes = require("./routes/customerRoutes");

// ============================================
// STEP 2: Connect to database
// ============================================
connectDB();

// ============================================
// STEP 3: Create Express app
// ============================================
const app = express();

// ============================================
// STEP 4: Global middleware
// ============================================
app.use(express.json());
app.use(cors());

// ============================================
// STEP 5: Health check route
// ============================================
// A simple route to verify the server is running
// This is useful for Docker health checks and debugging
app.get("/", (req, res) => {
  res.json({ message: "Coupon Marketplace API is running!" });
});

// ============================================
// STEP 6: Connect routes to base paths
// ============================================
// This is where we tell Express:
// "Any URL starting with /api/admin/products → use adminRoutes"
// "Any URL starting with /api/v1/products → use resellerRoutes"
// "Any URL starting with /api/customer/products → use customerRoutes"
//
// So when someone visits:
//   POST /api/admin/products
// Express sees "/api/admin/products" matches the first line,
// then looks inside adminRoutes for a POST "/" route — and finds it!

app.use("/api/admin/products", adminRoutes);
app.use("/api/v1/products", resellerRoutes);
app.use("/api/customer/products", customerRoutes);

// ============================================
// STEP 7: Error handler (MUST be last)
// ============================================
app.use(errorHandler);

// ============================================
// STEP 8: Start server
// ============================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
