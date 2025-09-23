import { useEffect, useRef, useState } from "react";
import { useSocket } from "../hooks/useSocket";
import { useSelector } from "react-redux";
import MessageBubble from "./MessageBubble";
import { Smile, Paperclip, Send, Users, Bell } from "lucide-react";

const EnhancedChatWindow = ({ selectedUser, onUserSelect }) => {
  const [input, setInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showActiveUsers, setShowActiveUsers] = useState(false);
  const [isPrivateMode, setIsPrivateMode] = useState(false);
  const [privateMessageInput, setPrivateMessageInput] = useState("");

  const endRef = useRef(null);
  const inputRef = useRef(null);
  const currentUser = useSelector((state) => state.user);

  const {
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
  } = useSocket();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Debug logging
  useEffect(() => {
    console.log("EnhancedChatWindow - Messages:", messages);
    console.log("EnhancedChatWindow - Connected:", connected);
    console.log("EnhancedChatWindow - Current Room:", currentRoom);
  }, [messages, connected, currentRoom]);

  // Join room when selectedUser changes
  useEffect(() => {
    if (selectedUser && connected) {
      const roomId = `room_${[currentUser._id, selectedUser._id]
        .sort()
        .join("_")}`;
      joinRoom(roomId);
    }
  }, [selectedUser, connected, currentUser._id, joinRoom]);

  // Handle typing
  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (e.target.value.length > 0) {
      startTyping();
    } else {
      stopTyping();
    }
  };

  const handlePrivateInputChange = (e) => {
    setPrivateMessageInput(e.target.value);
  };

  // Handle message sending
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    if (isPrivateMode && selectedUser) {
      sendPrivateMessage(selectedUser._id, input.trim());
      setPrivateMessageInput("");
    } else {
      sendMessage(input.trim());
    }

    setInput("");
    stopTyping();
  };

  const handleSendPrivateMessage = (e) => {
    e.preventDefault();
    if (!privateMessageInput.trim() || !selectedUser) return;

    sendPrivateMessage(selectedUser._id, privateMessageInput.trim());
    setPrivateMessageInput("");
  };

  // Emoji support
  const emojis = ["😀", "😂", "😍", "🤔", "👍", "👎", "❤️", "🎉", "🔥", "💯"];

  const addEmoji = (emoji) => {
    if (isPrivateMode) {
      setPrivateMessageInput((prev) => prev + emoji);
    } else {
      setInput((prev) => prev + emoji);
    }
    setShowEmojiPicker(false);
  };

  // Format typing users
  const getTypingText = () => {
    if (typingUsers.length === 0) return "";
    if (typingUsers.length === 1)
      return `${typingUsers[0].username} is typing...`;
    if (typingUsers.length === 2)
      return `${typingUsers[0].username} and ${typingUsers[1].username} are typing...`;
    return `${typingUsers.length} users are typing...`;
  };

  // Request notification permission
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  if (!selectedUser) {
    return (
      <div className="min-h-[calc(100dvh-56px)] lg:min-h-dvh bg-white dark:bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <Users size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            Select a user to start chatting
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-56px)] lg:min-h-dvh bg-white dark:bg-gray-950 flex flex-col">
      {/* Top bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-950/70 backdrop-blur px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src={selectedUser.avatarUrl || "/default-avatar.png"}
            alt={`${selectedUser.username} avatar`}
            className="h-9 w-9 rounded-full"
          />
          <div>
            <p className="font-semibold leading-tight">
              {selectedUser.username}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
              {connected ? "Online" : "Connecting..."}
              {typingUsers.length > 0 && (
                <span className="ml-2 text-indigo-600 dark:text-indigo-400">
                  • {getTypingText()}
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowActiveUsers(!showActiveUsers)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            title="Active users"
          >
            <Users size={18} />
          </button>
          <button
            onClick={() => setIsPrivateMode(!isPrivateMode)}
            className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 ${
              isPrivateMode ? "bg-indigo-100 dark:bg-indigo-900" : ""
            }`}
            title={
              isPrivateMode ? "Switch to room chat" : "Switch to private chat"
            }
          >
            <Bell size={18} />
          </button>
        </div>
      </div>

      {/* Active users sidebar */}
      {showActiveUsers && (
        <div className="absolute right-0 top-16 w-64 bg-white dark:bg-gray-950 border-l border-gray-200 dark:border-gray-800 h-[calc(100%-4rem)] z-20">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <h3 className="font-semibold">
              Active Users ({activeUsers.length})
            </h3>
          </div>
          <div className="p-4 space-y-2 overflow-y-auto">
            {activeUsers.map((user) => (
              <button
                key={user.id}
                onClick={() => onUserSelect && onUserSelect(user)}
                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <img
                  src={user.avatarUrl || "/default-avatar.png"}
                  alt={`${user.username} avatar`}
                  className="h-8 w-8 rounded-full"
                />
                <span className="font-medium">{user.username}</span>
                <div className="ml-auto h-2 w-2 rounded-full bg-emerald-500"></div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50 dark:bg-gray-900">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-gray-500 dark:text-gray-400 mb-2">
                No messages yet
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                Start the conversation by sending a message!
              </p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={
                message.userId === currentUser._id ||
                message.senderId === currentUser._id
              }
              showAvatar={true}
            />
          ))
        )}
        <div ref={endRef} />
      </div>

      {/* Private message input */}
      {isPrivateMode && (
        <div className="px-4 py-2 bg-yellow-50 dark:bg-yellow-900/20 border-t border-yellow-200 dark:border-yellow-800">
          <form onSubmit={handleSendPrivateMessage} className="flex gap-2">
            <input
              ref={inputRef}
              value={privateMessageInput}
              onChange={handlePrivateInputChange}
              placeholder="Send private message..."
              className="flex-1 rounded-lg border border-yellow-300 dark:border-yellow-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSendMessage}
        className="px-4 pb-4 pt-2 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800"
      >
        <div className="flex items-end gap-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 px-3 py-2">
          <button
            type="button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            title="Emoji"
          >
            <Smile size={20} />
          </button>

          <button
            type="button"
            className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
            title="Attach"
          >
            <Paperclip size={20} />
          </button>

          <textarea
            ref={inputRef}
            rows={1}
            onChange={handleInputChange}
            onBlur={() => setTimeout(stopTyping, 1000)}
            value={input}
            placeholder={
              isPrivateMode ? "Type a private message..." : "Type a message..."
            }
            className="min-h-[40px] max-h-32 flex-1 resize-none bg-transparent outline-none px-1 py-2"
          />

          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-2 text-white shadow hover:opacity-95 transition"
            title="Send"
          >
            <Send size={18} />
            <span className="sr-only">Send</span>
          </button>
        </div>
      </form>

      {/* Emoji picker */}
      {showEmojiPicker && (
        <div className="absolute bottom-20 left-4 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-lg p-3 shadow-lg z-30">
          <div className="grid grid-cols-5 gap-2">
            {emojis.map((emoji) => (
              <button
                key={emoji}
                onClick={() => addEmoji(emoji)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-lg"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedChatWindow;
