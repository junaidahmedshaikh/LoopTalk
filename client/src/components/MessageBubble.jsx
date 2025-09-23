import { CheckCheck, Lock, Users } from "lucide-react";

// Helper function to format timestamp
const formatTimestamp = (timestamp) => {
  if (typeof timestamp === "string") return timestamp;
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

export default function MessageBubble({ message, isOwn, showAvatar = false }) {
  // Support both old and new message formats
  const text = message.text || message.message;
  const time = message.time || formatTimestamp(message.timestamp);
  const username = message.username || message.senderUsername;
  const avatarUrl = message.avatarUrl || message.senderAvatarUrl;
  const type = message.type || "message";
  const isPrivate = type === "private";
  const isSystem = type === "system";

  // System messages (user joined/left)
  if (isSystem) {
    return (
      <div className="flex justify-center">
        <div className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-3 py-1 rounded-full text-sm">
          <span className="flex items-center gap-1">
            <Users size={14} />
            {text}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"} mb-3`}>
      <div
        className={`flex items-end gap-2 max-w-[75%] ${
          isOwn ? "flex-row-reverse" : ""
        }`}
      >
        {/* Avatar */}
        {showAvatar && !isOwn && (
          <img
            src={avatarUrl || "/default-avatar.png"}
            alt={`${username} avatar`}
            className="h-8 w-8 rounded-full flex-shrink-0"
          />
        )}

        <div className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
          {/* Username for group chats */}
          {!isOwn && username && (
            <span className="text-xs text-gray-500 dark:text-gray-400 mb-1 px-1">
              {username}
            </span>
          )}

          {/* Message bubble */}
          <div
            className={`rounded-2xl px-3 py-2 shadow-sm transition relative ${
              isOwn
                ? isPrivate
                  ? "bg-purple-600 text-white rounded-br-md"
                  : "bg-indigo-600 text-white rounded-br-md"
                : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-md"
            }`}
          >
            {/* Private message indicator */}
            {isPrivate && (
              <div className="absolute -top-1 -right-1">
                <Lock size={12} className="text-purple-300" />
              </div>
            )}

            <p className="text-pretty">{text}</p>
          </div>

          {/* Timestamp and status */}
          <div
            className={`mt-1 flex items-center gap-1 text-[11px] ${
              isOwn ? "text-indigo-100" : "text-gray-500 dark:text-gray-400"
            }`}
          >
            <span>{time}</span>
            {isOwn && <CheckCheck size={14} className="opacity-80" />}
            {isPrivate && (
              <span className="text-purple-400 text-xs">Private</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
