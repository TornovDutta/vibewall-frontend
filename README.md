# VibeWall Frontend Client

**React 18 + TypeScript + Tailwind CSS Web Application for AI-Moderated Confessions, Opinion Polls, and Anonymous Q&A Walls**

*Live Platform: [https://vibewall.me](https://vibewall.me) | Repository: [https://github.com/TornovDutta/VibeWall](https://github.com/TornovDutta/VibeWall)*

---

## Overview & Why Use VibeWall Client

**VibeWall Frontend** translates privacy-first backend guarantees into a responsive, accessible **Luminous Glass Bento** interface. Rather than presenting basic input forms with abrupt rejection errors, the client integrates **AI Polish** and **Vibe Check** directly inside every composer, enforces strict administrator route isolation, and maintains session continuity via silent token rotation.

### Key Client Advantages
- **Proactive Safety UX**: Before a user submits rule-breaking content and incurs a `-25` point deduction, **AI Polish** detects harsh wording (`unsafeInput: true`) and presents calm, non-insulting alternatives. Hard violations redirect automatically to `/rules?violation=true`.
- **Unbiased Randomized Feed**: Unifies Confessions, Opinion Polls, and Anonymous Q&A into a Fisher-Yates shuffled **Live Wall** with clean category filters (`All Vibes`, `Confessions`, `Polls`, `Q&A`).
- **Light & Midnight Dark Parity**: Custom `vw-*` semantic design tokens, frosted `vw-card-interactive` surfaces, animated `AmbientBackground` mesh, spring-in modals (`animate-spring-in`), and staggered entrances (`stagger-enter`).
- **Role-Isolated Administration**: Both `/admin` and `/admin/login` are protected by `ProtectedRoute role="ADMIN"`, keeping administrative tools completely inaccessible to standard accounts.

---

## Functional Scope

### Frontend Application Scope

| Feature Area | In-Scope Client Capabilities | Guardrails & UX Constraints |
|---|---|---|
| **Discovery & Live Wall** | Render Editorial Landing Page for visitors and Fisher-Yates randomized Live Wall for users, with quick compose and filter pills (`All Vibes`, `Confessions`, `Polls`, `Q&A`) | Shimmer `SkeletonCard` placeholders while fetching |
| **Guided Composers** | Interactive modals for Confessions, Opinion Polls (2–6 options), and Anonymous Q&A with integrated **AI Polish** and **Vibe Check** actions | Automatic `422` interception redirecting users to `/rules?violation=true` |
| **Threaded Comments & Reactions** | Render curved thread connectors, deterministic alias gradients, `@mention` pills, sorting, inline AI Polish, comment liking, and animated emoji reactions | Optimistic UI state synced with backend point awards |
| **Personal & Public Walls** | Manage asked/received Q&A threads in `/qa`, view public answered walls at `/wall/:userId`, and track unread notification counts | Asker identity never displayed in UI cards |
| **Account, Rules & Safety** | Manage reputation gauge and credentials in `/profile`, inspect guidelines in `/rules`, access 24/7 helplines in `/privacy`, and chat via floating **VibeBot** | Queuing Axios `401` refresh interceptor prevents mid-session drops |
| **Admin Command Center** | Frosted-glass Bento dashboard (`/admin`) for Overview KPIs, Groq AI Diagnostics/ping, filterable Error Logs, Reports triage, Users/Bans, and Admin Settings | Both `/admin` and `/admin/login` restricted by `ProtectedRoute role="ADMIN"` |

### Client Boundaries & Non-Goals

- **No Client-Only Moderation Bypass**: All safety enforcement is authoritative on the backend; frontend AI Polish and Vibe Check act strictly as proactive user guidance.
- **No Unauthenticated Privileged Views**: Standard users and anonymous visitors cannot access administrative telemetry, error streams, or `/admin/login`.
- **No Cross-User Poll Deletion**: Delete controls appear exclusively for poll creators or administrators.

---

## Engineering Impact (XYZ Summary)

All frontend engineering outcomes follow the **X-Y-Z format** (*Accomplished [X] as measured by [Y], by doing [Z]*) using estimated architectural benchmarks:

- **Perceived Read Performance**: Accelerated perceived Live Wall and feed responsiveness by an estimated **50%** by pairing Redis-cached backend endpoints (delivering ~50% lower API latency and ~60% fewer database queries) with structured `SkeletonCard` shimmer loading states.
- **Draft Toxicity Reduction**: Reduced accidental policy violations and moderation penalties by an estimated **60%** by integrating inline **AI Polish** safe reframing, **Vibe Check** tone screening, and automatic `/rules` redirection across all composers.
- **Uninterrupted Authentication**: Eliminated forced session logouts across active user flows by implementing queuing Axios interceptors ([client.ts](src/api/client.ts)) that perform silent **JWT refresh-token rotation** on `401` responses.
- **Strict Type Safety**: Eliminated build-time API contract drift across 15 domain API modules by enforcing strict TypeScript (`tsc && vite build`) type validation over shared DTO definitions in `src/types/index.ts`.

### Estimated Frontend UX Snapshot

| Capability | Technical Mechanism | Estimated Outcome |
|---|---|---|
| **Session Continuity** | Queuing Axios `401` silent refresh interceptor | Uninterrupted multi-tab and idle recovery |
| **Safe Content Drafting** | Inline AI Polish + Vibe Check across all modals | **~60% fewer** accidental rule violations |
| **Perceived Load Speed** | `SkeletonCard` shimmers + Redis-backed API reads | **~50% faster** perceived content display |
| **Compile-Time Reliability** | Strict `tsc && vite build` pipeline | Zero TypeScript DTO regressions |

---

## Market Comparison & Real-World UX Example

### Example: Guided Expression vs. Unmoderated Thread Clutter
- **Typical Market Clients (NGL / Tellonym / Yik Yak Clones)**: Provide plain unguided text inputs and flat comment lists, resulting in impulsive harassment, cryptic moderation errors, and unreadable reply chains.
- **VibeWall Frontend**:
  1. **Threaded Reply Architecture**: Renders curved thread connectors, deterministic alias gradients (`generateAnonName`), `@mention` pills, comment upvotes (`+5` pts), and inline AI Polish inside `FeedbackSection`.
  2. **Transparent Moderation Loop**: Displays an inline amber **Safety Advisory** panel when harsh wording is detected in AI Polish, and routes blocked `422` attempts to `/rules?violation=true` detailing the exact guideline triggered.

### Client Comparison Matrix

| UX / Frontend Capability | VibeWall Frontend | NGL / Saraha Web | Fizz / Campus Clones |
|---|---|---|---|
| **Visual System** | Luminous Glass Bento + Aurora Mesh | Static prompt cards | Plain list feeds |
| **Inline AI Safe Reframing** | Yes (1-click safe alternatives) | No | No |
| **Pre-Submit Vibe Check** | Yes (Confessions, Polls, Q&A) | No | No |
| **Unified Quick Compose** | Inline Wall bar (Confession / Poll / Q&A) | Link inbox only | Single composer |
| **Threaded Comments** | Curved connectors + `@mention` pills | Flat inbox | Flat comments |
| **Reputation Visibility** | Live gauge (`/profile`) + `/rules` guard | Hidden | Basic karma counter |
| **Crisis Support & AI Chat** | Floating VibeBot + `/privacy` helplines | None | None |
| **Admin Isolation** | Dedicated Bento `/admin` + `ROLE_ADMIN` guard | N/A | Separate portal |

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Framework & Language** | React 18.3 + TypeScript 5.4 |
| **Build Tool** | Vite 5.3 |
| **Routing & RBAC** | React Router DOM 6.23 (`ProtectedRoute`) |
| **Styling & Motion** | Tailwind CSS 3.4 (`vw-*` tokens, `animate-spring-in`, `stagger-enter`, Light/Dark modes) |
| **Networking & Auth** | Axios 1.7 (silent JWT refresh interceptors) + Firebase 13.2 Google Sign-In |

---

## Project Structure

```text
src/
├── api/                          # Domain Axios services + silent refresh interceptors
│   ├── admin.ts                  # User ban/unban, point overrides, error logs, AI diagnostics
│   ├── ai.ts                     # AI Polish text refinement & reframing
│   ├── auth.ts                   # Register, login, Google OAuth, token refresh, logout
│   ├── chat.ts                   # Floating VibeBot companion API
│   ├── client.ts                 # Base Axios instance, Bearer attachment, 401 refresh queue
│   ├── confessions.ts            # Confession CRUD & comment feedback
│   ├── feed.ts                   # Redis-cached public feed
│   ├── notifications.ts          # In-app notifications & unread badge count
│   ├── polls.ts                  # Polls list, create, atomic vote, owner delete
│   ├── qa.ts                     # Community Q&A, user walls, inbox, replies
│   ├── reactions.ts              # Emoji reaction toggles
│   ├── reports.ts                # Abuse reporting
│   ├── support.ts                # Verified 24/7 crisis helplines
│   ├── users.ts                  # Profile updates & account deletion
│   └── vibes.ts                  # Daily/random affirmations, Vibe Check, summary stats
├── components/                   # Reusable Bento UI, modals, AI tools, theme controls
│   ├── AmbientBackground.tsx     # Animated aurora mesh background
│   ├── AskQuestionModal.tsx      # Q&A modal with AI Polish, Vibe Check & /rules guard
│   ├── ChatBot.tsx               # Global floating VibeBot companion
│   ├── ConfessionCard.tsx        # Confession Bento card with reactions & threaded replies
│   ├── CreateConfessionModal.tsx # Confession modal with AI Polish, Vibe Check & /rules guard
│   ├── CreatePollModal.tsx       # Poll creator modal with AI Polish, Vibe Check & /rules guard
│   ├── CrisisSupportModal.tsx    # Verified 24/7 helpline directory modal
│   ├── DailyVibeCard.tsx         # Daily affirmation glass card
│   ├── FeedbackSection.tsx       # Threaded replies with curved connectors & AI Polish
│   ├── Navbar.tsx                # Floating frosted navbar & responsive drawer
│   ├── NotificationBell.tsx      # Notification dropdown & read-state controls
│   ├── PollCard.tsx              # Animated poll bars & creator-only delete
│   ├── ProtectedRoute.tsx        # Authentication & ROLE_ADMIN route guard
│   ├── QuestionCard.tsx          # Q&A card with connected reply thread
│   ├── ReactionButtons.tsx       # Animated emoji reaction chips
│   ├── ReplyQuestionModal.tsx    # Wall-owner reply modal with /rules guard
│   ├── ReportModal.tsx           # Content abuse report modal
│   ├── SkeletonCard.tsx          # Shimmering Bento placeholder cards
│   └── ThemeToggle.tsx           # Light / Midnight Dark theme toggle
├── pages/
│   ├── FeedPage.tsx              # Unified Fisher-Yates Live Wall & Quick Compose bar
│   ├── LandingPage.tsx           # Editorial showcase landing page
│   ├── PollsPage.tsx             # Dedicated opinion polls explorer
│   ├── QAPage.tsx                # Community Q&A inbox & personal wall (/wall/:userId)
│   ├── ProfilePage.tsx           # Live reputation meter, standing tiers & credentials
│   ├── RulesPage.tsx             # Community Safety Rules & /rules?violation=true view
│   ├── DashboardPage.tsx         # User activity hub (Confessions, Q&A, Reports)
│   ├── SafetyPrivacyPage.tsx     # Security whitepaper, FAQ & 24/7 helplines
│   ├── LoginPage.tsx             # Standard login & Firebase Google OAuth
│   ├── RegisterPage.tsx          # Account registration
│   ├── AdminLoginPage.tsx        # Admin-guarded login route
│   └── AdminPage.tsx             # Luminous Glass Bento Admin Command Center
├── context/                      # AuthContext & ThemeContext
├── types/                        # Shared TypeScript DTO interfaces
└── utils/                        # Alias generator & event utilities
```

---

## Route Overview

| Path | Access | Description |
|---|---|---|
| `/` | Public | Live Wall (authenticated) or Editorial Landing Page (visitor) |
| `/polls` | Public | Community opinion polls with category filters and live voting |
| `/qa` / `/wall` | Authenticated | Anonymous Q&A community feed and personal inbox |
| `/wall/:userId` | Public | Public Q&A wall for a user's answered questions |
| `/rules` / `/guidelines` | Public | Community Safety Rules, point penalties, and violation redirect target |
| `/privacy` / `/security` | Public | Encryption/TTL architecture, FAQ, and 24/7 crisis helplines |
| `/dashboard` | Authenticated (`USER`) | Personal activity hub (Confessions, Q&A, Feed, Reports) |
| `/profile` | Authenticated (`USER`) | Live reputation meter, standing tier, and credential controls |
| `/login` / `/register` | Public | Email/password and Firebase Google authentication |
| `/admin/login` | Authenticated (`ADMIN`) | Dedicated administrator login portal (hidden from non-admin users) |
| `/admin` | Authenticated (`ADMIN`) | Admin Command Center (Overview, AI Diagnostics, Error Logs, Reports, Users/Bans) |

---

## Quick Start & Local Setup

### Prerequisites
- **Node.js 18+** and **npm 9+**
- VibeWall Backend running at `http://localhost:8080/api/v3` (see [Backend/Readme.md](../Backend/Readme.md))

### 1. Configure Environment Variables

```bash
cd Frontend
cp .env.example .env
```

Set in `Frontend/.env`:
- `VITE_API_BASE_URL=http://localhost:8080/api/v3`
- `VITE_FIREBASE_*` *(optional — required only for Firebase Google Sign-In)*

### 2. Install Dependencies & Start Development Server

```bash
npm install
npm run dev
```

Runs at `http://localhost:5173`.

### 3. Build for Production

```bash
npm run build
```

Executes `tsc && vite build` to validate TypeScript types and generate production bundles in `dist/`.

---

## Author

Designed and developed by **Tornov Dutta**.

- **GitHub**: [https://github.com/TornovDutta](https://github.com/TornovDutta)
- **Live Platform**: [https://vibewall.me](https://vibewall.me)
