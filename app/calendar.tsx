import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Card, Page, SmallText } from "../components/ui";
import { theme } from "../constants/theme";

type Reminder = { id: string; title: string; date: string };

const REMINDERS_KEY = "uniassistai.calendar.reminders";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function moveMonth(date: Date, amount: number) {
  const target = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const lastDay = new Date(
    target.getFullYear(),
    target.getMonth() + 1,
    0,
  ).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
}

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadReminders() {
      try {
        const stored = await AsyncStorage.getItem(REMINDERS_KEY);
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (
            !Array.isArray(parsed) ||
            !parsed.every(
              (item) =>
                item &&
                typeof item.id === "string" &&
                typeof item.title === "string" &&
                typeof item.date === "string",
            )
          ) {
            throw new Error("Stored calendar reminders have an invalid format.");
          }
          if (mounted) setReminders(parsed as Reminder[]);
        }
      } catch (error) {
        console.error("Unable to load calendar reminders:", error);
        if (mounted) {
          setLoadError("Reminders could not be loaded from this device.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadReminders();
    return () => {
      mounted = false;
    };
  }, []);

  const monthDays = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const numberOfDays = new Date(year, month + 1, 0).getDate();
    return [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: numberOfDays }, (_, index) => index + 1),
    ];
  }, [selectedDate]);

  const selectedKey = dateKey(selectedDate);
  const dayReminders = reminders.filter((reminder) => reminder.date === selectedKey);

  async function saveReminders(nextReminders: Reminder[]) {
    setSaveError("");
    try {
      await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(nextReminders));
      setReminders(nextReminders);
      return true;
    } catch (error) {
      console.error("Unable to save calendar reminders:", error);
      setSaveError("Your change could not be saved. Please try again.");
      return false;
    }
  }

  async function addReminder() {
    const title = newTitle.trim();
    if (!title) {
      setSaveError("Enter a reminder before saving.");
      return;
    }
    const reminder: Reminder = {
      id: `${Date.now()}`,
      title,
      date: selectedKey,
    };
    if (await saveReminders([reminder, ...reminders])) {
      setNewTitle("");
      setModalVisible(false);
    }
  }

  async function deleteReminder(id: string) {
    await saveReminders(reminders.filter((reminder) => reminder.id !== id));
  }

  function changeMonth(amount: number) {
    setSelectedDate((date) => moveMonth(date, amount));
  }

  return (
    <Page>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>YOUR SCHEDULE</Text>
          <Text style={styles.title}>Calendar</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setSelectedDate(new Date());
            setSaveError("");
            setModalVisible(true);
          }}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>＋ Reminder</Text>
        </Pressable>
      </View>

      <Card style={styles.calendarCard}>
        <View style={styles.monthHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            onPress={() => changeMonth(-1)}
            style={styles.monthButton}
          >
            <Text style={styles.monthArrow}>‹</Text>
          </Pressable>
          <Text style={styles.monthTitle}>
            {MONTHS[selectedDate.getMonth()]} {selectedDate.getFullYear()}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            onPress={() => changeMonth(1)}
            style={styles.monthButton}
          >
            <Text style={styles.monthArrow}>›</Text>
          </Pressable>
        </View>

        <View style={styles.grid}>
          {WEEKDAYS.map((weekday) => (
            <Text key={weekday} style={styles.weekday}>
              {weekday}
            </Text>
          ))}
          {monthDays.map((day, index) => {
            if (day === null) {
              return <View key={`blank-${index}`} style={styles.dayCell} />;
            }
            const date = new Date(
              selectedDate.getFullYear(),
              selectedDate.getMonth(),
              day,
            );
            const key = dateKey(date);
            const isSelected = key === selectedKey;
            const isToday = key === dateKey(new Date());
            const hasReminders = reminders.some((reminder) => reminder.date === key);
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={`${MONTHS[date.getMonth()]} ${day}${hasReminders ? ", has reminders" : ""}`}
                accessibilityState={{ selected: isSelected }}
                onPress={() => setSelectedDate(date)}
                style={styles.dayCell}
              >
                <View
                  style={[
                    styles.dayNumber,
                    isToday && styles.todayNumber,
                    isSelected && styles.selectedNumber,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isToday && styles.todayText,
                      isSelected && styles.selectedText,
                    ]}
                  >
                    {day}
                  </Text>
                </View>
                {hasReminders ? <View style={styles.reminderDot} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Card>

      <View style={styles.dayHeader}>
        <View>
          <Text style={styles.dayTitle}>
            {selectedDate.toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </Text>
          <SmallText>
            {dayReminders.length === 1
              ? "1 reminder"
              : `${dayReminders.length} reminders`}
          </SmallText>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setSaveError("");
            setModalVisible(true);
          }}
          style={styles.addDayButton}
        >
          <Text style={styles.addDayText}>＋</Text>
        </Pressable>
      </View>

      {loadError ? <Text style={styles.errorText}>{loadError}</Text> : null}
      {saveError && !modalVisible ? (
        <Text style={styles.errorText}>{saveError}</Text>
      ) : null}

      {loading ? (
        <ActivityIndicator color={theme.primary} />
      ) : dayReminders.length ? (
        dayReminders.map((reminder) => (
          <Card key={reminder.id} style={styles.reminderCard}>
            <View style={styles.reminderMarker} />
            <Text style={styles.reminderTitle}>{reminder.title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Delete ${reminder.title}`}
              onPress={() => deleteReminder(reminder.id)}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteText}>×</Text>
            </Pressable>
          </Card>
        ))
      ) : (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Nothing planned yet</Text>
          <SmallText>Add a reminder to keep this day on track.</SmallText>
        </Card>
      )}

      <SmallText style={styles.localNote}>
        Reminders are saved on this device and do not sync with Google Calendar.
      </SmallText>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New reminder</Text>
            <SmallText>
              {selectedDate.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
              })}
            </SmallText>
            <TextInput
              accessibilityLabel="Reminder title"
              autoFocus
              maxLength={120}
              onChangeText={setNewTitle}
              onSubmitEditing={addReminder}
              placeholder="What do you need to remember?"
              placeholderTextColor={theme.muted}
              returnKeyType="done"
              style={styles.input}
              value={newTitle}
            />
            {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}
            <View style={styles.modalActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setModalVisible(false);
                  setNewTitle("");
                  setSaveError("");
                }}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={addReminder}
                style={styles.saveButton}
              >
                <Text style={styles.saveText}>Save reminder</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </Page>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  eyebrow: {
    color: theme.primary,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  title: { color: theme.text, fontSize: 28, fontWeight: "900" },
  addButton: {
    backgroundColor: theme.primary,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  addButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  calendarCard: { padding: 14, gap: 12 },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: theme.background,
    alignItems: "center",
    justifyContent: "center",
  },
  monthArrow: { color: theme.primary, fontSize: 25, lineHeight: 29 },
  monthTitle: { color: theme.text, fontSize: 16, fontWeight: "900" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  weekday: {
    width: "14.2857%",
    textAlign: "center",
    color: theme.muted,
    fontSize: 10,
    fontWeight: "800",
    paddingVertical: 8,
  },
  dayCell: {
    width: "14.2857%",
    height: 43,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNumber: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  todayNumber: { borderWidth: 1, borderColor: theme.primary },
  selectedNumber: { backgroundColor: theme.primary },
  dayText: { color: theme.text, fontSize: 12, fontWeight: "700" },
  todayText: { color: theme.primary },
  selectedText: { color: "#FFFFFF" },
  reminderDot: {
    position: "absolute",
    bottom: 1,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.warning,
  },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  dayTitle: { color: theme.text, fontSize: 17, fontWeight: "900" },
  addDayButton: {
    width: 37,
    height: 37,
    borderRadius: 13,
    backgroundColor: theme.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  addDayText: { color: theme.primary, fontSize: 23, fontWeight: "700" },
  reminderCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    gap: 11,
  },
  reminderMarker: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: 3,
    backgroundColor: theme.primary,
  },
  reminderTitle: { flex: 1, color: theme.text, fontSize: 13, fontWeight: "700" },
  deleteButton: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.dangerLight,
  },
  deleteText: { color: theme.danger, fontSize: 21, lineHeight: 24 },
  emptyCard: { alignItems: "center", paddingVertical: 21 },
  emptyTitle: { color: theme.text, fontSize: 14, fontWeight: "800" },
  localNote: { fontSize: 10, textAlign: "center", paddingHorizontal: 8 },
  errorText: { color: theme.danger, fontSize: 12 },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 22,
    backgroundColor: "#17152A99",
  },
  modalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 20,
    gap: 12,
  },
  modalTitle: { color: theme.text, fontSize: 20, fontWeight: "900" },
  input: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 13,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: theme.text,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
    marginTop: 3,
  },
  cancelButton: { padding: 11 },
  cancelText: { color: theme.muted, fontSize: 12, fontWeight: "800" },
  saveButton: {
    backgroundColor: theme.primary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  saveText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
});
