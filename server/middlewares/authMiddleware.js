const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    console.log("Auth middleware - Cookies:", req.cookies);
    console.log("Auth middleware - Headers:", req.headers.cookie);

    const token = req.cookies.token;
    if (!token) {
      console.log("Auth middleware - No token found");
      return res
        .status(401)
        .json({ success: false, message: "No token provided" });
    }

    console.log(
      "Auth middleware - Token found:",
      token.substring(0, 20) + "..."
    );
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    console.log("Auth middleware - Decoded user ID:", decoded.id);

    req.user = { userId: decoded.id };
    next();
  } catch (error) {
    console.log("Auth middleware error: ", error.message);
    return res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
};
module.exports = authMiddleware;
