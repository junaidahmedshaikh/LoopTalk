// Set environment variables before starting the server
process.env.JWT_SECRET_KEY =
  "your-super-secret-jwt-key-here-make-it-long-and-random-12345";
process.env.MONGODB_URI = "mongodb://localhost:27017/looptalk";
process.env.PORT = "3000";

// Now start the server
require("./app.js");
