const express = require("express");
const router = express.Router();

router.get("/me", async (req, res) => {
  try {
    res.send("User Me");
  } catch (error) {
    console.log("Error: ", error.message);
  }
});
router.get("/:id", async (req, res) => {
  try {
    res.send("User Id");
  } catch (error) {
    console.log("Error: ", error.message);
  }
});

module.exports = router;
