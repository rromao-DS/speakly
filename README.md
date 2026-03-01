# 🎯 Speakly — AI-powered English Learning Platform

> Learn English. Speak with confidence.

Speakly is an AI-powered English learning platform built with Claude (Anthropic). Practice real conversations, get instant grammar corrections, track your progress with gamification, and reach fluency — via Telegram, Web, or Mobile.

---

## ✨ Features

| Feature | Description |
|---|---|
| 💬 **AI Conversation** | Chat with Ally, your AI tutor, powered by Claude Sonnet |
| ✏️ **Grammar Correction** | Instant, friendly corrections on every message |
| 🎤 **Voice Practice** | Send voice messages, get pronunciation feedback via Whisper |
| 🏆 **Gamification** | XP, streaks, achievements, leaderboards |
| 💼 **Business English** | Dedicated track for professional contexts |
| 📊 **Progress Dashboard** | Track vocabulary, fluency score, weekly activity |
| 🔤 **Translation** | Portuguese ↔ English with examples and pronunciation |
| 📱 **Multi-platform** | Telegram Bot + Web App + Mobile App (iOS & Android) |

---

## 🏗️ Architecture

```
speakly/
├── apps/
│   ├── api/            # NestJS REST API (port 3001)
│   ├── web/            # Next.js web app (port 3000)
│   ├── mobile/         # React Native (Expo) app
│   └── telegram-bot/   # Grammy.js Telegram bot
├── packages/
│   ├── shared/         # Shared TypeScript types & constants
│   ├── ai-core/        # Claude + Whisper integration
│   └── lesson-engine/  # Gamification, streaks, curriculum
└── docker-compose.yml
```

**Stack:**
- **Backend:** NestJS + TypeScript + Prisma + PostgreSQL + Redis
- **AI:** Claude Sonnet 4.6 (Anthropic) + Whisper (OpenAI) for STT
- **Web:** Next.js 15 + Tailwind CSS + Zustand
- **Mobile:** React Native (Expo) + NativeWind
- **Bot:** Grammy.js (Telegram)
- **Infra:** Docker + Turborepo (monorepo)

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- pnpm 9+
- Docker & Docker Compose
- Anthropic API key
- Telegram Bot token (from @BotFather)
- OpenAI API key (for Whisper STT only)

### 1. Clone & install

```bash
git clone https://github.com/rromao-DS/speakly.git
cd speakly
pnpm install
```

### 2. Environment

```bash
cp .env.example .env
# Fill in your API keys in .env
```

### 3. Start infrastructure

```bash
docker-compose up postgres redis -d
```

### 4. Database setup

```bash
pnpm db:migrate
```

### 5. Run everything

```bash
pnpm dev
```

This starts:
- API on `http://localhost:3001`
- Web on `http://localhost:3000`
- Telegram bot (polling mode)

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `ANTHROPIC_API_KEY` | Claude API key from console.anthropic.com |
| `OPENAI_API_KEY` | OpenAI key (Whisper STT only) |
| `TELEGRAM_BOT_TOKEN` | From @BotFather on Telegram |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | Secret for JWT tokens |

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/v1/auth/register` | Register new user |
| `POST` | `/api/v1/auth/login` | Login |
| `GET` | `/api/v1/users/me` | Get profile |
| `POST` | `/api/v1/conversations` | Start conversation |
| `POST` | `/api/v1/conversations/:id/messages` | Send message |
| `POST` | `/api/v1/conversations/:id/voice` | Send voice message |
| `GET` | `/api/v1/lessons` | Get lessons |
| `GET` | `/api/v1/progress/dashboard` | Get dashboard |
| `GET` | `/api/v1/progress/leaderboard` | Get leaderboard |

---

## 📄 License

MIT — Build on this freely. Just don't copy without attribution.

---

*Built with ❤️ using Claude (Anthropic)*
