// backend/src/config/db.js

// Import mongoose — our "translator" to talk to MongoDB
const mongoose = require("mongoose");

// This function connects to MongoDB
const connectDB = async () => {
  try {
    // mongoose.connect() tries to connect to the database
    // process.env.MONGODB_URI reads the address from our .env file
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    // If we can't connect to the database, shut down the app
    process.exit(1);
  }
};

// Export the function so other files can use it
module.exports = connectDB;
