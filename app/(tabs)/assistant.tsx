import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Heading, SmallText } from "../../components/ui";
import { theme } from "../../constants/theme";

type ChatMessage = { id: string; text: string; sender: "assistant" | "user" };
export default function AssistantScreen() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([{ id: "welcome", sender: "assistant", text: "Hi there! ✨ I'm Uni Assist. I can help you organize your day, think through priorities and keep your plans in one place. This preview uses demo replies while the AI service is being connected." }]);
  function sendMessage() {
    const text = input.trim(); if (!text) return;
    setMessages((previous) => [...previous, { id: `${Date.now()}-user`, sender: "user", text }, { id: `${Date.now()}-assistant`, sender: "assistant", text: "Got it — your message is in this demo conversation. When the AI backend is connected, I'll be able to respond intelligently and use only the information you authorize." }]);
    setInput("");
  }
  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? 85 : 0}>
      <View style={styles.header}>
        <View style={styles.titleRow}><View style={styles.logo}><Text style={styles.logoText}>✦</Text></View><View style={{ flex: 1 }}><Heading eyebrow="YOUR PERSONAL AI" title="Assistant" subtitle="A little help, right when you need it." /></View><View style={styles.onlinePill}><View style={styles.statusDot} /><Text style={styles.statusText}>Preview</Text></View></View>
      </View>
      <ScrollView style={styles.messages} contentContainerStyle={styles.messageList} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.dateDivider}>TODAY · YOUR CONVERSATION</Text>
        {messages.map((message) => { const isUser = message.sender === "user"; return <View key={message.id} style={[styles.messageRow, isUser && styles.userMessageRow]}>
          {!isUser && <View style={styles.assistantAvatar}><Text style={styles.avatarText}>✦</Text></View>}
          <View style={[styles.messageWrap, isUser && styles.userMessageWrap]}><Text style={[styles.senderName, isUser && styles.userSenderName]}>{isUser ? "You" : "Uni Assist"}</Text><View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}><Text style={[styles.messageText, isUser && styles.userMessageText]}>{message.text}</Text></View></View>
        </View>; })}
      </ScrollView>
      <View style={styles.bottomPanel}>
        <Text style={styles.suggestionLabel}>QUICK START</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionList}>
          <Pressable style={styles.suggestion} onPress={() => setInput("Help me plan my day")}><Text style={styles.suggestionIcon}>☼</Text><Text style={styles.suggestionText}>Plan my day</Text></Pressable>
          <Pressable style={styles.suggestion} onPress={() => setInput("Help me prioritize my tasks")}><Text style={styles.suggestionIcon}>◈</Text><Text style={styles.suggestionText}>Prioritize tasks</Text></Pressable>
          <Pressable style={styles.suggestion} onPress={() => setInput("Help me organize my week")}><Text style={styles.suggestionIcon}>▦</Text><Text style={styles.suggestionText}>Organize my week</Text></Pressable>
        </ScrollView>
        <View style={styles.inputArea}><TextInput value={input} onChangeText={setInput} placeholder="Ask me anything..." placeholderTextColor={theme.muted} style={styles.input} multiline maxLength={2000} returnKeyType="default" /><Pressable onPress={sendMessage} accessibilityRole="button" accessibilityLabel="Send message" style={({ pressed }) => [styles.sendButton, pressed && { opacity: 0.75 }]}><Text style={styles.sendText}>↑</Text></Pressable></View>
        <SmallText style={styles.disclaimer}>Demo mode · Messages are not sent to an AI service yet.</SmallText>
      </View>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background }, header: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 15, backgroundColor: theme.background, borderBottomWidth: 1, borderBottomColor: theme.border }, titleRow: { flexDirection: "row", alignItems: "center", gap: 12 }, logo: { width: 45, height: 45, borderRadius: 16, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center" }, logoText: { color: "#FFF", fontSize: 24, fontWeight: "900" }, onlinePill: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#FFFFFF", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderColor: theme.border }, statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: theme.warning }, statusText: { color: theme.muted, fontSize: 10, fontWeight: "800" }, messages: { flex: 1 }, messageList: { padding: 18, gap: 19, paddingBottom: 22, alignItems: "center" }, dateDivider: { color: theme.muted, fontSize: 9, letterSpacing: 1.4, fontWeight: "800", marginVertical: 2 }, messageRow: { width: "100%", maxWidth: 680, flexDirection: "row", alignItems: "flex-start", gap: 9 }, userMessageRow: { justifyContent: "flex-end" }, assistantAvatar: { width: 31, height: 31, borderRadius: 11, backgroundColor: theme.primaryLight, alignItems: "center", justifyContent: "center", marginTop: 17 }, avatarText: { color: theme.primary, fontSize: 17, fontWeight: "900" }, messageWrap: { maxWidth: "86%", gap: 6 }, userMessageWrap: { alignItems: "flex-end" }, senderName: { color: theme.muted, fontSize: 10, fontWeight: "800", paddingHorizontal: 2 }, userSenderName: { textAlign: "right" }, bubble: { padding: 14, borderRadius: 18 }, assistantBubble: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: theme.border, borderTopLeftRadius: 5 }, userBubble: { backgroundColor: theme.primary, borderTopRightRadius: 5 }, messageText: { color: theme.text, fontSize: 13, lineHeight: 21 }, userMessageText: { color: "#FFFFFF" }, bottomPanel: { backgroundColor: "#FFFFFF", borderTopWidth: 1, borderTopColor: theme.border, paddingTop: 13, paddingBottom: 8 }, suggestionLabel: { color: theme.muted, fontSize: 9, fontWeight: "900", letterSpacing: 1.4, paddingHorizontal: 18, marginBottom: 9 }, suggestionList: { paddingHorizontal: 18, paddingBottom: 13, gap: 8 }, suggestion: { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.background }, suggestionIcon: { color: theme.primary, fontSize: 13 }, suggestionText: { color: theme.text, fontSize: 11, fontWeight: "700" }, inputArea: { flexDirection: "row", alignItems: "flex-end", gap: 9, marginHorizontal: 14, padding: 7, borderRadius: 19, backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border }, input: { flex: 1, maxHeight: 100, minHeight: 44, paddingHorizontal: 10, paddingVertical: 10, color: theme.text, fontSize: 13 }, sendButton: { width: 42, height: 42, borderRadius: 14, backgroundColor: theme.primary, alignItems: "center", justifyContent: "center" }, sendText: { color: "#FFFFFF", fontSize: 25, fontWeight: "800", marginTop: -2 }, disclaimer: { textAlign: "center", fontSize: 9, paddingTop: 8, paddingBottom: 2 },
});
