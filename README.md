# VibeWall — Frontend

> Anonymous confessions, community opinion polls, and anonymous Q&A. AI-moderated. Ephemeral & safe.

VibeWall is a modern React 18 + TypeScript + Tailwind CSS web application featuring a **Luminous Glass Bento** interface with smooth spring/stagger animations, full Light & Midnight Dark mode parity, and real-time Groq AI assistance.

**Backend repo:** [TornovDutta/VibeWall](https://github.com/TornovDutta/VibeWall) (Spring Boot 3.5 + MongoDB Atlas + Redis)

---

## Features & Visual Architecture

### 🎨 Luminous Glass Bento UI & Animations
- **Unified Design System**: Elevated frosted-glass cards (`vw-card-interactive`, `vw-glass`) layered over an animated `AmbientBackground` aurora mesh, paired with `Plus Jakarta Sans` headings and `Inter` body typography.
- **Smooth Motion Choreography**:
  - Spring-in modals and dropdowns (`animate-spring-in`).
  - Staggered feed item entrance cascades (`stagger-enter`).
  - Shimmering skeleton loaders (`SkeletonCard`) on Feed, Polls, Q&A, and Dashboard views.
  - Elastic emoji pop reactions (`animate-pop`) and animated poll percentage bars.
- **Inline Quick Compose Bar**: Post a Confession, launch a Poll, or ask an Anonymous Q&A directly from the top of the Live Wall.

### 🌟 Core Experience
- **Unified Randomized Live Wall**: Combines confessions, opinion polls, and Q&A questions into a Fisher-Yates randomized discovery stream with segmented filter pills (`✨ All Vibes`, `💬 Confessions`, `🗳️ Polls`, `❓ Q&A`).
- **AI Polish & Vibe Check Across All Composers**:
  - **✨ AI Polish**: Refines grammar and clarity in Confessions, Polls, Q&A, and Comments. If unsafe or insulting wording is detected, displays an amber **Safety Advisory** card with 1-click safe, non-insulting alternative sentences.
  - **🎯 Vibe Check**: Analyzes emotional tone and checks content safety proactively before posting across Confessions, Polls, and Q&A.
- **Community Rules Page & Violation Redirection (`/rules`)**:
  - Details the 5 Core Safety Rules, `-25` point penalties, negative-point bans, and safe vs. unsafe venting examples.
  - Any submission blocked for safety guidelines (`422`) automatically cancels submission and redirects the user to `/rules?violation=true&reason=...`.
- **Anonymous Confessions & Threaded Replies**: Curved thread connectors, deterministic gradient avatars, `@mention` pills, supportive sentiment chips, and comment liking (`+5 pts`).
- **Interactive Opinion Polls**: 2–6 options, animated voting bars, category filters, and creator-only delete controls.
- **Anonymous Q&A Walls**: 100% masked asker identities for community and targeted wall questions (`/wall/:userId`), with public/private answers and owner-only deletion.
- **User Profile & Reputation Meter (`/profile`)**: Live reputation gauge (`Trusted Vibester`, `Good Standing`, `Caution`, `Account Suspended`), credentials editor, and account deletion.
- **Admin Governance Panel (`/admin`)**: User ban/unban management, point adjustments, abuse report moderation, live error logs, and AI ping diagnostics.
- **Floating VibeBot & Crisis Support (`/privacy`)**: Global empathetic AI chat widget and 24/7 verified mental health helplines.

---

## 📊 Verified Backend API Performance (k6 Load Test)

The client consumes the Spring Boot `/api/v3` backend, validated under a **k6 baseline load test** targeting public read endpoints (`/feed`, `/polls`, `/qa`) up to **50 concurrent virtual users**:

| Metric | Measured Result |
|---|---|
| **Requests Completed** | `4,647` (`0%` HTTP failure rate) |
| **Sustained Throughput** | `25.55 req/s` |
| **Average Latency** | `571.74 ms` |
| **Median Latency (P50)** | `520.45 ms` |
| **P90 / P95 Latency** | `641.18 ms` / `756.17 ms` *(SLA target < 3,000 ms)* |
| **Maximum Latency** | `6.51 s` *(tail outlier under investigation)* |
| **Data Transferred** | `8.5 MB` received (`47 KB/s` avg) · `316 KB` sent (`1.7 KB/s` avg) |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | React 18 + TypeScript 5.4 |
| **Build Tool** | Vite 5 |
| **Routing** | React Router DOM 6 |
| **Styling & Motion** | Tailwind CSS 3 (Custom CSS variables, keyframes, dark/light tokens) |
| **Auth** | JWT + Silent Refresh Interceptors & Firebase Google Sign-In |
| **HTTP Client** | Axios |

---

## Project Structure

```text
src/
├── api/                         # Axios client + domain API services
│   ├── client.ts                # Base Axios instance, Bearer attach & token refresh interceptors
│   ├── ai.ts                    # AI Polish text enhancement endpoint
│   ├── auth.ts                  # Login, registration, Google OAuth, token refresh, logout
│   ├── chat.ts                  # VibeBot AI companion endpoints
│   ├── confessions.ts           # Confession CRUD & feedback
│   ├── feed.ts                  # Public cached feed
│   ├── polls.ts                 # Opinion polls list, create, vote, delete
│   ├── qa.ts                    # Community Q&A, wall questions, inbox, replies
│   ├── notifications.ts         # In-app notifications & unread count
│   ├── vibes.ts                 # Daily vibes, Vibe Check & community pulse stats
│   ├── reports.ts               # Abuse reporting
│   ├── users.ts                 # Profile update & account deletion
│   └── admin.ts                 # Admin user, logs, AI telemetry & report audit endpoints
├── components/
│   ├── AmbientBackground.tsx    # Global animated aurora background mesh
│   ├── SkeletonCard.tsx         # Shimmering skeleton card placeholders
│   ├── Navbar.tsx               # Floating frosted capsule navbar, mobile drawer & dropdown
│   ├── ConfessionCard.tsx       # Confession card with reactions & threaded replies
│   ├── PollCard.tsx             # Interactive voting card with animated fill bars
│   ├── QuestionCard.tsx         # Q&A card with connected thread & public/private tags
│   ├── DailyVibeCard.tsx        # Glassmorphic daily inspiration card
│   ├── NotificationBell.tsx     # Notification bell dropdown with badge & read toggles
│   ├── ChatBot.tsx              # Global floating VibeBot AI companion
│   ├── AskQuestionModal.tsx     # Anonymous Q&A modal with AI Polish, Vibe Check & /rules guard
│   ├── ReplyQuestionModal.tsx   # Modal for wall owners to reply with /rules guard
│   ├── CreateConfessionModal.tsx# Confession modal with AI Polish, Vibe Check & /rules guard
│   ├── CreatePollModal.tsx      # Poll creator modal with AI Polish, Vibe Check & /rules guard
│   ├── FeedbackSection.tsx      # Threaded comment & reply composer with inline AI Polish
│   ├── ReactionButtons.tsx      # Elastic animated emoji reaction chips
│   ├── ReportModal.tsx          # Content report modal
│   ├── CrisisSupportModal.tsx   # Verified 24/7 crisis helplines modal
│   ├── ProtectedRoute.tsx       # Route guard by authentication and role
│   ├── ThemeToggle.tsx          # Light / Dark mode switcher
│   └── LoadingSpinner.tsx       # Dual-ring animated loader
├── pages/
│   ├── FeedPage.tsx             # Main Live Wall with Quick Compose & randomized stream
│   ├── LandingPage.tsx          # Editorial visitor landing with floating hero preview cards
│   ├── PollsPage.tsx            # Dedicated community polls explorer
│   ├── QAPage.tsx               # Community Q&A feed & personal user walls (/wall/:userId)
│   ├── ProfilePage.tsx          # User profile, live reputation gauge & credentials
│   ├── RulesPage.tsx            # Community Safety Rules & violation redirect landing (/rules)
│   ├── DashboardPage.tsx        # User hub (My Confessions, My Q&A, All Feed, Reports)
│   ├── SafetyPrivacyPage.tsx    # Security whitepaper, privacy FAQ & 24/7 crisis helplines
│   ├── LoginPage.tsx            # User sign-in
│   ├── RegisterPage.tsx         # User registration
│   ├── AdminLoginPage.tsx       # Dedicated administrative portal login
│   └── AdminPage.tsx            # Moderator & administrator control panel
├── context/                     # AuthContext & ThemeContext
├── types/                       # Shared TypeScript interfaces & DTO contracts
└── utils/                       # Alias generator & DOM notification event helpers
```

---

## Route Overview

| Path | Access | Description |
|---|---|---|
| `/` | Public | Live Wall (logged in) or Editorial Landing Page (visitor) |
| `/polls` | Public | Dedicated opinion polls page with category filters & live voting |
| `/qa` | Authenticated | Anonymous Q&A community feed and personal inbox |
| `/wall/:userId` | Public | Public Q&A wall of a specific user with answered questions |
| `/rules` / `/guidelines` | Public | Community Safety Rules, consequences & violation redirect landing |
| `/privacy` / `/security` | Public | Security architecture, data privacy FAQ & 24/7 crisis helplines |
| `/profile` | Authenticated (`USER`) | User reputation meter, standing tiers & credentials |
| `/dashboard` | Authenticated (`USER`) | User dashboard with My Confessions, My Q&A, Reports, and Profile |
| `/login` / `/register` | Public | User authentication & Google Sign-In |
| `/admin/login` | Public | Dedicated administrative portal login |
| `/admin` | Authenticated (`ADMIN`) | Moderation queue, user unbans, system logs & AI health monitor |

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+
- Backend service running on `http://localhost:8080/api/v3` (see [Backend Readme](../Backend/Readme.md))

### 1. Install dependencies

```bash
cd Frontend
npm install
```

### 2. Run development server

```bash
npm run dev
```

Opens at `http://localhost:5173`.

### 3. Production build

```bash
npm run build
```

Performs strict TypeScript validation (`tsc`) and compiles optimized production assets via Vite.

---

## 👨‍💻 Author

Designed and developed by **Tornov Dutta**.  
Repository: [https://github.com/TornovDutta/VibeWall](https://github.com/TornovDutta/VibeWall)
