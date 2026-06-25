import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import { Tabs, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useNotification } from "../../../context/NotificationContext";

// ─── Premium floating navbar palette ───
const NAV_PALETTE = {
  background: "#FFFFFF",
  activeIcon: "#1E293B",     // dark charcoal
  inactiveIcon: "#9CA3AF",    // muted gray
  inactiveOpacity: 0.75,
  labelActive: "#1E293B",
  labelInactive: "#9CA3AF",
  shadowColor: "#000000",
  shadowOpacity: 0.03,
  shadowOffsetY: -2,
  shadowRadius: 20,
};

export default function PosterLayout() {
  const { notification } = useNotification();
  const [unreadCount, setUnreadCount] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    if (notification) {
      setUnreadCount((prev) => prev + 1);
    }
  }, [notification]);

  // Reset unread when Notifications tab is focused
  const resetUnread = () => {
    if (pathname.includes("/notifications")) {
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    resetUnread();
  }, [pathname]);

  return (
    <View style={{ flex: 1 }}>
      <Tabs
        initialRouteName="home"
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: "none" }, // hide default
        }}
        tabBar={(props) => (
          <CustomTabBar
            {...props}
            unreadCount={unreadCount}
            setUnreadCount={setUnreadCount}
          />
        )}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: "Home",
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? "home" : "home-outline"}
                size={22}
                color={focused ? NAV_PALETTE.activeIcon : NAV_PALETTE.inactiveIcon}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="task"
          options={{
            title: "Tasks",
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? "list" : "list-outline"}
                size={22}
                color={focused ? NAV_PALETTE.activeIcon : NAV_PALETTE.inactiveIcon}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="notifications"
          options={{
            title: "Notifications",
            tabBarIcon: ({ focused }) => (
              <View>
                <Ionicons
                  name={focused ? "notifications" : "notifications-outline"}
                  size={22}
                  color={focused ? NAV_PALETTE.activeIcon : NAV_PALETTE.inactiveIcon}
                />
                {unreadCount > 0 && (
                  <View
                    style={{
                      position: "absolute",
                      right: -6,
                      top: -3,
                      backgroundColor: "#EF4444",
                      borderRadius: 10,
                      width: 16,
                      height: 16,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontSize: 9,
                        fontWeight: "bold",
                      }}
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </Text>
                  </View>
                )}
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? "person-circle" : "person-circle-outline"}
                size={22}
                color={focused ? NAV_PALETTE.activeIcon : NAV_PALETTE.inactiveIcon}
              />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}

// ─── Custom Premium Floating Tab Bar ───
function CustomTabBar({ state, descriptors, navigation, unreadCount, setUnreadCount }) {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "ios" ? insets.bottom : insets.bottom + 8;

  // Handle tab press with haptics and badge reset
  const onTabPress = (route, isFocused) => {
    if (!isFocused) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      navigation.navigate(route.name);
    }
    // Reset unread badge when navigating to Notifications
    if (route.name === "notifications" && !isFocused) {
      setUnreadCount(0);
    }
  };

  return (
    <View
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: NAV_PALETTE.background,
        paddingTop: 12,
        paddingBottom: bottomPadding + 8, // extra breathing room
        paddingHorizontal: 16,
        flexDirection: "row",
        justifyContent: "space-evenly",
        alignItems: "center",
        shadowColor: NAV_PALETTE.shadowColor,
        shadowOffset: { width: 0, height: NAV_PALETTE.shadowOffsetY },
        shadowOpacity: NAV_PALETTE.shadowOpacity,
        shadowRadius: NAV_PALETTE.shadowRadius,
        elevation: 2, // soft Android shadow
        borderTopWidth: 0,
      }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;
        const isFocused = state.index === index;

        // Special handling for notifications badge
        const isNotificationTab = route.name === "notifications";
        const showBadge = isNotificationTab && unreadCount > 0;

        const icon = options.tabBarIcon
          ? options.tabBarIcon({ focused: isFocused, color: "", size: 22 })
          : null;

        return (
          <TouchableOpacity
            key={route.key}
            activeOpacity={0.7}
            onPress={() => onTabPress(route, isFocused)}
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 6,
              paddingHorizontal: 12,
              borderRadius: 30,
              minWidth: 64,
            }}
          >
            <View style={{ position: "relative" }}>
              {icon}
              {showBadge && (
                <View
                  style={{
                    position: "absolute",
                    right: -8,
                    top: -4,
                    backgroundColor: "#EF4444",
                    borderRadius: 10,
                    width: 16,
                    height: 16,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: "white", fontSize: 9, fontWeight: "bold" }}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={{
                fontSize: 11,
                fontWeight: "500",
                marginTop: 6,
                color: isFocused ? NAV_PALETTE.labelActive : NAV_PALETTE.labelInactive,
                opacity: isFocused ? 1 : NAV_PALETTE.inactiveOpacity,
              }}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}