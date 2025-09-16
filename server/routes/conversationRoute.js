const express = require("express");
const {
  getUserConversations,
  getConversationById,
} = require("../controllers/conversationController");
const authMiddleware = require("../middlewares/authMiddleware");

// POST /conversations → createConversation
// GET /users/:userId/conversations → getConversationsByUser
// DELETE /users/:userId/conversations/:conversationId → deleteConversationByUser
const router = express.Router();
// create conversation (type, participants)
router.post("/conversation", async (req, res) => {
  try {
    res.send("conversations Post");
  } catch (error) {
    console.log("Error: ", error.message);
  }
});
//  list user's conversations (with pagination)
router.get("/conversations", authMiddleware, getUserConversations);
// GET /conversations/:conversationId → getConversationByUserAndId
router.get("/conversations/:id", getConversationById);

module.exports = router;
