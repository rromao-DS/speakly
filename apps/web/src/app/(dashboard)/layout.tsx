"use client";
import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore, useProgressStore } from "@/lib/store";

const NAV_ITEMS = [
  { href: "/dashboard", icon: "📊", label: "Dashboard" },
  { href: "/chat", icon: "💬", label: "Chat" },
  { href: "/lessons", icon: "📚", label: "Lessons" },
  { href: "/vocabulary", icon: "📝", label: "Vocabulary" },
  { href: "/leaderboard", icon: "🏆", label: "Leaderboard" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, clearAuth } = useAuthStore();
  const { totalXp, currentStreak, currentLevel } = useProgressStore();

  useEffect(() => {
    if (!user) router.push("/login");
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col fixed h-full">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎯</span>
            <span className="font-bold text-xl text-brand-700">Speakly</span>
          </div>
        </div>

        {/* User stats */}
        <div className="p-4 border-b border-gray-100 bg-brand-50">
          <p className="font-semibold text-sm truncate">{user.name}</p>
          <div className="flex gap-2 mt-2">
            <span className="xp-badge text-xs">⭐ {totalXp.toLocaleString()} XP</span>
            <span className="streak-badge text-xs">🔥 {currentStreak}d</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Level {currentLevel}</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-brand-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => { clearAuth(); router.push("/"); }}
            className="w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-500 hover:bg-gray-100 transition-all"
          >
            <span>🚪</span> Log out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-64 flex-1 p-8 max-w-4xl">
        {children}
      </main>
    </div>
  );
}
