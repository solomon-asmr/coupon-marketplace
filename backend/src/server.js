// backend/src/server.js

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const errorHandler = require("./middlewares/errorHandler");

connectDB();

const app = express();

app.use(express.json());
app.use(cors());

// Test route (Milestone 1)
app.get("/", (req, res) => {
  res.json({ message: "Coupon Marketplace API is running!" });
});

// Error handler — MUST be LAST
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
