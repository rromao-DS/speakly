import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-brand-50 via-white to-indigo-50">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎯</span>
          <span className="font-bold text-xl text-brand-700">Speakly</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login" className="btn-secondary py-2 px-5 text-sm">
            Log in
          </Link>
          <Link href="/register" className="btn-primary py-2 px-5 text-sm">
            Get started free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-8 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-brand-100 text-brand-700 rounded-full px-4 py-2 text-sm font-medium mb-6">
          ✨ AI-powered • 24/7 practice • Instant feedback
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
          Learn English.<br />
          <span className="text-brand-600">Speak with confidence.</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          Practice real English conversations with AI, get instant grammar corrections,
          track your progress, and reach fluency faster — all via Telegram, Web, or Mobile.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/register" className="btn-primary text-lg px-8 py-4">
            Start Learning for Free
          </Link>
          <a
            href="https://t.me/speakly_bot"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary text-lg px-8 py-4"
          >
            📱 Open in Telegram
          </a>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-8 pb-24">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Everything you need to become fluent
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="card hover:shadow-md transition-shadow">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platforms */}
      <section className="bg-brand-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Practice anywhere, anytime</h2>
          <p className="text-brand-200 mb-8">
            Speakly works on all your devices — no excuse not to practice today!
          </p>
          <div className="flex flex-wrap justify-center gap-6">
            {[
              { icon: "📱", label: "Telegram Bot" },
              { icon: "🌐", label: "Web App" },
              { icon: "📲", label: "Mobile App" },
            ].map((p) => (
              <div key={p.label} className="flex items-center gap-2 bg-brand-700 rounded-xl px-6 py-3">
                <span className="text-2xl">{p.icon}</span>
                <span className="font-semibold">{p.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-400 text-sm">
        © {new Date().getFullYear()} Speakly. All rights reserved.
      </footer>
    </main>
  );
}

const FEATURES = [
  {
    icon: "💬",
    title: "AI Conversation Practice",
    description:
      "Chat with Ally, your AI tutor, about any topic — daily life, business, travel, or job interviews. Available 24/7.",
  },
  {
    icon: "✏️",
    title: "Instant Grammar Correction",
    description:
      "Every message you send is analyzed. Get friendly corrections and explanations to improve naturally.",
  },
  {
    icon: "🎤",
    title: "Voice Practice",
    description:
      "Send voice messages and get pronunciation feedback. Build real spoken English confidence.",
  },
  {
    icon: "🏆",
    title: "Gamification & Streaks",
    description:
      "Earn XP, maintain streaks, unlock achievements, and climb leaderboards. Learning feels like a game.",
  },
  {
    icon: "💼",
    title: "Business English Track",
    description:
      "Dedicated modules for emails, meetings, presentations, and job interviews in professional English.",
  },
  {
    icon: "📊",
    title: "Progress Dashboard",
    description:
      "Track vocabulary growth, grammar improvement, fluency score, and weekly activity in your personal dashboard.",
  },
];
