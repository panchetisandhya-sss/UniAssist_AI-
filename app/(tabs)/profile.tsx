import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { supabase } from "../../lib/supabase";
import { getMyProfile, type UserProfile } from "../../lib/profile";

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load profile information from Supabase
  const loadProfile = async () => {
    try {
      setLoading(true);

      const data = await getMyProfile();

      setProfile(data);
      setFullName(data?.full_name ?? "");
    } catch (error) {
      console.error("Profile loading error:", error);
      Alert.alert("Error", "Unable to load your profile.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // Save updated name to Supabase
  const handleSave = async () => {
    const trimmedName = fullName.trim();

    if (!trimmedName) {
      Alert.alert("Invalid Name", "Please enter your full name.");
      return;
    }

    if (!profile) return;

    try {
      setSaving(true);

      const { error } = await supabase
        .from("profiles")
        .update({ full_name: trimmedName })
        .eq("id", profile.id);

      if (error) throw error;

      setProfile({
        ...profile,
        full_name: trimmedName,
      });

      setFullName(trimmedName);
      setEditing(false);

      Alert.alert("Success", "Your profile has been updated.");
    } catch (error) {
      console.error("Profile update error:", error);
      Alert.alert("Error", "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFullName(profile?.full_name ?? "");
    setEditing(false);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6658D3" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Profile information not found.</Text>
        <TouchableOpacity style={styles.button} onPress={loadProfile}>
          <Text style={styles.buttonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const initial = (profile.full_name || profile.email || "U")
    .charAt(0)
    .toUpperCase();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>My Profile</Text>
        <Text style={styles.subtitle}>
          Manage your personal information
        </Text>

        {/* Profile Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>

          <Text style={styles.name}>
            {profile.full_name || "Your Name"}
          </Text>

          <Text style={styles.email}>{profile.email}</Text>
        </View>

        {/* Personal Information */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Personal Information</Text>

            {!editing && (
              <TouchableOpacity onPress={() => setEditing(true)}>
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.label}>Full Name</Text>

          <TextInput
            style={[
              styles.input,
              !editing && styles.disabledInput,
            ]}
            value={fullName}
            onChangeText={setFullName}
            editable={editing}
            placeholder="Enter your full name"
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Email Address</Text>

          <TextInput
            style={[styles.input, styles.disabledInput]}
            value={profile.email ?? ""}
            editable={false}
          />

          {editing && (
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancel}
                disabled={saving}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.button}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text style={styles.footer}>
          Your information is securely stored in your Uni Assist AI account.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FC",
  },
  content: {
    padding: 22,
    paddingTop: 35,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8F7FC",
  },
  heading: {
    fontSize: 27,
    fontWeight: "800",
    color: "#25223A",
  },
  subtitle: {
    fontSize: 14,
    color: "#858195",
    marginTop: 6,
  },
  avatarSection: {
    alignItems: "center",
    marginVertical: 30,
  },
  avatar: {
    width: 95,
    height: 95,
    borderRadius: 50,
    backgroundColor: "#E8E3FF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  avatarText: {
    fontSize: 38,
    fontWeight: "800",
    color: "#6658D3",
  },
  name: {
    fontSize: 21,
    fontWeight: "700",
    color: "#25223A",
    marginTop: 14,
  },
  email: {
    fontSize: 14,
    color: "#858195",
    marginTop: 5,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    elevation: 3,
    shadowColor: "#000000",
    shadowOpacity: 0.04,
    shadowRadius: 10,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 22,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#25223A",
  },
  editText: {
    color: "#6658D3",
    fontWeight: "700",
    fontSize: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#777386",
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#E8E6F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#25223A",
    marginBottom: 20,
    backgroundColor: "#FFFFFF",
  },
  disabledInput: {
    backgroundColor: "#F7F6FA",
    color: "#777386",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 5,
  },
  button: {
    backgroundColor: "#6658D3",
    paddingHorizontal: 20,
    height: 46,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  cancelButton: {
    height: 46,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  cancelText: {
    color: "#777386",
    fontWeight: "700",
  },
  loadingText: {
    color: "#858195",
    marginTop: 12,
  },
  errorText: {
    color: "#D9534F",
    marginBottom: 15,
  },
  footer: {
    fontSize: 12,
    color: "#9994A8",
    textAlign: "center",
    marginTop: 25,
    lineHeight: 19,
  },
});