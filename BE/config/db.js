const mongoose = require("mongoose");

async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (typeof mongoUri !== "string" || mongoUri.trim() === "") {
    throw new Error(
      "Missing MONGODB_URI. Add it to BE/.env or run the server with an env file."
    );
  }

  await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${mongoose.connection.host}`);
}

module.exports = connectDB;
