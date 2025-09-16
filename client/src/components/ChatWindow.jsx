import { useState, useRef, useMemo } from "react";
import { sampleUsers, sampleMessagesFor } from "./mock-data";
import MessageBubble from "./MessageBubble";
import { Smile, Paperclip, Send } from "lucide-react";
import { useEffect } from "react";
import { BASE_URL } from "../utils/constant";
const ChatWindow = ({ selectedUserById, otherTyping }) => {
  const [selectedUserId, setSelectedUserId] = useState(selectedUserById);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(() =>
    sampleMessagesFor(selectedUserId)
  );
  const endRef = useRef(null);
  const selectedUser = useMemo(
    () => sampleUsers.find((u) => u._id === selectedUserId),
    [selectedUserId]
  );
  useEffect(() => {
    try {
      const fetchUser = async () => {
        const raw = await fetch(`${BASE_URL}`);
        const user = await raw.json();
        console.log("user: ", selectedUserById);
      };
      fetchUser();
    } catch (error) {
      console.log("Error: ", error.messages);
    }
  }, [selectedUserId]);

  const send = (e) => {
    e?.preventDefault();
    if (!input.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: `m_${Date.now()}`,
        from: "me",
        text: input.trim(),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
    setInput("");
    // simulate reply
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `r_${Date.now()}`,
          from: "other",
          text: "Got it! 👍",
          time: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }, 700);
  };
  const handleSubmit = (e) => {
    e?.preventDefault();
    console.log("Submit");
  };
  return (
    <>
      <section className="min-h-[calc(100dvh-56px)] lg:min-h-dvh bg-white dark:bg-gray-950">
        {/* Top bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-950/70 backdrop-blur px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/user-avatar.png"
              alt={`${selectedUser?.name || "User"} avatar`}
              className="h-9 w-9 rounded-full"
            />
            <div>
              <p className="font-semibold leading-tight">
                {selectedUser?.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
                {selectedUser?.online ? "Online" : "Offline"}
                {selectedUser?.typing && (
                  <span className="ml-2 text-indigo-600 dark:text-indigo-400">
                    • typing…
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="h-[calc(100dvh-56px-64px-16px)] lg:h-[calc(100dvh-64px-80px-16px)] overflow-y-auto px-4 py-4 space-y-3 bg-gray-50 dark:bg-gray-900">
          {messages.map((m) => (
            <MessageBubble
              key={m.id}
              from={m.from}
              text={m.text}
              time={m.time}
            />
          ))}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={handleSubmit}
          className="px-4 pb-4 pt-2 bg-white dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800"
        >
          <div className="flex items-end gap-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 px-3 py-2">
            <button
              type="button"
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
              rows={1}
              onChange={(e) => setInput(e.target.value)}
              value={input}
              placeholder="Type a message"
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
      </section>
    </>
  );
};

export default ChatWindow;
