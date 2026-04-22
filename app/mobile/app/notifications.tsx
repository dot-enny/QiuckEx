import React, { useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Pressable,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { FlashList } from "@shopify/flash-list";
import { Swipeable, RectButton } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";

import { useNotifications } from "../components/notifications/NotificationContext";
import {
  Notification,
  NotificationCategory,
} from "../components/notifications/types/notification";

const CATEGORIES: (NotificationCategory | "All")[] = [
  "All",
  "Payments",
  "Escrows",
  "System",
];

export default function NotificationsScreen() {
  const router = useRouter();
  const {
    notifications,
    markRead,
    markUnread,
    deleteNotification,
    markAllRead,
  } = useNotifications();
  const [filter, setFilter] = useState<NotificationCategory | "All">("All");

  const filteredNotifications = useMemo(() => {
    if (filter === "All") return notifications;
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  const renderItem = ({ item }: { item: Notification }) => (
    <NotificationItem
      notification={item}
      onMarkRead={() => markRead(item.id)}
      onMarkUnread={() => markUnread(item.id)}
      onDelete={() => deleteNotification(item.id)}
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "Inbox",
          headerRight: () => (
            <TouchableOpacity onPress={markAllRead} style={styles.headerAction}>
              <Text style={styles.headerActionText}>Mark all read</Text>
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            {CATEGORIES.map((cat) => {
              const isActive = filter === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => {
                    setFilter(cat);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={[styles.chip, isActive && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, isActive && styles.chipTextActive]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>

      <FlashList
        data={filteredNotifications}
        renderItem={renderItem}
        estimatedItemSize={100}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={48} color="#9CA3AF" />
            <Text style={styles.emptyText}>No notifications in {filter}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function NotificationItem({
  notification,
  onMarkRead,
  onMarkUnread,
  onDelete,
}: {
  notification: Notification;
  onMarkRead: () => void;
  onMarkUnread: () => void;
  onDelete: () => void;
}) {
  const renderRightActions = () => (
    <RectButton
      style={[styles.actionButton, styles.deleteAction]}
      onPress={() => {
        onDelete();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }}
    >
      <Ionicons name="trash-outline" size={24} color="#fff" />
      <Text style={styles.actionText}>Delete</Text>
    </RectButton>
  );

  const renderLeftActions = () => (
    <RectButton
      style={[styles.actionButton, styles.readAction]}
      onPress={() => {
        notification.read ? onMarkUnread() : onMarkRead();
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }}
    >
      <Ionicons
        name={notification.read ? "mail-unread-outline" : "mail-open-outline"}
        size={24}
        color="#fff"
      />
      <Text style={styles.actionText}>
        {notification.read ? "Unread" : "Read"}
      </Text>
    </RectButton>
  );

  const iconName = useMemo(() => {
    switch (notification.category) {
      case "Payments":
        return "cash-outline";
      case "Escrows":
        return "shield-checkmark-outline";
      case "System":
        return "settings-outline";
      default:
        return "notifications-outline";
    }
  }, [notification.category]);

  const iconColor = useMemo(() => {
    switch (notification.category) {
      case "Payments":
        return "#10B981";
      case "Escrows":
        return "#6366F1";
      case "System":
        return "#6B7280";
      default:
        return "#3B82F6";
    }
  }, [notification.category]);

  return (
    <Swipeable
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      friction={2}
      leftThreshold={40}
      rightThreshold={40}
    >
      <View style={[styles.item, !notification.read && styles.itemUnread]}>
        <View style={[styles.iconContainer, { backgroundColor: iconColor + "20" }]}>
          <Ionicons name={iconName} size={24} color={iconColor} />
        </View>
        <View style={styles.content}>
          <View style={styles.itemHeader}>
            <Text style={styles.title}>{notification.title}</Text>
            {!notification.read && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.message} numberOfLines={2}>
            {notification.message}
          </Text>
          <Text style={styles.time}>
            {new Date(notification.receivedAt).toLocaleString()}
          </Text>
        </View>
      </View>
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  headerAction: { marginRight: 16 },
  headerActionText: { color: "#2563EB", fontWeight: "600" },
  filterBar: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#F3F4F6",
  },
  chipRow: { flexDirection: "row", paddingHorizontal: 16, gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },
  chipActive: { backgroundColor: "#111827" },
  chipText: { fontSize: 14, color: "#4B5563", fontWeight: "500" },
  chipTextActive: { color: "#fff" },
  item: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderColor: "#F3F4F6",
  },
  itemUnread: { backgroundColor: "#F9FAFB" },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  content: { flex: 1 },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  title: { fontSize: 16, fontWeight: "700", color: "#111827" },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#3B82F6" },
  message: { fontSize: 14, color: "#4B5563", marginBottom: 4 },
  time: { fontSize: 12, color: "#9CA3AF" },
  actionButton: {
    width: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  readAction: { backgroundColor: "#3B82F6" },
  deleteAction: { backgroundColor: "#EF4444" },
  actionText: { color: "#fff", fontSize: 12, fontWeight: "600", marginTop: 4 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40, marginTop: 100 },
  emptyText: { color: "#9CA3AF", marginTop: 12, fontSize: 16 },
});
