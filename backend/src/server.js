// backend/src/server.js

// ============================================
// STEP 1: Import everything we need
// ============================================

// dotenv loads our .env file FIRST (so all other code can use the secrets)
// .config() must be called before anything else that uses process.env
require("dotenv").config();

const express = require("express"); // Our web framework
const cors = require("cors"); // Allows frontend to talk to backend
const connectDB = require("./config/db"); // Our database connection function

// ============================================
// STEP 2: Connect to the database
// ============================================
connectDB();

// ============================================
// STEP 3: Create the Express app
// ============================================

// Think of this as "opening the restaurant doors"
const app = express();

// ============================================
// STEP 4: Set up "middleware" (things that run on EVERY request)
// ============================================

// This tells Express: "Understand JSON in request bodies"
// Without this, when someone sends JSON data, Express can't read it
app.use(express.json());

// This tells Express: "Allow requests from our React frontend"
// Without CORS, the browser blocks frontend from talking to backend
// (it's a security feature of browsers)
app.use(cors());

// ============================================
// STEP 5: Create a test route (we'll add real routes later)
// ============================================

// When someone visits http://localhost:5000/ they'll see this message
// Think of it as a "We're open!" sign on the door
app.get("/", (req, res) => {
  res.json({ message: "Coupon Marketplace API is running!" });
});

// ============================================
// STEP 6: Start the server
// ============================================

// Read the port from .env, or use 5000 as default
const PORT = process.env.PORT || 5000;

// app.listen() starts the server — like turning on the "OPEN" neon sign
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
