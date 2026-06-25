import { Tabs, usePathname } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { View, Text, TouchableOpacity, Platform } from "react-native";
import { useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useNotification } from "@/context/NotificationContext";

// ─── Premium Atmospheric Palette (Soft layering) ───
const COLORS = {
  // App background – warm lavender-gray
  appBackground: "#F5F5F7",
  // Navbar surface – slightly brighter for floating effect
  navbarSurface: "#FCFCFD",
  // Active icon & label – dark charcoal (not pure black)
  active: "#111827",
  // Inactive icon & label – muted gray
  inactive: "#9CA3AF",
  // Badge
  badgeBg: "#EF4444",
  // Shadow
  shadowColor: "#000000",
};

const NAV_STYLE = {
  background: COLORS.navbarSurface,
  activeIcon: COLORS.active,
  inactiveIcon: COLORS.inactive,
  inactiveOpacity: 0.75,
  labelActive: COLORS.active,
  labelInactive: COLORS.inactive,
  shadowColor: COLORS.shadowColor,
  shadowOpacity: 0.03,       // almost invisible
  shadowOffsetY: -4,
  shadowRadius: 20,          // large blur, diffused
};

export default function SeekerLayout() {
  const { expoPushToken, notification, error } = useNotification();
  const [unreadCount, setUnreadCount] = useState(0);
  const pathname = usePathname();

  // Error handling (preserved)
  useEffect(() => {
    if (error) {
      console.error("❌ Notification Error:", error);
    }
  }, [error]);

  // Increment badge on new notification
  useEffect(() => {
    if (notification) {
      setUnreadCount((prev) => prev + 1);
    }
  }, [notification]);

  // Reset unread when Notifications tab is focused
  const resetUnread = () => {
    if (pathname?.includes("/notifications")) {
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    resetUnread();
  }, [pathname]);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.appBackground }}>
      <Tabs
        initialRouteName="s_tasks"
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: "none" },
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
          name="s_tasks"
          options={{
            title: "Explore",
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? "compass" : "compass-outline"}
                size={22}
                color={focused ? NAV_STYLE.activeIcon : NAV_STYLE.inactiveIcon}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="notifications"
          options={{
            title: "Inbox",
            tabBarIcon: ({ focused }) => (
              <View>
                <Ionicons
                  name={focused ? "notifications" : "notifications-outline"}
                  size={22}
                  color={focused ? NAV_STYLE.activeIcon : NAV_STYLE.inactiveIcon}
                />
                {unreadCount > 0 && (
                  <View
                    style={{
                      position: "absolute",
                      right: -6,
                      top: -4,
                      backgroundColor: COLORS.badgeBg,
                      borderRadius: 10,
                      minWidth: 16,
                      height: 16,
                      justifyContent: "center",
                      alignItems: "center",
                      paddingHorizontal: 3,
                      borderWidth: 1.5,
                      borderColor: COLORS.navbarSurface,
                    }}
                  >
                    <Text
                      style={{
                        color: "#FFFFFF",
                        fontSize: 9,
                        fontWeight: "800",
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
            title: "Account",
            tabBarIcon: ({ focused }) => (
              <Ionicons
                name={focused ? "person" : "person-outline"}
                size={22}
                color={focused ? NAV_STYLE.activeIcon : NAV_STYLE.inactiveIcon}
              />
            ),
          }}
        />
      </Tabs>
    </View>
  );
}

// ─── Custom Atmospheric Floating Tab Bar ───
function CustomTabBar({ state, descriptors, navigation, unreadCount, setUnreadCount }) {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "ios" ? insets.bottom : insets.bottom + 8;

  const onTabPress = (route, isFocused) => {
    if (!isFocused) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      navigation.navigate(route.name);
    }
    // Reset badge when navigating to Inbox (notifications)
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
        backgroundColor: NAV_STYLE.background,
        paddingTop: 12,
        paddingBottom: bottomPadding + 8,
        paddingHorizontal: 16,
        flexDirection: "row",
        justifyContent: "space-evenly",
        alignItems: "center",
        shadowColor: NAV_STYLE.shadowColor,
        shadowOffset: { width: 0, height: NAV_STYLE.shadowOffsetY },
        shadowOpacity: NAV_STYLE.shadowOpacity,
        shadowRadius: NAV_STYLE.shadowRadius,
        elevation: 1, // minimal Android shadow
        borderTopWidth: 0, // no harsh border
      }}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.title ?? route.name;
        const isFocused = state.index === index;

        const isInboxTab = route.name === "notifications";
        const showBadge = isInboxTab && unreadCount > 0;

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
                    backgroundColor: COLORS.badgeBg,
                    borderRadius: 10,
                    minWidth: 16,
                    height: 16,
                    justifyContent: "center",
                    alignItems: "center",
                    paddingHorizontal: 3,
                    borderWidth: 1.5,
                    borderColor: NAV_STYLE.background,
                  }}
                >
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: 9,
                      fontWeight: "800",
                    }}
                  >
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
                color: isFocused ? NAV_STYLE.labelActive : NAV_STYLE.labelInactive,
                opacity: isFocused ? 1 : NAV_STYLE.inactiveOpacity,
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