import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Audio } from "expo-av";
import * as Haptics from "expo-haptics";
import { conversationsApi } from "../api/client";

const COLORS = {
  primary: "#2563eb",
  primaryLight: "#dbeafe",
  amber: "#f59e0b",
  gray50: "#f9fafb",
  gray100: "#f3f4f6",
  gray200: "#e5e7eb",
  gray500: "#6b7280",
  gray900: "#111827",
  white: "#ffffff",
};

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  xpEarned?: number;
  correction?: { hasErrors: boolean; corrections: { original: string; corrected: string }[] };
}

export default function ChatScreen() {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    conversationsApi.start("Free conversation practice").then((res) => {
      setConversationId(res.data.id);
    });
  }, []);

  async function sendMessage() {
    if (!input.trim() || !conversationId) return;
    const text = input.trim();
    setInput("");
    setIsTyping(true);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await conversationsApi.sendMessage(conversationId, text);
      const aiMsg: Message = {
        id: res.data.message.id,
        role: "assistant",
        content: res.data.message.content,
        correction: res.data.correction,
        xpEarned: res.data.xpEarned,
      };
      setMessages((prev) => [...prev, aiMsg]);
      if (res.data.xpEarned > 0) await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      setMessages((prev) => [...prev, {
        id: "err-" + Date.now(),
        role: "assistant",
        content: "Sorry, I had trouble responding. Try again!",
      }]);
    } finally {
      setIsTyping(false);
    }
  }

  async function startRecording() {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(rec);
      setIsRecording(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      console.error("Failed to start recording");
    }
  }

  async function stopRecording() {
    if (!recording) return;
    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    setRecording(null);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Voice would be uploaded here in full implementation
  }

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageRow, item.role === "user" ? styles.userRow : styles.aiRow]}>
      <View style={[styles.bubble, item.role === "user" ? styles.userBubble : styles.aiBubble]}>
        <Text style={[styles.bubbleText, item.role === "user" && styles.userBubbleText]}>
          {item.content}
        </Text>
        {item.xpEarned && item.xpEarned > 0 && item.role === "assistant" && (
          <Text style={styles.xpText}>+{item.xpEarned} XP ⭐</Text>
        )}
      </View>
      {item.correction?.hasErrors && item.correction.corrections?.length > 0 && (
        <View style={styles.correctionBox}>
          <Text style={styles.correctionTitle}>✏️ Grammar tip</Text>
          {item.correction.corrections.slice(0, 2).map((c, i) => (
            <Text key={i} style={styles.correctionText}>
              <Text style={styles.correctionWrong}>{c.original}</Text>
              {" → "}
              <Text style={styles.correctionRight}>{c.corrected}</Text>
            </Text>
          ))}
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💬</Text>
            <Text style={styles.emptyText}>Start typing to practice English!</Text>
          </View>
        }
        ListFooterComponent={
          isTyping ? (
            <View style={styles.typingIndicator}>
              <ActivityIndicator size="small" color={COLORS.gray500} />
              <Text style={styles.typingText}>Ally is typing...</Text>
            </View>
          ) : null
        }
      />
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Type in English..."
          multiline
          maxLength={500}
          placeholderTextColor={COLORS.gray500}
        />
        <TouchableOpacity
          style={[styles.voiceBtn, isRecording && styles.voiceBtnActive]}
          onPressIn={startRecording}
          onPressOut={stopRecording}
        >
          <Text style={styles.voiceBtnIcon}>{isRecording ? "⏺" : "🎤"}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
          onPress={sendMessage}
          disabled={!input.trim() || isTyping}
        >
          <Text style={styles.sendBtnText}>→</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50 },
  messagesList: { padding: 16, gap: 12 },
  messageRow: { maxWidth: "80%" },
  userRow: { alignSelf: "flex-end" },
  aiRow: { alignSelf: "flex-start" },
  bubble: { borderRadius: 18, padding: 12 },
  userBubble: { backgroundColor: COLORS.primary, borderBottomRightRadius: 4 },
  aiBubble: {
    backgroundColor: COLORS.white, borderBottomLeftRadius: 4,
    borderWidth: 1, borderColor: COLORS.gray100,
    shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  bubbleText: { fontSize: 15, color: COLORS.gray900, lineHeight: 22 },
  userBubbleText: { color: COLORS.white },
  xpText: { fontSize: 12, color: COLORS.amber, marginTop: 6, fontWeight: "600" },
  correctionBox: {
    marginTop: 6, backgroundColor: "#fffbeb", borderRadius: 10, padding: 10,
    borderWidth: 1, borderColor: "#fde68a",
  },
  correctionTitle: { fontSize: 12, fontWeight: "700", color: "#92400e", marginBottom: 4 },
  correctionText: { fontSize: 13, color: "#78350f" },
  correctionWrong: { color: "#ef4444", textDecorationLine: "line-through" },
  correctionRight: { color: "#16a34a", fontWeight: "600" },
  typingIndicator: {
    flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingBottom: 8,
  },
  typingText: { color: COLORS.gray500, fontSize: 13 },
  emptyState: { alignItems: "center", paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: COLORS.gray500, fontSize: 16 },
  inputRow: {
    flexDirection: "row", gap: 8, padding: 12,
    backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.gray100,
    alignItems: "flex-end",
  },
  input: {
    flex: 1, backgroundColor: COLORS.gray50, borderRadius: 20, paddingHorizontal: 16,
    paddingVertical: 10, fontSize: 15, maxHeight: 100,
    borderWidth: 1, borderColor: COLORS.gray200,
  },
  voiceBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.gray100,
    alignItems: "center", justifyContent: "center",
  },
  voiceBtnActive: { backgroundColor: "#fef2f2" },
  voiceBtnIcon: { fontSize: 20 },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary,
    alignItems: "center", justifyContent: "center",
  },
  sendBtnDisabled: { backgroundColor: COLORS.gray200 },
  sendBtnText: { color: COLORS.white, fontSize: 20, fontWeight: "700" },
});
