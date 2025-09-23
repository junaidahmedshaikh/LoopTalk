import { createSlice } from "@reduxjs/toolkit";
import { io } from "socket.io-client";
import { BASE_URL } from "./constant";

const initialState = {
  socket: null,
  connected: false,
  currentRoom: null,
  messages: [],
  activeUsers: [],
  typingUsers: [],
  notifications: [],
};

const socketSlice = createSlice({
  name: "socket",
  initialState,
  reducers: {
    connectSocket: (state, action) => {
      if (!state.socket) {
        const token = action.payload;
        state.socket = io(BASE_URL, {
          autoConnect: true,
          auth: { token },
        });
        state.connected = true;
      }
    },
    disconnectSocket: (state) => {
      if (state.socket) {
        state.socket.disconnect();
        state.socket = null;
        state.connected = false;
        state.currentRoom = null;
        state.messages = [];
        state.activeUsers = [];
        state.typingUsers = [];
      }
    },
    setConnectionStatus: (state, action) => {
      state.connected = action.payload;
    },
    setCurrentRoom: (state, action) => {
      state.currentRoom = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    setActiveUsers: (state, action) => {
      state.activeUsers = action.payload;
    },
    addActiveUser: (state, action) => {
      const user = action.payload;
      if (!state.activeUsers.find((u) => u.id === user.id)) {
        state.activeUsers.push(user);
      }
    },
    removeActiveUser: (state, action) => {
      const userId = action.payload;
      state.activeUsers = state.activeUsers.filter((u) => u.id !== userId);
    },
    setTypingUsers: (state, action) => {
      state.typingUsers = action.payload;
    },
    addTypingUser: (state, action) => {
      const user = action.payload;
      if (!state.typingUsers.find((u) => u.userId === user.userId)) {
        state.typingUsers.push(user);
      }
    },
    removeTypingUser: (state, action) => {
      const userId = action.payload;
      state.typingUsers = state.typingUsers.filter((u) => u.userId !== userId);
    },
    addNotification: (state, action) => {
      state.notifications.push({
        id: Date.now(),
        ...action.payload,
        timestamp: Date.now(),
      });
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (n) => n.id !== action.payload
      );
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
  },
});

export const {
  connectSocket,
  disconnectSocket,
  setConnectionStatus,
  setCurrentRoom,
  addMessage,
  setMessages,
  setActiveUsers,
  addActiveUser,
  removeActiveUser,
  setTypingUsers,
  addTypingUser,
  removeTypingUser,
  addNotification,
  removeNotification,
  clearNotifications,
} = socketSlice.actions;
export default socketSlice.reducer;
