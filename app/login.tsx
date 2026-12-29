import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { theme } from "../constants/theme";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { supabase } from "../lib/supabase";

export default function LoginScreen() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
 async function handleGoogleSignIn() {
  console.log("Google sign-in started");

  try {
    const redirectUrl = Linking.createURL("login");
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: redirectUrl,
      },
    });

    if (error) {
      console.error("Google OAuth error:", error);
      Alert.alert("Google Sign-In Failed", error.message);
      return;
    }

    if (!data?.url) {
      Alert.alert("Google Sign-In Failed", "No authentication URL received.");
      return;
    }

    // Web: let Supabase handle full-page redirect
    if (Platform.OS === "web") {
      const a = document.createElement("a");
      a.href = data.url;
      a.click();
      return;
    }

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
    if (result.type !== "success") {
      Alert.alert("Google Sign-In Failed", "Authentication was cancelled or failed.");
      return;
    }
    // After returning from the browser, fetch the updated session.
    const { data: sessionData, error: sessErr } = await supabase.auth.getSession();
    if (sessErr) {
      Alert.alert("Google Sign-In Failed", sessErr.message);
      return;
    }
    if (sessionData.session) {
      router.replace("/(tabs)");
    } else {
      Alert.alert("Google Sign-In Failed", "No active session after authentication.");
    }
  } catch (err) {
    console.error("Google sign-in exception:", err);
    Alert.alert(
      "Connection Error",
      err instanceof Error ? err.message : "Please try again."
    );
  }
}

  // Forgot password handler
  async function handleForgotPassword() {
    if (!email.trim()) {
      Alert.alert('Email required', 'Please enter your email address to reset your password.');
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: Linking.createURL('login'),
      });
      if (error) {
        Alert.alert('Password reset failed', error.message);
      } else {
        Alert.alert('Check your email', 'A password reset link has been sent to your email address.');
      }
    } catch (e) {
      Alert.alert('Error', 'Unable to send password reset. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  }
  async function handleContinue() {
  if (isLoading) return;

  const cleanEmail = email.trim().toLowerCase();

  if (isSignUp && !name.trim()) {
    Alert.alert("Name required", "Please enter your name.");
    return;
  }

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    Alert.alert("Invalid email", "Please enter a valid email address.");
    return;
  }

  if (password.length < 6) {
    Alert.alert(
      "Password too short",
      "Please enter a password with at least 6 characters."
    );
    return;
  }

  setIsLoading(true);

  try {
    if (isSignUp) {
      // Register a new user.
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: name.trim(),

          },
             emailRedirectTo: "http://localhost:8081",
        },
      });

      if (error) {
        Alert.alert("Registration failed", error.message);
        return;
      }

      if (data.session) {
        Alert.alert(
          "Account created",
          "Your account was created successfully."
        );

        router.replace("/(tabs)");
      } else {
        Alert.alert(
          "Check your email",
          "Your registration was submitted. If email verification is enabled, confirm your email before signing in."
        );

        setIsSignUp(false);
        setPassword("");
      }
    } else {
      // Sign in an existing user.
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        Alert.alert("Sign-in failed", error.message);
        return;
      }

      // Supabase has authenticated the user.
      router.replace("/(tabs)");
    }
  } catch {
    Alert.alert(
      "Connection error",
      "Could not connect to the authentication service. Please try again."
    );
  } finally {
    setIsLoading(false);
  }
  
}
  

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.logoOuter}>
            <View style={styles.logoInner}>
              <Text style={styles.logoSpark}>✦</Text>
            </View>
          </View>
          <Text style={styles.brand}>Uni Assist <Text style={styles.brandAccent}>AI</Text></Text>
          <Text style={styles.tagline}>Your day, thoughtfully organized.</Text>
          <View style={styles.orbitOne} />
          <View style={styles.orbitTwo} />
        </View>

        <View style={styles.formCard}>
          <Text style={styles.welcome}>{isSignUp ? "Create your account" : "Welcome back"}</Text>
          <Text style={styles.subtitle}>
            {isSignUp
              ? "Set up your personal AI workspace."
              : "Sign in to continue to your personal workspace."}
          </Text>

          {isSignUp && (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Full name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                placeholderTextColor="#9B9CB0"
                autoCapitalize="words"
                style={styles.input}
                returnKeyType="next"
              />
            </View>
          )}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Email address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="#9B9CB0"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
              returnKeyType="next"
            />
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.passwordLabelRow}>
              <Text style={styles.label}>Password</Text>
              {!isSignUp && (
                <Pressable onPress={handleForgotPassword}>
                  <Text style={styles.forgot}>Forgot password?</Text>
                </Pressable>
              )}
            </View>
            <View style={styles.passwordBox}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor="#9B9CB0"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                style={styles.passwordInput}
                returnKeyType="done"
                onSubmitEditing={handleContinue}
              />
              <Pressable onPress={() => setShowPassword(!showPassword)} hitSlop={10}>
                <Text style={styles.showPassword}>{showPassword ? "Hide" : "Show"}</Text>
              </Pressable>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleContinue}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.primaryButtonText}>
  {isLoading
    ? "Please wait..."
    : isSignUp
      ? "Create account"
      : "Sign in"}
