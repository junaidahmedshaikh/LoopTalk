import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X, MessageCircle, Bell } from "lucide-react";
import { removeNotification, clearNotifications } from "../utils/socketSlice";

const NotificationCenter = () => {
  const dispatch = useDispatch();
  const notifications = useSelector((state) => state.socket.notifications);
  const [isOpen, setIsOpen] = useState(false);

  // Show browser notifications
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "granted") {
      notifications.forEach((notification) => {
        if (!notification.shown) {
          const browserNotification = new Notification(notification.title, {
            body: notification.body,
            icon: "/favicon.ico",
            tag: notification.id,
          });

          browserNotification.onclick = () => {
            window.focus();
            dispatch(removeNotification(notification.id));
            browserNotification.close();
          };

          // Mark as shown
          dispatch(removeNotification(notification.id));
        }
      });
    }
  }, [notifications, dispatch]);

  const handleRemoveNotification = (id) => {
    dispatch(removeNotification(id));
  };

  const handleClearAll = () => {
    dispatch(clearNotifications());
  };

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50">
      {/* Notification button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-3 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-shadow"
      >
        <Bell size={20} className="text-gray-600 dark:text-gray-300" />
        {notifications.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>

      {/* Notification panel */}
      {isOpen && (
        <div className="absolute top-16 right-0 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 max-h-96 overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              Notifications ({notifications.length})
            </h3>
            <button
              onClick={handleClearAll}
              className="text-sm text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
            >
              Clear all
            </button>
          </div>

          <div className="overflow-y-auto max-h-80">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className="p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    {notification.type === "message" ? (
                      <MessageCircle
                        size={16}
                        className="text-indigo-600 dark:text-indigo-400 mt-1"
                      />
                    ) : (
                      <Bell
                        size={16}
                        className="text-purple-600 dark:text-purple-400 mt-1"
                      />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {notification.title}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                      {notification.body}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                      {new Date(notification.timestamp).toLocaleTimeString()}
                    </p>
                  </div>

                  <button
                    onClick={() => handleRemoveNotification(notification.id)}
                    className="flex-shrink-0 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                  >
                    <X size={14} className="text-gray-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationCenter;
