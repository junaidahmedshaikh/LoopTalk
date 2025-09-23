const jwt = require("jsonwebtoken");
const { getDB } = require("./configs/db");
const { ObjectId } = require("mongodb");
const Message = require("./models/Message");

// In-memory storage for active users and messages
const activeUsers = new Map(); // socketId -> user info
const roomUsers = new Map(); // roomId -> Set of socketIds
const messageHistory = new Map(); // roomId -> array of messages
const typingUsers = new Map(); // roomId -> Set of typing user info

// Helper function to get user from token
const getUserFromToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await getDB()
      .collection("users")
      .findOne({ _id: new ObjectId(decoded.id) });
    return user;
  } catch (error) {
    return null;
  }
};

// Helper function to format timestamp
const formatTimestamp = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// Helper function to get room users list
const getRoomUsersList = (roomId) => {
  const socketIds = roomUsers.get(roomId) || new Set();
  return Array.from(socketIds)
    .map((socketId) => activeUsers.get(socketId))
    .filter((user) => user !== undefined);
};

// Socket.IO event handlers
const setupSocketHandlers = (io) => {
  io.on("connection", async (socket) => {
    console.log("User connected:", socket.id);

    // Handle authentication
    socket.on("authenticate", async (token) => {
      try {
        const user = await getUserFromToken(token);
        if (user) {
          activeUsers.set(socket.id, {
            id: user._id.toString(),
            username: user.username,
            avatarUrl: user.avatarUrl,
            socketId: socket.id,
          });
          socket.emit("authenticated", { success: true, user: user });
          console.log(`User ${user.username} authenticated`);
        } else {
          socket.emit("authentication_error", { message: "Invalid token" });
        }
      } catch (error) {
        socket.emit("authentication_error", {
          message: "Authentication failed",
        });
      }
    });

    // Handle joining a room
    socket.on("joinRoom", async (roomId, callback) => {
      try {
        const user = activeUsers.get(socket.id);
        if (!user) {
          callback({ success: false, message: "Not authenticated" });
          return;
        }

        // Leave previous room if any
        if (socket.currentRoom) {
          socket.leave(socket.currentRoom);
          const prevRoomUsers = roomUsers.get(socket.currentRoom);
          if (prevRoomUsers) {
            prevRoomUsers.delete(socket.id);
            if (prevRoomUsers.size === 0) {
              roomUsers.delete(socket.currentRoom);
            } else {
              // Broadcast updated user list
              io.to(socket.currentRoom).emit(
                "userList",
                getRoomUsersList(socket.currentRoom)
              );
            }
          }
        }

        // Join new room
        socket.join(roomId);
        socket.currentRoom = roomId;

        // Add to room users
        if (!roomUsers.has(roomId)) {
          roomUsers.set(roomId, new Set());
        }
        roomUsers.get(roomId).add(socket.id);

        // Load message history from database
        const recentMessages = await Message.getRoomMessages(roomId, 20);

        // Broadcast user joined
        socket.to(roomId).emit("userJoined", {
          user: user,
          message: `${user.username} joined the room`,
          timestamp: Date.now(),
        });

        // Send room info to the user
        callback({
          success: true,
          roomId: roomId,
          messages: recentMessages,
          users: getRoomUsersList(roomId),
        });

        // Broadcast updated user list
        io.to(roomId).emit("userList", getRoomUsersList(roomId));

        console.log(`${user.username} joined room ${roomId}`);
      } catch (error) {
        callback({ success: false, message: "Failed to join room" });
      }
    });

    // Handle chat messages
    socket.on("chatMessage", async (data, callback) => {
      try {
        const user = activeUsers.get(socket.id);
        if (!user || !socket.currentRoom) {
          callback({ success: false, message: "Not in a room" });
          return;
        }

        // Create message object
        const messageData = {
          roomId: socket.currentRoom,
          senderId: user.id,
          senderUsername: user.username,
          senderAvatarUrl: user.avatarUrl,
          text: data.text,
          timestamp: Date.now(),
          type: "message",
        };

        // Save message to database
        const message = new Message(messageData);
        const messageId = await message.save();

        // Create response object with database ID
        const messageResponse = {
          id: messageId.toString(),
          roomId: socket.currentRoom,
          userId: user.id,
          username: user.username,
          avatarUrl: user.avatarUrl,
          text: data.text,
          timestamp: messageData.timestamp,
          type: "message",
        };

        // Broadcast message to room
        io.to(socket.currentRoom).emit("newMessage", messageResponse);

        callback({ success: true, messageId: messageId.toString() });
        console.log(
          `${user.username} sent message in room ${socket.currentRoom}`
        );
      } catch (error) {
        callback({ success: false, message: "Failed to send message" });
      }
    });

    // Handle private messages
    socket.on("privateMessage", async (data, callback) => {
      try {
        const user = activeUsers.get(socket.id);
        if (!user) {
          callback({ success: false, message: "Not authenticated" });
          return;
        }

        const { recipientId, text } = data;

        // Find recipient's socket
        let recipientSocket = null;
        for (const [socketId, userInfo] of activeUsers.entries()) {
          if (userInfo.id === recipientId) {
            recipientSocket = io.sockets.sockets.get(socketId);
            break;
          }
        }

        if (!recipientSocket) {
          callback({ success: false, message: "User not online" });
          return;
        }

        // Create message object
        const messageData = {
          roomId: null, // Private messages don't have roomId
          senderId: user.id,
          senderUsername: user.username,
          senderAvatarUrl: user.avatarUrl,
          recipientId: recipientId,
          text: text,
          timestamp: Date.now(),
          type: "private",
        };

        // Save message to database
        const message = new Message(messageData);
        const messageId = await message.save();

        // Create response object with database ID
        const messageResponse = {
          id: messageId.toString(),
          senderId: user.id,
          senderUsername: user.username,
          senderAvatarUrl: user.avatarUrl,
          recipientId: recipientId,
          text: text,
          timestamp: messageData.timestamp,
          type: "private",
        };

        // Send to recipient
        recipientSocket.emit("privateMessage", messageResponse);

        // Send confirmation to sender
        callback({ success: true, messageId: messageId.toString() });

        console.log(`${user.username} sent private message to ${recipientId}`);
      } catch (error) {
        callback({ success: false, message: "Failed to send private message" });
      }
    });

    // Handle typing indicators
    socket.on("typing", (data) => {
      const user = activeUsers.get(socket.id);
      if (!user || !socket.currentRoom) return;

      const roomId = socket.currentRoom;
      if (!typingUsers.has(roomId)) {
        typingUsers.set(roomId, new Set());
      }

      typingUsers.get(roomId).add({
        userId: user.id,
        username: user.username,
      });

      socket.to(roomId).emit("userTyping", {
        userId: user.id,
        username: user.username,
        roomId: roomId,
      });
    });

    socket.on("stopTyping", (data) => {
      const user = activeUsers.get(socket.id);
      if (!user || !socket.currentRoom) return;

      const roomId = socket.currentRoom;
      if (typingUsers.has(roomId)) {
        const typingSet = typingUsers.get(roomId);
        for (const typingUser of typingSet) {
          if (typingUser.userId === user.id) {
            typingSet.delete(typingUser);
            break;
          }
        }
      }

      socket.to(roomId).emit("userStoppedTyping", {
        userId: user.id,
        username: user.username,
        roomId: roomId,
      });
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      const user = activeUsers.get(socket.id);
      if (user) {
        console.log(`User ${user.username} disconnected`);

        // Remove from active users
        activeUsers.delete(socket.id);

        // Remove from room users and broadcast
        if (socket.currentRoom) {
          const roomUsersSet = roomUsers.get(socket.currentRoom);
          if (roomUsersSet) {
            roomUsersSet.delete(socket.id);
            if (roomUsersSet.size === 0) {
              roomUsers.delete(socket.currentRoom);
            } else {
              // Broadcast user left
              socket.to(socket.currentRoom).emit("userLeft", {
                user: user,
                message: `${user.username} left the room`,
                timestamp: Date.now(),
              });

              // Broadcast updated user list
              io.to(socket.currentRoom).emit(
                "userList",
                getRoomUsersList(socket.currentRoom)
              );
            }
          }
        }

        // Remove from typing users
        for (const [roomId, typingSet] of typingUsers.entries()) {
          for (const typingUser of typingSet) {
            if (typingUser.userId === user.id) {
              typingSet.delete(typingUser);
              if (typingSet.size === 0) {
                typingUsers.delete(roomId);
              }
              break;
            }
          }
        }
      }
    });
  });
};

module.exports = { setupSocketHandlers };
