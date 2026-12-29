import React, { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ActionButton, Card, Heading, Page, SmallText } from "../../components/ui";
import { theme } from "../../constants/theme";
import { supabase } from "../../lib/supabase";

type Task = { id: string; title: string; completed: boolean };

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch tasks on mount
  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      const { data, error } = await supabase.from("tasks").select("*");
      if (error) {
        console.error("Error fetching tasks", error);
        Alert.alert("Error", "Failed to load tasks.");
      } else {
        setTasks(data as Task[]);
      }
      setLoading(false);
    };
    fetchTasks();
  }, []);

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;

  async function addTask() {
    const title = newTask.trim();
    if (!title) {
      Alert.alert("Enter a task", "Please type a task before adding it.");
      return;
    }
    const newItem: Task = { id: `${Date.now()}`, title, completed: false };
    const { error } = await supabase.from("tasks").insert(newItem);
    if (error) {
      console.error("Error adding task", error);
      Alert.alert("Error", "Failed to add task.");
    } else {
      setTasks((current) => [newItem, ...current]);
      setNewTask("");
    }
  }

  async function toggleTask(id: string) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    const { error } = await supabase
      .from("tasks")
      .update({ completed: !task.completed })
      .eq("id", id);
    if (error) {
      console.error("Error toggling task", error);
      Alert.alert("Error", "Failed to update task.");
    } else {
      setTasks((current) =>
        current.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      );
    }
  }

  async function deleteTask(id: string) {
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) {
      console.error("Error deleting task", error);
      Alert.alert("Error", "Failed to delete task.");
    } else {
      setTasks((current) => current.filter((t) => t.id !== id));
    }
  }

  return (
    <Page>
      <Heading
        eyebrow="SMALL STEPS ADD UP"
        title="My Tasks"
        subtitle="Turn your plans into progress, one task at a time."
      />
      <View style={styles.summaryCard}>
        <View style={styles.summaryTop}>
          <View>
            <Text style={styles.summaryEyebrow}>YOUR PROGRESS</Text>
            <Text style={styles.summaryTitle}>
              {completedCount} of {tasks.length} completed
            </Text>
          </View>
          <View style={styles.progressCircle}>
            <Text style={styles.progressPercent}>
              {tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0}%
            </Text>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${tasks.length ? (completedCount / tasks.length) * 100 : 0}%` },
            ]}
          />
        </View>
        <View style={styles.summaryStats}>
          <View>
            <Text style={styles.summaryNumber}>{pendingCount}</Text>
            <Text style={styles.summaryLabel}>To do</Text>
          </View>
          <View>
            <Text style={styles.summaryNumber}>{completedCount}</Text>
            <Text style={styles.summaryLabel}>Completed</Text>
          </View>
          <View>
            <Text style={styles.summaryNumber}>{tasks.length}</Text>
            <Text style={styles.summaryLabel}>All tasks</Text>
          </View>
        </View>
      </View>

      <Card style={styles.createCard}>
        <View style={styles.createHeading}>
          <View style={styles.createIcon}>
            <Text style={styles.createIconText}>＋</Text>
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={styles.formTitle}>Add a new task</Text>
            <SmallText>What would you like to get done?</SmallText>
          </View>
        </View>
        <TextInput
          value={newTask}
          onChangeText={setNewTask}
          placeholder="e.g. Finish assignment draft"
          placeholderTextColor={theme.muted}
          style={styles.input}
          onSubmitEditing={addTask}
          returnKeyType="done"
          maxLength={200}
        />
        <ActionButton title="＋  Add task" onPress={addTask} />
      </Card>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Your task list</Text>
        <View style={styles.countPill}>
          <Text style={styles.countPillText}>{pendingCount} remaining</Text>
        </View>
      </View>

      {tasks.length === 0 ? (
        <Card>
          <Text style={styles.emptyTitle}>A fresh start ✨</Text>
          <SmallText>Add a task above and take the first step.</SmallText>
        </Card>
      ) : (
        tasks.map((task, index) => (
          <Card key={task.id} style={[styles.taskCard, task.completed && styles.completedCard]}>
            <Pressable
              onPress={() => toggleTask(task.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: task.completed }}
              style={styles.taskMain}
            >
              <View style={[styles.checkbox, task.completed && styles.checkedBox]}>
                {task.completed ? (
                  <Text style={styles.checkmark}>✓</Text>
                ) : (
                  <Text style={styles.taskIndex}>{String(index + 1).padStart(2, "0")}</Text>
                )}
              </View>
              <View style={styles.taskCopy}>
                <Text style={[styles.taskText, task.completed && styles.completedText]}>{task.title}</Text>
                <Text style={styles.taskMeta}>{task.completed ? "COMPLETED" : "IN YOUR LIST"}</Text>
              </View>
            </Pressable>
            <Pressable onPress={() => deleteTask(task.id)} accessibilityRole="button" accessibilityLabel={`Delete ${task.title}`} style={styles.deleteButton}>
              <Text style={styles.deleteText}>×</Text>
            </Pressable>
          </Card>
        ))
      )}

      {loading ? (
        <Text style={styles.footer}>Loading tasks...</Text>
      ) : (
        <SmallText style={styles.footer}>Your tasks are synced with the backend.</SmallText>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  summaryCard: { backgroundColor: theme.dark, borderRadius: 25, padding: 21, gap: 16 },
  summaryTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  summaryEyebrow: { color: "#B8B2E5", fontSize: 9, fontWeight: "900", letterSpacing: 1.4, marginBottom: 7 },
  summaryTitle: { color: "#FFFFFF", fontSize: 19, fontWeight: "900", letterSpacing: -0.5 },
  progressCircle: { width: 55, height: 55, borderRadius: 28, borderWidth: 3, borderColor: theme.lavender, alignItems: "center", justifyContent: "center" },
  progressPercent: { color: "#FFFFFF", fontSize: 13, fontWeight: "900" },
  progressTrack: { height: 7, borderRadius: 5, backgroundColor: "#403A6A", overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 5, backgroundColor: theme.lavender },
  summaryStats: { flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: "#403A6A", paddingTop: 14 },
  summaryNumber: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  summaryLabel: { color: "#B8B2E5", fontSize: 10, marginTop: 3 },
  createCard: { gap: 13 },
  createHeading: { flexDirection: "row", alignItems: "center", gap: 11 },
  createIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: theme.primaryLight, alignItems: "center", justifyContent: "center" },
  createIconText: { color: theme.primary, fontSize: 24 },
  formTitle: { color: theme.text, fontSize: 15, fontWeight: "900" },
  input: { backgroundColor: theme.background, borderColor: theme.border, borderWidth: 1, borderRadius: 14, minHeight: 49, paddingHorizontal: 14, color: theme.text, fontSize: 13 },
  listHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: -7 },
  listTitle: { color: theme.text, fontSize: 17, fontWeight: "900", letterSpacing: -0.3 },
  countPill: { backgroundColor: theme.primaryLight, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 6 },
  countPillText: { color: theme.primaryDark, fontSize: 10, fontWeight: "800" },
  taskCard: { flexDirection: "row", alignItems: "center", gap: 8, padding: 13 },
  completedCard: { backgroundColor: "#FBFCFE" },
  taskMain: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  checkbox: { width: 28, height: 28, borderRadius: 10, borderWidth: 1.5, borderColor: "#DCD9F8", justifyContent: "center", alignItems: "center", backgroundColor: theme.background },
  checkedBox: { backgroundColor: theme.primary, borderColor: theme.primary },
  checkmark: { color: "#FFFFFF", fontWeight: "900", fontSize: 14 },
  taskIndex: { color: theme.primary, fontSize: 9, fontWeight: "900" },
  taskCopy: { flex: 1, gap: 5 },
  taskText: { fontSize: 13, lineHeight: 19, color: theme.text, fontWeight: "700" },
  completedText: { color: theme.muted, textDecorationLine: "line-through" },
  taskMeta: { color: theme.muted, fontSize: 8, letterSpacing: 1, fontWeight: "800" },
  deleteButton: { width: 31, height: 31, borderRadius: 11, backgroundColor: theme.dangerLight, alignItems: "center", justifyContent: "center" },
  deleteText: { color: theme.danger, fontSize: 22, fontWeight: "500", marginTop: -2 },
  emptyTitle: { color: theme.text, fontWeight: "800", fontSize: 16 },
  footer: { textAlign: "center", fontSize: 10, lineHeight: 16, paddingHorizontal: 8 },
});
