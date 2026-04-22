import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useNotifications } from "./NotificationContext";

export const NotificationCenter: React.FC = () => {
  const { unreadCount } = useNotifications();
  const router = useRouter();

  const openInbox = () => {
    router.push("/notifications");
  };

  return (
    <Pressable style={styles.bell} onPress={openInbox}>
      <Ionicons name="notifications-outline" size={24} color="#111827" />
      {unreadCount > 0 ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{unreadCount}</Text>
        </View>
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  bell: { marginRight: 12 },
  badge: {
    position: "absolute",
    right: -6,
    top: -6,
    backgroundColor: "#EF4444",
    borderRadius: 9,
    minWidth: 18,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "700" },
});

export default NotificationCenter;
