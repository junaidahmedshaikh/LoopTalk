const express = require("express");
const router = express.Router();

router.get("/me", async (req, res) => {
  try {
    res.json({
      success: true,
      message: "User Me",
      data: req.user || null,
    });
  } catch (error) {
    console.log("Error: ", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    res.json({
      success: true,
      message: "User found",
      data: { id, username: "Sample User", avatarUrl: "/default-avatar.png" },
    });
  } catch (error) {
    console.log("Error: ", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

module.exports = router;
