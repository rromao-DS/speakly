"use client";
import { useEffect, useState } from "react";
import { progressApi } from "@/lib/api";
import { useAuthStore, useProgressStore } from "@/lib/store";
import { LEVEL_LABELS } from "@speakly/shared";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

const LEVEL_EMOJIS: Record<string, string> = {
  A1: "🌱", A2: "🌿", B1: "🌳", B2: "🏅", C1: "🥇", C2: "👑",
};

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const setProgress = useProgressStore((s) => s.setProgress);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  interface Achievement {
    achievement: { title: string; icon: string };
  }

  interface DailyActivity {
    date: string;
    xpEarned: number;
    goalReached: boolean;
  }

  interface DashboardData {
    progress: {
      totalXp: number;
      currentLevel: string;
      currentStreak: number;
      longestStreak: number;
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
    weeklyActivity: DailyActivity[];
    recentAchievements: Achievement[];
    streakAtRisk: boolean;
  }

  useEffect(() => {
    progressApi.getDashboard().then((res) => {
      setDashboard(res.data);
      const p = res.data.progress;
      if (p) setProgress(p.totalXp, p.currentStreak, p.currentLevel);
    }).finally(() => setLoading(false));
  }, [setProgress]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-600" />
      </div>
    );
  }

  const p = dashboard?.progress;
  if (!p) return null;

  const levelEmoji = LEVEL_EMOJIS[p.currentLevel] ?? "📚";
  const levelLabel = LEVEL_LABELS[p.currentLevel as keyof typeof LEVEL_LABELS];
  const xp = dashboard?.xpProgress;

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Hello, {user?.name}! 👋
        </h1>
        <p className="text-gray-500 mt-1">
          {dashboard?.streakAtRisk
            ? "⚠️ Practice today to keep your streak!"
            : "Keep up the great work!"}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={levelEmoji}
          label="Level"
          value={`${p.currentLevel} — ${levelLabel}`}
          color="blue"
        />
        <StatCard
          icon="⭐"
          label="Total XP"
          value={p.totalXp.toLocaleString()}
          color="amber"
        />
        <StatCard
          icon="🔥"
          label="Streak"
          value={`${p.currentStreak} days`}
          color="orange"
        />
        <StatCard
          icon="📚"
          label="Lessons Done"
          value={String(p.lessonsCompleted)}
          color="green"
        />
      </div>

      {/* XP Progress bar */}
      {xp?.nextLevel && (
        <div className="card">
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold">Progress to {xp.nextLevel}</span>
            <span className="text-sm text-gray-500">{xp.percentage}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-brand-600 h-3 rounded-full transition-all duration-700"
              style={{ width: `${xp.percentage}%` }}
            />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {xp.current.toLocaleString()} / {xp.required.toLocaleString()} XP
          </p>
        </div>
      )}

      {/* Weekly Activity */}
      {dashboard?.weeklyActivity && dashboard.weeklyActivity.length > 0 && (
        <div className="card">
          <h2 className="font-bold text-lg mb-4">Weekly Activity</h2>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={dashboard.weeklyActivity}>
              <XAxis
                dataKey="date"
                tickFormatter={(d: string) =>
                  new Date(d).toLocaleDateString("en", { weekday: "short" })
                }
                tick={{ fontSize: 12 }}
              />
              <YAxis hide />
              <Tooltip
                formatter={(v: number) => [`${v} XP`, "XP Earned"]}
                labelFormatter={(d: string) =>
                  new Date(d).toLocaleDateString("en", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                  })
                }
              />
              <Bar dataKey="xpEarned" radius={[6, 6, 0, 0]}>
                {dashboard.weeklyActivity.map((entry, idx) => (
                  <Cell
                    key={idx}
                    fill={entry.goalReached ? "#2563eb" : "#bfdbfe"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card text-center">
          <div className="text-3xl font-bold text-brand-600">{p.conversationCount}</div>
          <div className="text-gray-500 text-sm mt-1">Conversations</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-green-600">{p.wordsLearned}</div>
          <div className="text-gray-500 text-sm mt-1">Words Learned</div>
        </div>
        <div className="card text-center">
          <div className="text-3xl font-bold text-orange-500">{p.longestStreak}</div>
          <div className="text-gray-500 text-sm mt-1">Best Streak</div>
        </div>
      </div>

      {/* Achievements */}
      {dashboard?.recentAchievements && dashboard.recentAchievements.length > 0 && (
        <div className="card">
          <h2 className="font-bold text-lg mb-4">Recent Achievements</h2>
          <div className="flex flex-wrap gap-3">
            {dashboard.recentAchievements.map((ua, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2"
              >
                <span className="text-xl">🏅</span>
                <span className="font-medium text-sm">{ua.achievement.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  color: "blue" | "amber" | "orange" | "green";
}) {
  const colorMap = {
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    orange: "bg-orange-50 text-orange-700",
    green: "bg-green-50 text-green-700",
  };

  return (
    <div className={`rounded-2xl p-4 ${colorMap[color]}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-xs font-medium opacity-70 uppercase tracking-wide">{label}</div>
      <div className="font-bold text-lg mt-0.5">{value}</div>
    </div>
  );
}
