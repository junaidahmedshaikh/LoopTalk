const { getDB } = require("../configs/db");
const { ObjectId } = require("mongodb");
const COLLECTION_NAME = "users";
// Create a new conversation
const createConversation = async (req, res) => {
  try {
    res.json({
      success: true,
      message: "Conversation created successfully",
      data: { id: "conv_123" },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get all conversations for a user (with pagination)
const getUserConversations = async (req, res) => {
  try {
    console.log("getUserConversations - req.user:", req.user);
    const { userId } = req.user;
    console.log("getUserConversations - userId:", userId);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User ID not found in request",
      });
    }

    const users = await getDB()
      .collection(COLLECTION_NAME)
      .find(
        { _id: { $ne: new ObjectId(userId) } },
        { projection: { _id: 1, username: 1, avatarUrl: 1 } }
      )
      .toArray();

    console.log("getUserConversations - Found users:", users.length);
    res.json({ success: true, data: users });
  } catch (error) {
    console.log("getUserConversations - Error: ", error.message);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get one conversation by ID
const getConversationById = async (req, res) => {
  try {
    const { id } = req.params;
    console.log(id);
    res.json({
      success: true,
      message: "Conversation found",
      data: { id, messages: [] },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete a conversation
const deleteConversation = async (req, res) => {
  try {
    res.json({
      success: true,
      message: "Conversation deleted successfully",
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  createConversation,
  getUserConversations,
  getConversationById,
  deleteConversation,
};
