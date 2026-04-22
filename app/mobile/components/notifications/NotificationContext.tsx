import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Notification } from "./types/notification";

type NotificationContextShape = {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (n: Notification) => void;
  markRead: (id: string) => void;
  markUnread: (id: string) => void;
  deleteNotification: (id: string) => void;
  markAllRead: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
};

const SOUND_STORAGE_KEY = "qex_sound_enabled_v1";
const NOTIFICATIONS_STORAGE_KEY = "qex_notifications_v1";

const NotificationContext = createContext<NotificationContextShape | undefined>(
  undefined,
);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(true);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load state on mount
  useEffect(() => {
    async function loadState() {
      try {
        const [sound, notifs] = await Promise.all([
          AsyncStorage.getItem(SOUND_STORAGE_KEY),
          AsyncStorage.getItem(NOTIFICATIONS_STORAGE_KEY),
        ]);

        if (sound === "0") setSoundEnabledState(false);
        if (notifs) {
          setNotifications(JSON.parse(notifs));
        }
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error("Failed to load notifications state", e);
      } finally {
        setIsLoaded(true);
      }
    }
    loadState();
  }, []);

  // Persist notifications on change
  useEffect(() => {
    if (!isLoaded) return;
    AsyncStorage.setItem(
      NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(notifications),
    ).catch(() => {});
  }, [notifications, isLoaded]);

  const setSoundEnabled = useCallback((v: boolean) => {
    setSoundEnabledState(v);
    AsyncStorage.setItem(SOUND_STORAGE_KEY, v ? "1" : "0").catch(() => {});
  }, []);

  const addNotification = useCallback((n: Notification) => {
    setNotifications((prev) => {
      if (prev.find((p) => p.id === n.id)) return prev;
      return [n, ...prev];
    });
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  }, []);

  const markUnread = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: false } : n)),
    );
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markRead,
        markUnread,
        deleteNotification,
        markAllRead,
        soundEnabled,
        setSoundEnabled,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error(
      "useNotifications must be used within NotificationProvider",
    );
  return ctx;
}
