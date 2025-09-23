const { getDB } = require("../configs/db");
const { ObjectId } = require("mongodb");

class Message {
  constructor(data) {
    this.roomId = data.roomId;
    this.senderId = data.senderId;
    this.senderUsername = data.senderUsername;
    this.senderAvatarUrl = data.senderAvatarUrl;
    this.recipientId = data.recipientId; // For private messages
    this.text = data.text;
    this.type = data.type || "message"; // "message", "private", "system"
    this.timestamp = data.timestamp || Date.now();
    this.readBy = data.readBy || []; // Array of user IDs who have read the message
  }

  // Save message to database
  async save() {
    try {
      const db = getDB();
      const result = await db.collection("messages").insertOne({
        roomId: this.roomId,
        senderId: this.senderId,
        senderUsername: this.senderUsername,
        senderAvatarUrl: this.senderAvatarUrl,
        recipientId: this.recipientId,
        text: this.text,
        type: this.type,
        timestamp: this.timestamp,
        readBy: this.readBy,
        createdAt: new Date(),
      });
      return result.insertedId;
    } catch (error) {
      console.error("Error saving message:", error);
      throw error;
    }
  }

  // Get messages for a room
  static async getRoomMessages(roomId, limit = 20, skip = 0) {
    try {
      const db = getDB();
      const messages = await db
        .collection("messages")
        .find({ roomId: roomId })
        .sort({ timestamp: -1 })
        .limit(limit)
        .skip(skip)
        .toArray();

      return messages.reverse(); // Return in chronological order
    } catch (error) {
      console.error("Error fetching room messages:", error);
      throw error;
    }
  }

  // Get private messages between two users
  static async getPrivateMessages(userId1, userId2, limit = 20, skip = 0) {
    try {
      const db = getDB();
      const messages = await db
        .collection("messages")
        .find({
          type: "private",
          $or: [
            { senderId: userId1, recipientId: userId2 },
            { senderId: userId2, recipientId: userId1 },
          ],
        })
        .sort({ timestamp: -1 })
        .limit(limit)
        .skip(skip)
        .toArray();

      return messages.reverse(); // Return in chronological order
    } catch (error) {
      console.error("Error fetching private messages:", error);
      throw error;
    }
  }

  // Mark message as read
  static async markAsRead(messageId, userId) {
    try {
      const db = getDB();
      await db
        .collection("messages")
        .updateOne(
          { _id: new ObjectId(messageId) },
          { $addToSet: { readBy: userId } }
        );
    } catch (error) {
      console.error("Error marking message as read:", error);
      throw error;
    }
  }

  // Get unread message count for a user
  static async getUnreadCount(userId) {
    try {
      const db = getDB();
      const count = await db.collection("messages").countDocuments({
        $or: [
          { recipientId: userId, type: "private" },
          { roomId: { $exists: true }, type: "message" },
        ],
        readBy: { $ne: userId },
      });
      return count;
    } catch (error) {
      console.error("Error getting unread count:", error);
      throw error;
    }
  }
}

module.exports = Message;
