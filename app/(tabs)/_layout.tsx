import { Tabs } from "expo-router";
import { Text, View } from "react-native";
import { theme } from "../../constants/theme";

const tabIcons: Record<string, string> = {
  index: "⌂",
  assistant: "✦",
  priority: "◈",
  tasks: "✓",
  profile: "◉",
  settings: "⚙",
};

const tabLabels: Record<string, string> = {
  index: "Home",
  assistant: "Assistant",
  priority: "Priority",
  tasks: "Tasks",
  profile: "Profile",
  settings: "Settings",
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#ECEBF5",
          borderTopWidth: 1,
          height: 72,
          paddingTop: 8,
          paddingBottom: 8,
          elevation: 16,
          shadowColor: theme.shadow,
          shadowOpacity: 0.06,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -4 },
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "700",
          marginTop: 2,
        },
        tabBarIcon: ({ color, focused }) => (
          <View
            style={{
              width: 38,
              height: 30,
              borderRadius: 12,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: focused
                ? theme.primaryLight
                : "transparent",
            }}
          >
            <Text style={{ fontSize: 20, color, fontWeight: "800" }}>
              {tabIcons[route.name] ?? "•"}
            </Text>
          </View>
        ),
        tabBarLabel: tabLabels[route.name] ?? route.name,
      })}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="assistant" />
      <Tabs.Screen name="priority" />
      <Tabs.Screen name="tasks" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}