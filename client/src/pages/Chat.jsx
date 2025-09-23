"use client";

import { useEffect, useMemo, useState } from "react";
import { Menu, Search, LogOut } from "lucide-react";
import ThemeToggle from "../components/theme-toggle";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constant";
import { useSelector, useDispatch } from "react-redux";
import { clearUser } from "../utils/userSlice";
import EnhancedChatWindow from "../components/EnhancedChatWindow";
import NotificationCenter from "../components/NotificationCenter";

export default function ChatPage() {
  // const [filteredUsers, setFilteredUsers] = useState([]);
  const [users, setUsers] = useState([]); // raw fetched users
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  // const [input, setInput] = useState("");
  // const [otherTyping, setOtherTyping] = useState(false);
  // const [messages, setMessages] = useState([]); // Not needed, handled by Socket.IO
  // const endRef = useRef(null); // Not needed anymore, handled in EnhancedChatWindow
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const selectedUser = useMemo(() => {
    const user = users.find((u) => u._id === selectedUserId);
    console.log(
      "Selected user:",
      user,
      "SelectedUserId:",
      selectedUserId,
      "Users:",
      users
    );
    return user;
  }, [selectedUserId, users]);
  // Authentication is now handled globally in main.jsx
  // Messages are now handled by Socket.IO in EnhancedChatWindow

  // Scroll to bottom is now handled in EnhancedChatWindow

  // Simulate "User is typing..." when you start typing
  // useEffect(() => {
  //   if (!input) return;
  //   setOtherTyping(true);
  //   const t = setTimeout(() => setOtherTyping(false), 1000);
  //   return () => clearTimeout(t);
  // }, [input]);

  useEffect(() => {
    if (!user) {
      console.log("Chat.jsx - No user, skipping fetchUsers");
      return;
    }

    console.log(
      "Chat.jsx - User exists, fetching conversations for:",
      user.username
    );
    console.log("Chat.jsx - Current cookies:", document.cookie);

    const fetchUsers = async () => {
      setLoading(true);
      try {
        console.log(
          "Chat.jsx - Making request to:",
          `${BASE_URL}/conversations`
        );
        const res = await fetch(`${BASE_URL}/conversations`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        console.log("Chat.jsx - Response status:", res.status);
        console.log("Chat.jsx - Response headers:", res.headers);

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const users = await res.json();
        console.log("Chat.jsx - API Response:", users);
        setUsers(users.data || []);
      } catch (err) {
        console.error("Chat.jsx - Error fetching users:", err);
        setUsers([]); // Ensure users is always an array even on error
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [user]);

  const filteredUsers = useMemo(() => {
    if (!users || !Array.isArray(users)) return [];
    const q = query.toLowerCase();
    return users.filter((u) => u.username.toLowerCase().includes(q));
  }, [query, users]);

  // const send = (e) => {
  //   e?.preventDefault();
  //   if (!input.trim()) return;
  //   setMessages((prev) => [
  //     ...prev,
  //     {
  //       id: `m_${Date.now()}`,
  //       from: "me",
  //       text: input.trim(),
  //       time: new Date().toLocaleTimeString([], {
  //         hour: "2-digit",
  //         minute: "2-digit",
  //       }),
  //     },
  //   ]);
  //   setInput("");
  //   // simulate reply
  //   setTimeout(() => {
  //     setMessages((prev) => [
  //       ...prev,
  //       {
  //         id: `r_${Date.now()}`,
  //         from: "other",
  //         text: "Got it! 👍",
  //         time: new Date().toLocaleTimeString([], {
  //           hour: "2-digit",
  //           minute: "2-digit",
  //         }),
  //       },
  //     ]);
  //   }, 700);
  // };
  const HandleSignOut = async () => {
    try {
      await fetch(`${BASE_URL}/logout`, {
        method: "POST",
        credentials: "include", // <-- important for cookies
      });
      dispatch(clearUser()); // Clear user from Redux
      navigate("/login");
      console.log("Logout successful");
    } catch (error) {
      console.log("Error: ", error.message);
      // Even if logout fails on server, clear local state
      dispatch(clearUser());
      navigate("/login");
    }
  };

  return (
    <div className="min-h-dvh bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* Top bar (mobile) */}
      <header className="lg:hidden sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-gray-200 dark:border-gray-800 bg-white/70 dark:bg-gray-950/70 backdrop-blur px-4 py-3">
        <button
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          onClick={() => setSidebarOpen(true)}
          title="Open sidebar"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={HandleSignOut}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            title="Sign out"
          >
            <LogOut size={20} />
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl grid lg:grid-cols-[320px_1fr] gap-0">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-30 w-80 lg:w-auto bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 p-4 transition-transform`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img
                src={user?.avatarUrl}
                alt="Your avatar"
                className="h-10 w-10 rounded-full"
              />
              <div>
                <p className="font-semibold">{user?.username || "You"}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <span
                    className="inline-block h-2 w-2 rounded-full bg-emerald-500"
                    aria-hidden
                  />{" "}
                  Online
                </p>
              </div>
            </div>
            <div className="hidden lg:flex items-center gap-2">
              {/* <ThemeToggle /> */}
              <button
                onClick={HandleSignOut}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                title="Sign out"
              >
                <LogOut size={18} />
              </button>
            </div>
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              title="Close sidebar"
            >
              ✕
            </button>
          </div>

          <div className="relative mb-3">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users..."
              className="w-full rounded-xl bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 pl-9 pr-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Search
              className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-500"
              size={18}
            />
          </div>

          <nav
            aria-label="Users"
            className="space-y-1 overflow-auto h-[calc(100dvh-190px)] pr-1"
          >
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Loading...
                </div>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Not found
                </div>
              </div>
            ) : (
              filteredUsers.map((u) => (
                <button
                  key={u._id}
                  onClick={() => {
                    setSelectedUserId(u._id);
                    console.log("SelectedUserId: ", u._id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 transition ${
                    selectedUserId === u._id
                      ? "bg-gray-100 dark:bg-gray-800"
                      : ""
                  }`}
                  title={`Chat with ${u.username}`}
                >
                  <img
                    src={u?.avatarUrl}
                    alt={`${u.username} avatar`}
                    className="h-9 w-9 rounded-full"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{u.username}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {u.about}
                    </p>
                  </div>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      u.online ? "bg-emerald-500" : "bg-gray-400"
                    }`}
                    aria-label={u.online ? "Online" : "Offline"}
                    title={u.online ? "Online" : "Offline"}
                  />
                </button>
              ))
            )}
          </nav>
        </aside>

        {/* Chat Window */}
        <EnhancedChatWindow
          selectedUser={selectedUser}
          onUserSelect={(user) => {
            setSelectedUserId(user._id || user.id);
            setSidebarOpen(false);
          }}
        />

        {/* Notification Center */}
        <NotificationCenter />
      </div>
    </div>
  );
}
