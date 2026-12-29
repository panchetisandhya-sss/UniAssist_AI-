
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ActionButton, Card, Heading, Label, Page, SectionTitle, SmallText } from "../../components/ui";
import { theme } from "../../constants/theme";
import { useEffect, useState } from "react";
import { getMyProfile, type UserProfile } from "../../lib/profile";
import useNotifications from "../hooks/useNotifications";
import NotificationItem from "../../components/NotificationItem";

const shortcuts = [
  { id: "gmail", icon: "✉", title: "Gmail", subtitle: "Your inbox", color: "#FDE9E7" },
  { id: "calendar", icon: "▦", title: "Calendar", subtitle: "Your schedule", color: "#E7EDFF" },
  { id: "weather", icon: "☼", title: "Weather", subtitle: "Local forecast", color: "#FFF1D8" },
  { id: "notes", icon: "▤", title: "Notes", subtitle: "Ideas & thoughts", color: "#E4F7EF" },
];

// Get the appropriate greeting based on the current time
function getGreeting(hour: number) {
  if (hour >= 5 && hour < 12) {
    return "Good morning";
  } else if (hour >= 12 && hour < 17) {
    return "Good afternoon";
  } else if (hour >= 17 && hour < 21) {
    return "Good evening";
  } else {
    return "Good night";
  }
}

// Get the current day name
function getDayName(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
  }).toUpperCase();
}

