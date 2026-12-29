import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { supabase } from "../lib/supabase";
import * as Location from "expo-location";

// Existing imports remain above; this block will be placed after the existing imports.



// Helper to start OAuth flow for Calendar or Gmail with fallback mock
const startGoogleOAuth = async (
  provider: "calendar" | "gmail",
  refreshConnectedApps: () => Promise<void>,
) => {
  const clientId =
    provider === "calendar"
      ? process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_CALENDAR
      : process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_GMAIL;

  // If client ID is missing, use a mock connection (virtual access)
  if (!clientId) {
    Alert.alert(
      "Configuration missing",
      "Google client ID not set. Using mock connection for demonstration."
    );
    await mockConnect(provider);
    await refreshConnectedApps();
    return;
  }

  const scopes =
    provider === "calendar"
      ? "https://www.googleapis.com/auth/calendar.readonly"
      : "https://www.googleapis.com/auth/gmail.readonly";
  const redirectUri = Linking.createURL("login");
  const authUrl =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    `client_id=${clientId}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=${encodeURIComponent(scopes)}&access_type=offline&prompt=consent&state=${provider}`;

  const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
  if (result.type !== "success") {
    Alert.alert("OAuth cancelled", "Google sign‑in was cancelled.");
  } else {
    // In a real app you would exchange the code for tokens here.
    // For now we simply mark the provider as connected.
    await mockConnect(provider);
    await refreshConnectedApps();
  }
};

// Mock function to record a successful connection in Supabase
const mockConnect = async (provider: string) => {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user?.id) return;
    await supabase.from("connected_apps").upsert({
      user_id: session.user.id,
      provider,
      status: "connected",
    });
    // Note: loadConnectedApps will be called after mockConnect returns.
    Alert.alert("Connected", `${provider} is now connected (mock).`);
  } catch (e) {
    console.error("Mock connect error", e);
  }
};

// Weather handling
const handleWeatherConnect = async (
  refreshConnectedApps: () => Promise<void>,
) => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    Alert.alert("Permission denied", "Location permission is required for weather.");
    return;
  }
  const location = await Location.getCurrentPositionAsync({});
  const { latitude, longitude } = location.coords;
  const { error } = await supabase.from("weather_settings").upsert({
    user_id: undefined, // supabase will infer from JWT
    latitude,
    longitude,
    use_device_location: true,
  });
  if (error) {
    console.error(error);
    Alert.alert("Error", "Unable to save weather settings.");
    return;
  }
  Alert.alert("Weather Connected", "Location saved for weather updates.");
  await refreshConnectedApps();
};

// Updated handleConnect to trigger appropriate flow
const handleConnect = (
  appId: string,
  refreshConnectedApps: () => Promise<void>,
) => {
  if (appId === "calendar") {
    startGoogleOAuth("calendar", refreshConnectedApps);
  } else if (appId === "gmail") {
    startGoogleOAuth("gmail", refreshConnectedApps);
  } else if (appId === "weather") {
    handleWeatherConnect(refreshConnectedApps);
  } else {
    const message = `${appId} integration will be implemented in the next development stage.`;
    if (Platform.OS === "web") {
      window.alert(`Coming Soon\n\n${message}`);
    } else {
      Alert.alert("Coming Soon", message);
    }
  }
};
const apps = [
  {
    id: "gmail",
    name: "Gmail",
    description: "Manage your emails and important messages.",
    icon: "✉",
    color: "#FDE9E7",
  },
  {
    id: "calendar",
    name: "Google Calendar",
    description: "Keep track of your events and schedule.",
    icon: "▦",
    color: "#E7EDFF",
  },
  {
    id: "contacts",
    name: "Google Contacts",
    description: "Access and organize your contacts.",
    icon: "♙",
    color: "#E4F7EF",
  },
  {
    id: "weather",
    name: "Weather",
    description: "Get local weather information.",
    icon: "☼",
    color: "#FFF1D8",
  },
  {
    id: "notes",
    name: "Notes",
    description: "Keep your ideas and personal notes together.",
    icon: "▤",
    color: "#F0E9FF",
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    description: "Messaging integration where supported.",
    icon: "◉",
    color: "#E4F7EF",
  },
];

export default function ConnectAppsScreen() {
  const [connectedApps, setConnectedApps] = useState<string[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  loadConnectedApps();
}, []);

