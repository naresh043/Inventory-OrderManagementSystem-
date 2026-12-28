const mongoose = require("mongoose");

const connectDB = async () => {
  const dbUrl = process.env.DB_URL;

  if (!dbUrl) {
    console.error("DB_URL environment variable is not set");
    process.exit(1);
  }

  try {
    await mongoose.connect(dbUrl);
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