export default function HomeScreen() {
  const notifications = useNotifications();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [currentTime, setCurrentTime] = useState(new Date());

  // Load user profile from Supabase
  useEffect(() => {
    const loadProfile = async () => {
      try {
        setProfileLoading(true);
        setProfileError("");

        const userProfile = await getMyProfile();
        setProfile(userProfile);
      } catch (error) {
        console.error("Profile loading error:", error);
        setProfileError("Unable to load your profile.");
      } finally {
        setProfileLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Update current time automatically
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const greeting = getGreeting(currentTime.getHours());
  const dayName = getDayName(currentTime);

  const displayName = profile?.full_name?.trim() || "there";

  const avatarInitial = profile?.full_name?.trim()
    ? profile.full_name.trim().charAt(0).toUpperCase()
    : "U";

  return (
    <Page>
      {/* TOP BRANDING */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>✦</Text>
          </View>

          <View>
            <Text style={styles.brand}>
              uniassist<Text style={styles.brandAI}> AI</Text>
            </Text>

            <Text style={styles.brandCaption}>
              YOUR PERSONAL WORKSPACE
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push("/settings")}
          style={styles.avatar}
        >
          <Text style={styles.avatarText}>{avatarInitial}</Text>
          <View style={styles.onlineDot} />
        </Pressable>
      </View>

      {/* DYNAMIC DAILY GREETING */}
      <Heading
        eyebrow={`${dayName} · YOUR DAILY BRIEFING`}
        title={
          profileLoading
            ? `${greeting} 👋`
            : `${greeting}, ${displayName}! 👋`
        }
        subtitle={
          profileError
            ? profileError
            : "A little clarity can make a big difference today."
        }
      />

      {/* HERO SECTION */}
      <View style={styles.hero}>
        <View style={styles.heroOrb} />
        <View style={styles.heroOrbTwo} />

        <View style={styles.heroTop}>
          <View style={styles.aiPill}>
            <Text style={styles.aiPillIcon}>✦</Text>
            <Text style={styles.aiPillText}>YOUR AI SPACE</Text>
          </View>

          <Text style={styles.sparkles}>✧  ✦</Text>
        </View>

        <Text style={styles.heroTitle}>
          Make room for{"\n"}
          <Text style={styles.heroAccent}>what matters.</Text>
        </Text>

        <Text style={styles.heroDescription}>
          Your tasks, plans and important information — brought together in one calm space.
        </Text>

        <Pressable
          onPress={() => router.push("/assistant")}
          style={({ pressed }) => [
            styles.heroButton,
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={styles.heroButtonText}>Meet your assistant</Text>
          <Text style={styles.heroArrow}>↗</Text>
        </Pressable>

        <Text style={styles.demoNote}>
          PREVIEW MODE · AI CONNECTION COMING SOON
        </Text>
      </View>

      {/* YOUR OVERVIEW */}
      <SectionTitle
        title="Your overview"
        action="See tasks"
        onAction={() => router.push("/tasks")}
      />

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <View
            style={[
              styles.statIconBox,
              { backgroundColor: theme.primaryLight },
            ]}
          >
            <Text style={[styles.statIcon, { color: theme.primary }]}>✓</Text>
          </View>

          <Text style={styles.statNumber}>3</Text>
          <Text style={styles.statLabel}>Tasks pending</Text>
          <Text style={styles.statHint}>Keep moving</Text>
        </Card>

        <Card style={styles.statCard}>
          <View
            style={[
              styles.statIconBox,
              { backgroundColor: theme.dangerLight },
            ]}
          >
            <Text style={[styles.statIcon, { color: theme.danger }]}>◈</Text>
          </View>

          <Text style={styles.statNumber}>1</Text>
          <Text style={styles.statLabel}>High priority</Text>
          <Text style={styles.statHint}>Start here</Text>
        </Card>

        <Card style={styles.statCard}>
          <View
            style={[
              styles.statIconBox,
              { backgroundColor: theme.successLight },
            ]}
          >
            <Text style={[styles.statIcon, { color: theme.success }]}>⌁</Text>
          </View>

          <Text style={styles.statNumber}>0</Text>
          <Text style={styles.statLabel}>Connected apps</Text>
          <Text style={styles.statHint}>Link your tools</Text>
        </Card>
      </View>

      {notifications.length > 0 ? (
        <>
          <SectionTitle title="Your notifications" />
          {notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              title={notification.message}
              isImportant={notification.priority > 0}
            />
          ))}
        </>
      ) : null}

      {/* NEXT FOCUS */}
      <SectionTitle
        title="Your next focus"
        action="Priority center"
        onAction={() => router.push("/priority")}
      />

      <Card style={styles.focusCard}>
        <View style={styles.focusTop}>
          <View style={styles.focusIcon}>
            <Text style={styles.focusIconText}>◎</Text>
          </View>

          <View style={styles.focusBadge}>
            <Text style={styles.focusBadgeText}>SUGGESTED</Text>
          </View>
        </View>

        <Label style={{ fontSize: 17 }}>
          Choose your most important task
        </Label>

        <SmallText>
          Review your pending work and decide what deserves your attention first.
        </SmallText>

        <ActionButton
          title="Open Priority Center  →"
          secondary
          onPress={() => router.push("/priority")}
        />
      </Card>

      {/* YOUR APPS */}
      <SectionTitle
        title="Your apps"
        action="View all"
        onAction={() => router.push("/connect-apps")}
      />

      <View style={styles.appGrid}>
        {shortcuts.map((item) => (
          <Pressable
            key={item.title}
            onPress={() => {
              switch (item.id) {
                case 'gmail':
                  router.push('/gmail');
                  break;
                case 'calendar':
                  router.push('/calendar');
                  break;
                case 'weather':
                  router.push('/weather');
                  break;
                default:
                  router.push('/connect-apps');
              }
            }}
            style={({ pressed }) => [
              styles.appShortcut,
              pressed && { opacity: 0.75 },
            ]}
          >
            <View
              style={[
                styles.appIconBox,
                { backgroundColor: item.color },
              ]}
            >
              <Text style={styles.appIcon}>{item.icon}</Text>
            </View>

            <View style={styles.appCopy}>
              <Text style={styles.appTitle}>{item.title}</Text>
              <Text style={styles.appSubtitle}>{item.subtitle}</Text>
            </View>

            <Text style={styles.appChevron}>↗</Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        onPress={() => router.push("/connect-apps")}
        style={({ pressed }) => [
          styles.connectBanner,
          pressed && { opacity: 0.8 },
        ]}
      >
        <View style={styles.connectBadge}>
          <Text style={styles.connectBadgeText}>＋</Text>
        </View>

        <View style={styles.connectCopy}>
          <Text style={styles.connectTitle}>
            Bring your apps together
          </Text>

          <Text style={styles.connectDescription}>
            Connect your services when you're ready.
          </Text>
        </View>

        <Text style={styles.connectArrow}>›</Text>
      </Pressable>
    </Page>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  brandMark: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: theme.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  brandMarkText: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "900",
  },

  brand: {
    color: theme.text,
    fontSize: 19,
    fontWeight: "900",
    letterSpacing: -0.7,
  },

  brandAI: {
    color: theme.primary,
  },

  brandCaption: {
    color: theme.muted,
    fontSize: 8,
    letterSpacing: 1.35,
    fontWeight: "800",
    marginTop: 2,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "#E6E2FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  avatarText: {
    fontSize: 17,
    fontWeight: "900",
    color: theme.primaryDark,
  },

  onlineDot: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.success,
    borderWidth: 2,
    borderColor: "#FFF",
  },

  hero: {
    backgroundColor: theme.dark,
    borderRadius: 27,
    padding: 23,
    gap: 15,
    overflow: "hidden",
    position: "relative",
  },

  heroOrb: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
    right: -65,
    top: 5,
    backgroundColor: "#39336F",
    opacity: 0.85,
  },

  heroOrbTwo: {
    position: "absolute",
    width: 125,
    height: 125,
    borderRadius: 63,
    right: 10,
    top: 48,
    borderWidth: 1,
    borderColor: "#5A5298",
  },

  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  aiPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 10,
    backgroundColor: "#39335F",
  },

  aiPillIcon: {
    color: theme.lavender,
    fontSize: 13,
  },

  aiPillText: {
    color: "#E2DEFF",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  sparkles: {
    color: theme.lavender,
    fontSize: 20,
  },

  heroTitle: {
    color: "#FFFFFF",
    fontSize: 32,
    lineHeight: 37,
    letterSpacing: -1.2,
    fontWeight: "900",
    marginTop: 2,
  },

  heroAccent: {
    color: theme.lavender,
  },

  heroDescription: {
    color: "#D4D1EE",
    fontSize: 13,
    lineHeight: 20,
    maxWidth: 310,
  },

  heroButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 13,
    marginTop: 1,
  },

  heroButtonText: {
    color: theme.dark,
    fontWeight: "800",
    fontSize: 12,
  },

  heroArrow: {
    color: theme.primary,
    fontSize: 17,
    fontWeight: "900",
  },

  demoNote: {
    color: "#A9A3D7",
    fontSize: 8,
    letterSpacing: 1.05,
    fontWeight: "800",
    marginTop: 1,
  },

  statsRow: {
    flexDirection: "row",
    gap: 9,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    padding: 12,
    borderRadius: 19,
    gap: 6,
  },

  statIconBox: {
    width: 31,
    height: 31,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },

  statIcon: {
    fontSize: 17,
    fontWeight: "900",
  },

  statNumber: {
    color: theme.text,
    fontSize: 25,
    fontWeight: "900",
    letterSpacing: -0.8,
  },

  statLabel: {
    color: theme.text,
    fontSize: 10,
    fontWeight: "800",
  },

  statHint: {
    color: theme.muted,
    fontSize: 9,
  },

  focusCard: {
    borderRadius: 22,
  },

  focusTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  focusIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: theme.warningLight,
    alignItems: "center",
    justifyContent: "center",
  },

  focusIconText: {
    color: theme.warning,
    fontSize: 25,
    fontWeight: "700",
  },

  focusBadge: {
    borderRadius: 8,
    backgroundColor: theme.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  focusBadgeText: {
    color: theme.primaryDark,
    fontSize: 8,
    letterSpacing: 0.9,
    fontWeight: "900",
  },

  appGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  appShortcut: {
    width: "48%",
    flexGrow: 1,
    minWidth: 140,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
  },

  appIconBox: {
    width: 39,
    height: 39,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  appIcon: {
    color: theme.text,
    fontSize: 22,
    fontWeight: "800",
  },

  appCopy: {
    flex: 1,
    gap: 3,
  },

  appTitle: {
    color: theme.text,
    fontSize: 12,
    fontWeight: "800",
  },

  appSubtitle: {
    color: theme.muted,
    fontSize: 10,
  },

  appChevron: {
    color: theme.muted,
    fontSize: 15,
  },

  connectBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#ECEAFF",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E2DFFF",
    padding: 15,
  },

  connectBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  connectBadgeText: {
    color: theme.primary,
    fontSize: 24,
  },

  connectCopy: {
    flex: 1,
    gap: 4,
  },

  connectTitle: {
    color: theme.text,
    fontSize: 13,
    fontWeight: "900",
  },

  connectDescription: {
    color: theme.muted,
    fontSize: 10,
  },

  connectArrow: {
    color: theme.primary,
    fontSize: 26,
    fontWeight: "700",
  },
});