</Text>
            <Text style={styles.buttonArrow}>→</Text>
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.divider} />
          </View>

          <Pressable
  onPress={handleGoogleSignIn}
  style={({ pressed }) => [
    styles.googleButton,
    pressed && styles.pressed,
  ]}
>
  <Text style={styles.googleButtonText}>
    Continue with Google
  </Text>
</Pressable>

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>
              {isSignUp ? "Already have an account? " : "Don't have an account? "}
            </Text>
            <Pressable onPress={() => setIsSignUp(!isSignUp)}>
              <Text style={styles.switchLink}>{isSignUp ? "Sign in" : "Create account"}</Text>
            </Pressable>
          </View>

          <Text style={styles.privacyNote}>Your workspace is personal. Connect apps only when you're ready.</Text>
        </View>

        <Text style={styles.footer}>MADE FOR A MORE FOCUSED DAY</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.dark },
  scrollContent: { flexGrow: 1, paddingBottom: 26 },
  hero: {
    minHeight: 245,
    backgroundColor: theme.dark,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 32,
    paddingBottom: 42,
    overflow: "hidden",
  },
  logoOuter: {
    width: 66, height: 66, borderRadius: 23, backgroundColor: "#FFFFFF1C",
    alignItems: "center", justifyContent: "center", marginBottom: 13,
    borderWidth: 1, borderColor: "#FFFFFF30",
  },
  logoInner: {
    width: 48, height: 48, borderRadius: 17, backgroundColor: theme.primary,
    alignItems: "center", justifyContent: "center",
  },
  logoSpark: { color: "#FFFFFF", fontSize: 29, fontWeight: "700" },
  brand: { color: "#FFFFFF", fontSize: 29, fontWeight: "800", letterSpacing: -0.7 },
  brandAccent: { color: theme.lavender },
  tagline: { color: "#D0CFF0", fontSize: 14, marginTop: 8 },
  orbitOne: {
    position: "absolute", width: 250, height: 250, borderRadius: 125,
    borderWidth: 1, borderColor: "#FFFFFF12", top: -170, left: -100,
  },
  orbitTwo: {
    position: "absolute", width: 210, height: 210, borderRadius: 105,
    borderWidth: 1, borderColor: "#FFFFFF12", bottom: -160, right: -50,
  },
  formCard: {
    backgroundColor: "#FFFFFF", borderTopLeftRadius: 30, borderTopRightRadius: 30,
    marginTop: -22, paddingHorizontal: 24, paddingTop: 29, paddingBottom: 25,
    minHeight: 500,
  },
  welcome: { color: theme.text, fontSize: 25, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { color: theme.muted, fontSize: 14, lineHeight: 21, marginTop: 7, marginBottom: 25 },
  fieldGroup: { marginBottom: 17 },
  label: { color: theme.text, fontSize: 13, fontWeight: "700", marginBottom: 8 },
  input: {
    minHeight: 52, borderWidth: 1, borderColor: theme.border, borderRadius: 14,
    paddingHorizontal: 15, color: theme.text, fontSize: 15, backgroundColor: "#FCFCFF",
  },
  passwordLabelRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  forgot: { color: theme.primary, fontSize: 12, fontWeight: "700" },
  passwordBox: {
    minHeight: 52, borderWidth: 1, borderColor: theme.border, borderRadius: 14,
    paddingLeft: 15, paddingRight: 14, flexDirection: "row", alignItems: "center",
    backgroundColor: "#FCFCFF",
  },
  passwordInput: { flex: 1, color: theme.text, fontSize: 15, paddingVertical: 12 },
  showPassword: { color: theme.primary, fontSize: 12, fontWeight: "800", paddingLeft: 8 },
  primaryButton: {
    minHeight: 54, backgroundColor: theme.primary, borderRadius: 15,
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    marginTop: 4, shadowColor: theme.primary, shadowOpacity: 0.22,
    shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  buttonArrow: { color: "#FFFFFF", fontSize: 21, fontWeight: "600", marginLeft: 10, marginTop: -2 },
  pressed: { opacity: 0.84 },
  dividerRow: { flexDirection: "row", alignItems: "center", marginVertical: 22, gap: 12 },
  divider: { flex: 1, height: 1, backgroundColor: theme.border },
  dividerText: { color: "#A1A2B3", fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  googleButton: {
    minHeight: 52, borderWidth: 1, borderColor: theme.border, borderRadius: 14,
    flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF",
  },
  googleG: { color: "#4285F4", fontSize: 19, fontWeight: "900", marginRight: 10 },
  googleButtonText: { color: theme.text, fontSize: 14, fontWeight: "700" },
  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 24, flexWrap: "wrap" },
  switchText: { color: theme.muted, fontSize: 13 },
  switchLink: { color: theme.primary, fontSize: 13, fontWeight: "800" },
  privacyNote: { color: "#999AAC", fontSize: 11, lineHeight: 17, textAlign: "center", marginTop: 23, paddingHorizontal: 8 },
  footer: { color: "#A7A5D0", fontSize: 9, fontWeight: "800", letterSpacing: 2, textAlign: "center", marginTop: 19 },
});
