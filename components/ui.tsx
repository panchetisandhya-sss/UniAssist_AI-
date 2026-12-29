import React, { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextStyle, View, ViewStyle, type StyleProp } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { theme } from "../constants/theme";

type PageProps = { children: ReactNode };
export function Page({ children }: PageProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

export function Heading({ title, subtitle, eyebrow }: { title: string; subtitle?: string; eyebrow?: string }) {
  return (
    <View style={styles.heading}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}
      <Text style={styles.headingTitle}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}
export function Label({ children, style }: { children: ReactNode; style?: TextStyle }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}
export function SmallText({ children, style }: { children: ReactNode; style?: TextStyle }) {
  return <Text style={[styles.smallText, style]}>{children}</Text>;
}
export function ActionButton({ title, onPress, secondary = false }: { title: string; onPress: () => void; secondary?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.button, secondary && styles.secondaryButton, pressed && styles.pressed]}>
      <Text style={[styles.buttonText, secondary && styles.secondaryButtonText]}>{title}</Text>
    </Pressable>
  );
}
export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionText}>{title}</Text>
      {action && onAction ? <Pressable onPress={onAction} accessibilityRole="button"><Text style={styles.sectionAction}>{action}  ›</Text></Pressable> : null}
    </View>
  );
}
export function EmptyState({ title, description }: { title: string; description: string }) {
  return <Card><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.subtitle}>{description}</Text></Card>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.background },
  page: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 34, alignItems: "center" },
  content: { width: "100%", maxWidth: 720, gap: 20 },
  heading: { gap: 6, marginBottom: 1 },
  eyebrow: { color: theme.primary, fontSize: 10, fontWeight: "900", letterSpacing: 1.8, marginBottom: 2 },
  headingTitle: { fontSize: 29, lineHeight: 35, fontWeight: "800", letterSpacing: -0.8, color: theme.text },
  subtitle: { fontSize: 13, lineHeight: 20, color: theme.muted },
  card: { backgroundColor: theme.surface, borderRadius: 22, borderWidth: 1, borderColor: theme.border, padding: 17, gap: 12, shadowColor: theme.shadow, shadowOpacity: 0.035, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 1 },
  label: { color: theme.text, fontSize: 15, fontWeight: "800", letterSpacing: -0.2 },
  smallText: { color: theme.muted, fontSize: 12, lineHeight: 18 },
  button: { backgroundColor: theme.primary, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 17, alignItems: "center", justifyContent: "center", shadowColor: theme.primary, shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  buttonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  secondaryButton: { backgroundColor: theme.primaryLight, shadowOpacity: 0, elevation: 0 },
  secondaryButtonText: { color: theme.primaryDark },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  sectionTitle: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 1 },
  sectionText: { color: theme.text, fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  sectionAction: { color: theme.primary, fontWeight: "800", fontSize: 12 },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: theme.text },
});
