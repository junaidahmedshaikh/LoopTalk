const express = require("express");
const Message = require("../models/Message");
const authMiddleware = require("../middlewares/authMiddleware");
const { ObjectId } = require("mongodb");

const router = express.Router();

// Get messages for a room
router.get("/room/:roomId", authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;
    const { limit = 20, skip = 0 } = req.query;

    const messages = await Message.getRoomMessages(
      roomId,
      parseInt(limit),
      parseInt(skip)
    );

    res.json({
      success: true,
      data: messages,
      count: messages.length,
    });
  } catch (error) {
    console.error("Error fetching room messages:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
});

// Get private messages between two users
router.get("/private/:userId", authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user.userId;
    const { limit = 20, skip = 0 } = req.query;

    const messages = await Message.getPrivateMessages(
      currentUserId,
      userId,
      parseInt(limit),
      parseInt(skip)
    );

    res.json({
      success: true,
      data: messages,
      count: messages.length,
    });
  } catch (error) {
    console.error("Error fetching private messages:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch private messages",
    });
  }
});

// Mark message as read
router.put("/:messageId/read", authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.userId;

    await Message.markAsRead(messageId, userId);

    res.json({
      success: true,
      message: "Message marked as read",
    });
  } catch (error) {
    console.error("Error marking message as read:", error);
    res.status(500).json({
      success: false,
      message: "Failed to mark message as read",
    });
  }
});

// Get unread message count
router.get("/unread/count", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const count = await Message.getUnreadCount(userId);

    res.json({
      success: true,
      data: { unreadCount: count },
    });
  } catch (error) {
    console.error("Error getting unread count:", error);
    res.status(500).json({
      success: false,
      message: "Failed to get unread count",
    });
  }
});

// Delete a message (only sender can delete)
router.delete("/:messageId", authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.userId;

    const { getDB } = require("../configs/db");
    const db = getDB();

    const result = await db.collection("messages").deleteOne({
      _id: new ObjectId(messageId),
      senderId: userId,
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Message not found or you don't have permission to delete it",
      });
    }

    res.json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete message",
    });
  }
});

module.exports = router;
