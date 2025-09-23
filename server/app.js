const express = require("express");
const { connectToDB } = require("./configs/db");
const http = require("http");
const socketio = require("socket.io");
const authRoute = require("./routes/authRoute");
const userRoute = require("./routes/userRoute");
const conversationRoute = require("./routes/conversationRoute");
const messageRoute = require("./routes/messageRoute");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const app = express();
const server = http.createServer(app);
const io = socketio(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// Socket.IO logic
const { setupSocketHandlers } = require("./socketHandlers");
setupSocketHandlers(io);

// --- Middlewares ---
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
// --- Routes ---
app.use("/", authRoute);
app.use("/user", userRoute);
app.use("/", conversationRoute);
app.use("/messages", messageRoute);

// --- Connect to DB and start server ---
(async () => {
  try {
    await connectToDB(); // connect first
    server.listen(3000, () => console.log("Server running on port 3000"));
  } catch (err) {
    console.error("Failed to connect to DB:", err);
    process.exit(1); // exit process on failure
  }
})();
