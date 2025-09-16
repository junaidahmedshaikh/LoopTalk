const express = require("express");
const router = express.Router();

// send message (for fallback; prefer socket)
router.post("/conversations/:id/messages", async (req, res) => {
  try {
    res.send("send message");
  } catch (error) {
    console.log("Error: ", error.message);
  }
});

// edit message
router.put("/messages/:id", async (req, res) => {
  try {
    res.send("Eidt message");
  } catch (error) {
    console.log("Error: ", error.message);
  }
});

// delete message
router.delete("/messages/:id", async (req, res) => {
  try {
    res.send("Delete message");
  } catch (error) {
    console.log("Error: ", error.message);
  }
});

router.get(
  "/conversations/:id/messages?limit=50&before=<messageId|timestamp>",
  async (req, res) => {
    try {
      res.send("Register");
    } catch (error) {
      console.log("Error: ", error.message);
    }
  }
);

module.exports = router;
