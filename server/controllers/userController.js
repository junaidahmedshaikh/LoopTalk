require("dotenv").config();
const { getDB } = require("../configs/db");
const { ObjectId } = require("mongodb");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const COLLECTION_NAME = "users";
// Functions to interact with users collection
const registerUser = async (req, res) => {
  try {
    const { username, email, password, avatarUrl } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    // Check if user already exists
    const existingUser = await getDB()
      .collection(COLLECTION_NAME)
      .findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    let passwordHash = await bcrypt.hash(password, 10);
    const result = await getDB()
      .collection(COLLECTION_NAME)
      .insertOne({
        username,
        email: normalizedEmail,
        passwordHash,
        avatarUrl: avatarUrl || "/default-avatar.png",
        createdAt: new Date(),
      });

    // Create JWT token for auto-login after registration
    const jwtToken = jwt.sign(
      { id: result.insertedId },
      process.env.JWT_SECRET_KEY
    );
    res.cookie("token", jwtToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });

    res.json({
      success: true,
      message: "User registered successfully",
      data: {
        _id: result.insertedId,
        username,
        avatarUrl: avatarUrl || "/default-avatar.png",
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// Login (authenticate + JWT)
const findUser = async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await getDB()
    .collection(COLLECTION_NAME)
    .findOne({ email: normalizedEmail });

  if (!user) {
    return res
      .status(401)
      .json({ error: "Invalid credentials", details: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return res
      .status(401)
      .json({ error: "Invalid credentials", details: "Password mismatch" });
  }
  const jwtToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET_KEY);
  res.cookie("token", jwtToken, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
  });
  res.json({
    message: "Login Successful",
    data: { _id: user._id, username: user.username, avatarUrl: user.avatarUrl },
  });
};

const logoutUser = async (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
};

module.exports = { registerUser, findUser, logoutUser };
