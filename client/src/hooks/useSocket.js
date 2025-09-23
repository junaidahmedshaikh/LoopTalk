import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  connectSocket,
  disconnectSocket,
  setConnectionStatus,
  setCurrentRoom,
  addMessage,
  setMessages,
  setActiveUsers,
  addActiveUser,
  removeActiveUser,
  addTypingUser,
  removeTypingUser,
  addNotification,
} from "../utils/socketSlice";

export const useSocket = () => {
  const dispatch = useDispatch();
  const { socket, connected, currentRoom, messages, activeUsers, typingUsers } =
    useSelector((state) => state.socket);
  const user = useSelector((state) => state.user);
  const typingTimeoutRef = useRef(null);

  // Connect socket when user is available
  useEffect(() => {
    if (user && !socket) {
      // Get token from cookies or localStorage
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      if (token) {
        dispatch(connectSocket(token));
      }
    }

    return () => {
      if (socket) {
        dispatch(disconnectSocket());
      }
    };
  }, [user, socket, dispatch]);

  // Set up socket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleConnect = () => {
      console.log("Socket connected");
      dispatch(setConnectionStatus(true));

      // Authenticate with the server
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("token="))
        ?.split("=")[1];

      if (token) {
        socket.emit("authenticate", token);
      }
    };

    const handleDisconnect = () => {
      console.log("Socket disconnected");
      dispatch(setConnectionStatus(false));
    };

    const handleAuthenticated = (data) => {
      console.log("Socket authenticated:", data);
    };

    const handleAuthenticationError = (error) => {
      console.error("Socket authentication error:", error);
    };

    const handleNewMessage = (message) => {
      dispatch(addMessage(message));

      // Add notification if not focused on chat
      if (document.hidden) {
        dispatch(
          addNotification({
            type: "message",
            title: `New message from ${message.username}`,
            body: message.text,
            data: message,
          })
        );
      }
    };

    const handleUserList = (users) => {
      dispatch(setActiveUsers(users));
    };

    const handleUserJoined = (data) => {
      dispatch(addActiveUser(data.user));
      dispatch(
        addMessage({
          id: `system_${Date.now()}`,
          type: "system",
          text: data.message,
          timestamp: data.timestamp,
        })
      );
    };

    const handleUserLeft = (data) => {
      dispatch(removeActiveUser(data.user.id));
      dispatch(
        addMessage({
          id: `system_${Date.now()}`,
          type: "system",
          text: data.message,
          timestamp: data.timestamp,
        })
      );
    };

    const handleUserTyping = (data) => {
      dispatch(addTypingUser(data));
    };

    const handleUserStoppedTyping = (data) => {
      dispatch(removeTypingUser(data.userId));
    };

    const handlePrivateMessage = (message) => {
      dispatch(addMessage(message));

      // Add notification for private messages
      dispatch(
        addNotification({
          type: "private",
          title: `Private message from ${message.senderUsername}`,
          body: message.text,
          data: message,
        })
      );
    };

    // Add event listeners
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("authenticated", handleAuthenticated);
    socket.on("authentication_error", handleAuthenticationError);
    socket.on("newMessage", handleNewMessage);
    socket.on("userList", handleUserList);
    socket.on("userJoined", handleUserJoined);
    socket.on("userLeft", handleUserLeft);
    socket.on("userTyping", handleUserTyping);
    socket.on("userStoppedTyping", handleUserStoppedTyping);
    socket.on("privateMessage", handlePrivateMessage);

    // Cleanup
    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("authenticated", handleAuthenticated);
      socket.off("authentication_error", handleAuthenticationError);
      socket.off("newMessage", handleNewMessage);
      socket.off("userList", handleUserList);
      socket.off("userJoined", handleUserJoined);
      socket.off("userLeft", handleUserLeft);
      socket.off("userTyping", handleUserTyping);
      socket.off("userStoppedTyping", handleUserStoppedTyping);
      socket.off("privateMessage", handlePrivateMessage);
    };
  }, [socket, dispatch]);

  // Socket methods
  const joinRoom = (roomId) => {
    if (socket && connected) {
      socket.emit("joinRoom", roomId, (response) => {
        if (response.success) {
          dispatch(setCurrentRoom(roomId));
          dispatch(setMessages(response.messages));
          dispatch(setActiveUsers(response.users));
        } else {
          console.error("Failed to join room:", response.message);
        }
      });
    }
  };

  const sendMessage = (text) => {
    if (socket && connected && currentRoom) {
      socket.emit("chatMessage", { text }, (response) => {
        if (!response.success) {
          console.error("Failed to send message:", response.message);
        }
      });
    }
  };

  const sendPrivateMessage = (recipientId, text) => {
    if (socket && connected) {
      socket.emit("privateMessage", { recipientId, text }, (response) => {
        if (!response.success) {
          console.error("Failed to send private message:", response.message);
        }
      });
    }
  };

  const startTyping = () => {
    if (socket && connected && currentRoom) {
      socket.emit("typing");

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Stop typing after 3 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        stopTyping();
      }, 3000);
    }
  };

  const stopTyping = () => {
    if (socket && connected && currentRoom) {
      socket.emit("stopTyping");

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = null;
      }
    }
  };

  return {
    socket,
    connected,
    currentRoom,
    messages,
    activeUsers,
    typingUsers,
    joinRoom,
    sendMessage,
    sendPrivateMessage,
    startTyping,
    stopTyping,
  };
};
