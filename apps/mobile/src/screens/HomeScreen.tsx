import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useAuthStore } from "../store/auth.store";
import { progressApi } from "../api/client";

const COLORS = {
  primary: "#2563eb",
  primaryLight: "#dbeafe",
  amber: "#f59e0b",
  orange: "#f97316",
  green: "#22c55e",
  gray50: "#f9fafb",
  gray100: "#f3f4f6",
  gray500: "#6b7280",
  gray900: "#111827",
};

interface DashboardData {
  progress: {
    totalXp: number;
    currentLevel: string;
    currentStreak: number;
    lessonsCompleted: number;
    conversationCount: number;
    wordsLearned: number;
  };
  xpProgress: {
    current: number;
    required: number;
    percentage: number;
    nextLevel: string | null;
  };
}

export default function HomeScreen() {
  const { user } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    progressApi
      .getDashboard()
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const p = data?.progress;
  const xp = data?.xpProgress;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>Hello, {user?.name}! 👋</Text>
        <Text style={styles.subtitle}>Level {p?.currentLevel} • Keep it up!</Text>
      </View>

      {/* Streak & XP */}
      <View style={styles.row}>
        <View style={[styles.statCard, { backgroundColor: COLORS.primaryLight }]}>
          <Text style={styles.statIcon}>⭐</Text>
          <Text style={[styles.statValue, { color: COLORS.primary }]}>
            {p?.totalXp.toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Total XP</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: "#fff3e0" }]}>
          <Text style={styles.statIcon}>🔥</Text>
          <Text style={[styles.statValue, { color: COLORS.orange }]}>
            {p?.currentStreak} days
          </Text>
          <Text style={styles.statLabel}>Streak</Text>
        </View>
      </View>

      {/* XP Progress */}
      {xp?.nextLevel && (
        <View style={styles.card}>
          <View style={styles.progressHeader}>
            <Text style={styles.cardTitle}>Progress to {xp.nextLevel}</Text>
            <Text style={styles.progressPercent}>{xp.percentage}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${xp.percentage}%` as `${number}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {xp.current.toLocaleString()} / {xp.required.toLocaleString()} XP
          </Text>
        </View>
      )}

      {/* Quick Stats */}
      <View style={styles.row}>
        <StatPill icon="📚" value={String(p?.lessonsCompleted ?? 0)} label="Lessons" />
        <StatPill icon="💬" value={String(p?.conversationCount ?? 0)} label="Chats" />
        <StatPill icon="📝" value={String(p?.wordsLearned ?? 0)} label="Words" />
      </View>

      {/* Quick Actions */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick Practice</Text>
        <View style={styles.actionGrid}>
          {[
            { icon: "💬", label: "Chat Practice", screen: "Chat" },
            { icon: "📚", label: "Start Lesson", screen: "Lessons" },
            { icon: "🔤", label: "Translate", screen: "Translate" },
            { icon: "📊", label: "My Progress", screen: "Progress" },
          ].map((action) => (
            <TouchableOpacity key={action.screen} style={styles.actionBtn}>
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

function StatPill({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillIcon}>{icon}</Text>
      <Text style={styles.pillValue}>{value}</Text>
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.gray50, padding: 16 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { marginBottom: 20, marginTop: 8 },
  greeting: { fontSize: 24, fontWeight: "800", color: COLORS.gray900 },
  subtitle: { fontSize: 14, color: COLORS.gray500, marginTop: 4 },
  row: { flexDirection: "row", gap: 12, marginBottom: 12 },
  statCard: {
    flex: 1, borderRadius: 16, padding: 16, alignItems: "center",
  },
  statIcon: { fontSize: 24, marginBottom: 4 },
  statValue: { fontSize: 20, fontWeight: "800" },
  statLabel: { fontSize: 11, color: COLORS.gray500, marginTop: 2 },
  card: {
    backgroundColor: "#fff", borderRadius: 16, padding: 16,
    marginBottom: 12, shadowColor: "#000", shadowOpacity: 0.04,
    shadowRadius: 8, elevation: 2,
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: COLORS.gray900, marginBottom: 12 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  progressPercent: { fontSize: 13, color: COLORS.primary, fontWeight: "600" },
  progressBar: { height: 8, backgroundColor: COLORS.gray100, borderRadius: 4, marginVertical: 8 },
  progressFill: { height: 8, backgroundColor: COLORS.primary, borderRadius: 4 },
  progressText: { fontSize: 12, color: COLORS.gray500 },
  pill: {
    flex: 1, backgroundColor: "#fff", borderRadius: 16, padding: 12,
    alignItems: "center", shadowColor: "#000", shadowOpacity: 0.03,
    shadowRadius: 6, elevation: 1,
  },
  pillIcon: { fontSize: 20, marginBottom: 4 },
  pillValue: { fontSize: 18, fontWeight: "800", color: COLORS.gray900 },
  pillLabel: { fontSize: 11, color: COLORS.gray500 },
  actionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  actionBtn: {
    width: "47%", backgroundColor: COLORS.gray50, borderRadius: 12,
    padding: 12, alignItems: "center", borderWidth: 1, borderColor: COLORS.gray100,
  },
  actionIcon: { fontSize: 24, marginBottom: 6 },
  actionLabel: { fontSize: 12, fontWeight: "600", color: COLORS.gray900, textAlign: "center" },
});