const loadConnectedApps = async () => {
  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
      setConnectedApps([]);
      return;
    }

    const { data, error } = await supabase
      .from("connected_apps")
      .select("provider, status")
      .eq("user_id", user.id);

    if (error) throw error;

    const connected = (data ?? [])
      .filter((item) => item.status === "connected")
      .map((item) => item.provider);

    setConnectedApps(connected);
  } catch (error) {
    console.error("Error loading connected apps:", error);

    if (Platform.OS === "web") {
      window.alert("Unable to load your connected apps.");
    } else {
      Alert.alert("Error", "Unable to load your connected apps.");
    }
  } finally {
    setLoading(false);
  }
};


  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>

        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>‹</Text>
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.heading}>Connect Apps</Text>
            <Text style={styles.subtitle}>
              Bring your everyday tools together.
            </Text>
          </View>
        </View>

        {/* INTRO CARD */}
        <View style={styles.introCard}>
          <Text style={styles.introIcon}>✦</Text>

          <Text style={styles.introTitle}>
            One workspace. Everything connected.
          </Text>

          <Text style={styles.introDescription}>
            Connect your applications to help Uni Assist AI
            organize your information in one place.
          </Text>
        </View>

        {/* CONNECTION SUMMARY */}
        <View style={styles.summary}>
          <View>
            <Text style={styles.summaryNumber}>
  {loading ? "..." : `${connectedApps.length} / ${apps.length}`}
</Text>
            <Text style={styles.summaryLabel}>Apps connected</Text>
          </View>

          <View style={styles.summaryBadge}>
            <Text style={styles.summaryBadgeText}>
              YOUR CONNECTIONS
            </Text>
          </View>
        </View>

        {/* APP LIST */}
        <Text style={styles.sectionTitle}>
          Available Applications
        </Text>

        {apps.map((app) => (
          <View key={app.id

          } style={styles.appCard}>

            <View
              style={[
                styles.appIcon,
                { backgroundColor: app.color },
              ]}
            >
              <Text style={styles.appIconText}>{app.icon}</Text>
            </View>

            <View style={styles.appDetails}>
              <Text style={styles.appName}>{app.name}</Text>

              <Text style={styles.appDescription}>
                {app.description}
              </Text>

            <Text style={styles.status}>
  {connectedApps.includes(app.id)
    ? "● Connected"
    : "● Not connected"}
</Text>
            </View>

           <Pressable
  disabled={connectedApps.includes(app.id)}
  onPress={() => handleConnect(app.id, loadConnectedApps)}
  style={({ pressed }) => [
    styles.connectButton,
    pressed && { opacity: 0.7 },
    connectedApps.includes(app.id) && { backgroundColor: "#27AE75" },
  ]}
>
  <Text style={styles.connectButtonText}>
    {connectedApps.includes(app.id) ? "Connected" : "Connect"}
  </Text>
</Pressable>

          </View>
        ))}

        {/* PRIVACY INFORMATION */}
        <View style={styles.privacyCard}>
          <Text style={styles.privacyTitle}>
            🔒 Your privacy matters
          </Text>

          <Text style={styles.privacyDescription}>
            Your applications will only be accessed after
            you authorize the required permissions. Your
            connected data will remain associated with
            your own account.
          </Text>
        </View>

      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },

  content: {
    padding: 20,
    paddingTop: 35,
    paddingBottom: 40,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 25,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  backText: {
    fontSize: 30,
    color: "#6658D3",
    marginTop: -4,
  },

  headerText: {
    flex: 1,
  },

  heading: {
    fontSize: 25,
    fontWeight: "800",
    color: "#25223A",
  },

  subtitle: {
    fontSize: 13,
    color: "#858195",
    marginTop: 4,
  },

  introCard: {
    backgroundColor: "#292442",
    borderRadius: 23,
    padding: 22,
    marginBottom: 25,
  },

  introIcon: {
    fontSize: 28,
    color: "#C8BFFF",
    marginBottom: 12,
  },

  introTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    lineHeight: 28,
  },

  introDescription: {
    fontSize: 13,
    color: "#D4D1EE",
    lineHeight: 20,
    marginTop: 9,
  },

  summary: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
  },

  summaryNumber: {
    fontSize: 23,
    fontWeight: "900",
    color: "#6658D3",
  },

  summaryLabel: {
    fontSize: 12,
    color: "#858195",
    marginTop: 3,
  },

  summaryBadge: {
    backgroundColor: "#EAE7FF",
    borderRadius: 9,
    padding: 9,
  },

  summaryBadgeText: {
    fontSize: 9,
    color: "#6658D3",
    fontWeight: "800",
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#25223A",
    marginBottom: 14,
  },

  appCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 11,
  },

  appIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  appIconText: {
    fontSize: 23,
    color: "#25223A",
  },

  appDetails: {
    flex: 1,
  },

  appName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#25223A",
  },

  appDescription: {
    fontSize: 10,
    color: "#858195",
    marginTop: 4,
    lineHeight: 15,
  },

  status: {
    fontSize: 10,
    color: "#9994A8",
    marginTop: 6,
  },

  connectButton: {
    backgroundColor: "#6658D3",
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },

  connectButtonText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },

  privacyCard: {
    backgroundColor: "#EAE7FF",
    borderRadius: 18,
    padding: 17,
    marginTop: 15,
  },

  privacyTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#40377D",
  },

  privacyDescription: {
    fontSize: 11,
    color: "#625B91",
    lineHeight: 18,
    marginTop: 8,
  },
});