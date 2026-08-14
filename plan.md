# VERI — Trust Copilot for the AI Internet
### Living Product & Engineering Brief — Updated July 27, 2026

> **Deadline:** Aug 16, 2026 23:59 Paris time (UNESCO Global Youth Hackathon)
> **Mission:** Make VERI so useful, so cross-platform, and so indispensable that people willingly pay for it — the way they pay for Grammarly or Notion.

---

## ✅ What Is Already Built (Phase 1 Complete)

The following are **done** and should not be rebuilt:

| Item | Status |
|---|---|
| Next.js 16 + TypeScript + Tailwind project | ✅ Done |
| Supabase client (`@supabase/supabase-js`) wired | ✅ Done |
| Homepage with Trust Report input (text / URL / image tabs) | ✅ Done |
| `/report/[id]` — detailed Trust Report page | ✅ Done |
| `/training` — Training Mode (quiz battles) | ✅ Done |
| `/leaderboard` — XP & streak leaderboard | ✅ Done |
| `/profile` — user profile page | ✅ Done |
| `/pricing` — all 4 tiers, simulated Stripe checkout modal | ✅ Done |
| `Navbar` — with streak, tier badge, navigation | ✅ Done |
| `GlassCard` reusable component | ✅ Done |
| `services/llm.ts` — heuristic analysis engine | ✅ Done |
| `services/factcheck.ts` — Google Fact Check API + mock data | ✅ Done |
| `services/db.ts` — Supabase + localStorage fallback | ✅ Done |
| `services/stripe.ts` — Stripe mock checkout | ✅ Done |
| Example cases: whale barnacle CGI, Iberian blackout, NASA storm | ✅ Done |

---

## 1. One-Line Pitch

**Veri is a trust copilot: paste anything you're about to believe, share, or post — get a clear, sourced, jargon-free read on how solid it is, on any device, in any language.**

---

## 2. The Real Problem (Why People Will Pay)

Every day, billions of people:
- Share content they haven't verified (and feel embarrassed when wrong)
- Get fooled by AI-generated images, videos, misleading headlines
- Lack a simple, fast, always-available tool to check before they act
- Are overwhelmed by "fact-checker" websites that require 10 minutes of reading

**The gap Veri fills:** A sub-30-second, jargon-free trust verdict that works on your phone, your laptop, your Chromebook — with no downloads, no setup, no paywall blocking the basics.

---

## 3. North Star: The "Grammarly Test"

Grammarly succeeded because:
1. It worked **everywhere** (browser extension, web, mobile, desktop app, Word plugin)
2. It was **instant** — no friction between thought and feedback
3. The **free tier** was genuinely useful; the paid tier had clear, felt value
4. It **taught** while it helped — you got better at writing over time

**Veri must pass the same test for truth-checking.** Every upgrade decision should be filtered through: *Does this make Veri more instant, more everywhere, or more genuinely useful?*

---

## 4. Cross-Platform Strategy (Zero-Hassle Access for Everyone)

The goal: **anyone on Earth, on any device, opens Veri and it just works.**

### 4.1 — Web App (Current — Primary Platform)
- **Already deployed on Vercel** — works on any browser (Chrome, Safari, Firefox, Edge)
- Mobile-responsive design works on iOS Safari and Android Chrome **without any install**
- This is the fastest path to global reach — share a URL, anyone can use it

**Immediate upgrades needed:**
- [ ] Progressive Web App (PWA) manifest + service worker → users can "install" Veri on their home screen like a native app (works on iOS, Android, Windows, macOS, Linux)
- [ ] Offline mode: cache the last 5 checks and training questions so Veri works with spotty internet
- [ ] Ensure the whole app works at 320px wide (cheapest Android phones)

### 4.2 — Mobile PWA (Short-Term: Aug 1–5)
PWA gives iOS + Android "install from browser" experience with:
- Home screen icon (no App Store needed)
- Full-screen mode (no browser chrome)
- Push notifications for streak reminders (opt-in only, no dark patterns)
- Share-to-Veri: users can share a URL or text from any app directly to Veri

### 4.3 — Browser Extension (Post-Hackathon — v1.1)
- Chrome/Edge/Firefox extension: right-click any text or image → "Check with Veri"
- Inline Trust Report overlay without leaving the page
- This is the Grammarly moment — Veri is **inside** the browsing experience
- **Not in scope for Aug 16 deadline** — store review takes too long

### 4.4 — Native Mobile App (Post-Hackathon — v2.0)
- React Native (Expo) wrapping the same API
- Camera roll integration: photograph a printed headline → check it
- Widget support: streak counter on home screen

### 4.5 — Desktop Integrations (Post-Hackathon — v2.5)
- macOS menu bar app / Windows system tray tool (Electron)
- VS Code extension for journalists and researchers

---

## 5. Upgrades & New Features (Priority Order)

### 🔴 Critical for Hackathon Demo (Before Aug 10)

#### 5.1 — Real LLM Integration
**Current state:** `services/llm.ts` uses keyword heuristics as a fallback mock.
**Upgrade needed:**
- [ ] Wire a real **Gemini API** key (free tier is generous for a hackathon)
- [ ] Production-grade system prompt that:
  - Always cites sources; never outputs a bare "true" or "false"
  - Returns structured JSON: `{ trustLabel, confidence, reasoning, sources[], reflectQuestions[], perspectivePanel[] }`
  - Explicitly says "uncertain" when evidence is thin
  - Never presents AI verdict as forensic proof
- [ ] Add confidence meter (0–100%) to the Trust Report UI
- [ ] Add "Perspective Panel" section to `/report/[id]` — 2-3 region-based framings of the same claim

#### 5.2 — Real Supabase Backend
**Current state:** All data falls back to `localStorage` (no real persistence).
**Upgrade needed:**
- [ ] Create Supabase project + run the schema SQL from Section 8
- [ ] Add `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Enable Supabase Auth: magic link + Google OAuth (no passwords to forget)
- [ ] Persist: checks, streaks, leaderboard, quiz attempts, user tier
- [ ] Enable Row-Level Security policies (users only see their own data)

#### 5.3 — Creator Mode
**Current state:** Exists as a pricing feature bullet but is not built.
**Upgrade needed:**
- [ ] New `/creator` page: paste caption, tweet, script, or essay draft
- [ ] Output: each flagged claim gets a suggested authoritative source
- [ ] "Add citation" one-click: generates a formatted link to append to the post
- [ ] Target users: social media creators, journalists, students submitting essays

#### 5.4 — PWA Setup
- [ ] Add `public/manifest.json` with name, icons, theme color, display: standalone
- [ ] Create `public/sw.js` (service worker) for offline caching of app shell
- [ ] Add `<link rel="manifest">` to `layout.tsx`
- [ ] Add iOS-specific meta tags (`apple-mobile-web-app-capable`, splash screens)
- [ ] Test "Add to Home Screen" on real Android + iOS before submission

#### 5.5 — Share-a-Verified Badge
- [ ] After a Trust Report, show a "Share this check" button
- [ ] Generates a stylized card: claim + Veri verdict + "Checked with Veri ✓"
- [ ] Opens native share sheet on mobile (WhatsApp, X, Telegram, Instagram)
- [ ] Free viral distribution + demonstrates the "Act" MIL pillar to judges

---

### 🟡 High Value (Aug 5–10)

#### 5.6 — Multi-Language UI (i18n Skeleton)
- [ ] Add `next-intl` with locale routing (`/en`, `/fr`, `/ar`, `/es`, `/bn`)
- [ ] Translate UI strings to 5 languages: English, French, Arabic, Spanish, Bengali
  - These 5 cover ~3 billion people and signal global inclusion to UNESCO judges
  - Content (Trust Reports) stay in English initially; UI controls translate
- [ ] Auto-detect browser language; allow manual switch in Navbar

#### 5.7 — Real Training Mode Content Bank
**Current state:** Training Mode UI is built; content is limited/seeded.
**Upgrade needed:**
- [ ] 20+ real quiz questions in Supabase `quiz_items` table:
  - UNESCO mentoring session case studies (barnacle CGI, Iberian blackout)
  - DW Akademie villain archetypes: Manipulator, Thief, Agitator, Bully
  - Recent viral misinformation examples from 2025–2026
- [ ] Daily challenge rotation (new 5-question set each day)
- [ ] Difficulty tiers: Beginner → Intermediate → Expert
- [ ] "Boss Battle" format for the key mentoring case studies
- [ ] Teacher dashboard: view class aggregate scores, assign specific quizzes

#### 5.8 — Notification System (Streak Reminders)
- [ ] Email reminder via Supabase Edge Functions + Resend (free: 100 emails/day)
- [ ] PWA push notification for daily challenge (opt-in only)
- [ ] Cap: max 1 notification/day; always one-tap to disable

#### 5.9 — Accessibility (A11y) Audit
- [ ] Full keyboard navigation (Tab order, visible focus rings)
- [ ] Screen reader `aria-label` on all interactive elements
- [ ] Color contrast ratio ≥ 4.5:1 for all text (WCAG AA compliance)
- [ ] Respect `prefers-reduced-motion` (skip animations)
- [ ] More users = more revenue: accessibility is not optional

#### 5.10 — Loading & Error States Polish
- [ ] Skeleton loaders for report cards, training questions, leaderboard rows
- [ ] Graceful API failure: "Analysis unavailable — here's what we know from fact-check databases"
- [ ] Retry buttons on all failed async operations
- [ ] No layout shifts on slow mobile connections (use `min-height` on dynamic elements)

---

### 🟢 Post-Hackathon Roadmap (v1.1+)

#### 5.11 — Browser Extension
- Chrome/Edge/Firefox using same API; right-click → "Check with Veri"
- Inline overlay Trust Report; no page navigation required

#### 5.12 — React Native Mobile App
- Expo-based, sharing API layer with web
- Camera: point at printed text/image → check it
- App Store + Google Play Store release

#### 5.13 — Real Stripe Payments
- Replace mock with real `STRIPE_SECRET_KEY` + webhook handlers
- Customer portal for self-service plan management
- Annual billing option (2 months free)

#### 5.14 — Full School Dashboard
- Teacher creates class with join codes
- Students join → streaks + quiz scores visible to teacher
- Class vs Class leaderboard battles
- CSV export for school reporting + PO invoicing

#### 5.15 — Veri API (B2B)
- REST API for organizations to integrate Trust Reports into their CMS/workflow
- Rate-limited free tier; paid tier for production
- Webhook support for batch verification pipelines

#### 5.16 — Deepfake Audio/Video Detection Layer
- Partner with detection APIs (Resemble AI, Sensity) — not build from scratch
- Accept video URL → run through 3rd party → surface result in Trust Report

---

## 6. Why People Will Willingly Pay: The Value Ladder

People pay for tools that **save them from embarrassment, save them time, or protect their career.**

### Free Tier — The Hook (Acquisition + Habit)
- 5 Trust Reports/day: enough to feel the value daily
- Full Training Mode: streaks, leaderboard, daily challenge
- Basic source verification + PWA install
- The free tier must be genuinely useful, not a crippled demo

### Pro ($6.99/month) — The Core Business (Conversion)
**The "felt moment" that converts free → Pro:**
- User hits the 5/day limit exactly when they need to check something important
- That friction is the conversion trigger — show them what they'd get, not just a hard wall
- Design the limit exceeded screen as an upgrade prompt, not a rejection

**Who pays Pro:**
- Creators who post content professionally and can't afford to be wrong
- Students researching essays (unlimited checks during deadline crunch)
- Anyone who's been embarrassed by sharing misinformation before

### Team ($49/month) — The Agency Play
- Content agencies, newsrooms, brand safety teams
- Shared history, API integrations, bulk exports

### School ($199/year) — The Growth Channel
- Schools with digital literacy budgets
- UNESCO MIL Alliance members, DW Akademie partner institutions
- Cross-subsidy: 1 paid school = 1 free license for under-resourced school

---

## 7. Business Model: Path to $1M ARR

| Tier | Price | Customers Needed | Annual Revenue |
|---|---|---|---|
| Pro | $69/yr | 7,000 | $483K |
| Team | $490/yr | 700 | $343K |
| School | $199/yr | 800 | $159K |
| **Total** | | **~8,500 customers** | **~$985K** |

This is achievable within 18 months using:
1. Hackathon launch → UNESCO network as initial channel
2. Teacher-ambassador model through MIL Alliance
3. Creator referral via Share Badge viral loop
4. Press coverage from winning (or placing) in the hackathon

---

## 8. Database Schema (Supabase — Run Next)

```sql
-- Profiles (extended from Supabase Auth)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text,
  role text default 'individual' check (role in ('individual','teacher','admin')),
  org_id uuid,
  created_at timestamptz default now()
);

-- Organizations (schools, agencies)
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tier text check (tier in ('school','team')),
  seat_count int default 0,
  created_at timestamptz default now()
);

-- Subscriptions
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles,
  org_id uuid references public.organizations,
  stripe_customer_id text,
  stripe_subscription_id text,
  tier text check (tier in ('Free','Pro','Team','School')) default 'Free',
  status text default 'active',
  created_at timestamptz default now()
);

-- Trust Checks
create table public.checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles,
  input_type text check (input_type in ('text','url','image')),
  input_content text,
  trust_label text check (trust_label in ('verified','unverified','risk','opinion')),
  confidence int check (confidence between 0 and 100),
  reasoning text,
  sources jsonb,
  reflect_questions jsonb,
  perspective_panel jsonb,
  created_at timestamptz default now()
);

-- Quiz Content
create table public.quiz_items (
  id uuid primary key default gen_random_uuid(),
  prompt text not null,
  media_url text,
  options jsonb,
  correct_answer text,
  explanation text,
  source_reference text,
  difficulty text check (difficulty in ('beginner','intermediate','expert')),
  category text,
  villain_type text check (villain_type in ('Manipulator','Thief','Agitator','Bully')),
  active boolean default true
);

-- Quiz Attempts
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles,
  quiz_item_id uuid references public.quiz_items,
  answer text,
  correct boolean,
  xp_earned int default 0,
  created_at timestamptz default now()
);

-- Streaks & XP
create table public.streaks (
  user_id uuid references public.profiles primary key,
  current_streak int default 0,
  longest_streak int default 0,
  xp int default 0,
  last_active_date date default current_date
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.checks enable row level security;
alter table public.streaks enable row level security;
alter table public.quiz_attempts enable row level security;

-- RLS Policies
create policy "Users see own profile" on public.profiles for all using (auth.uid() = id);
create policy "Users see own checks" on public.checks for all using (auth.uid() = user_id);
create policy "Users see own streak" on public.streaks for all using (auth.uid() = user_id);
create policy "Users see own quiz attempts" on public.quiz_attempts for all using (auth.uid() = user_id);
```

---

## 9. Technical Architecture (Current + Upgrades)

```
CLIENTS (Zero-Install for All Platforms)
  Web App (Chrome/Safari/Firefox/Edge — any OS)
  PWA (iOS home screen / Android home screen / Windows / macOS / Linux)
  Browser Extension — future (Chrome/Edge/Firefox)
  React Native App — future (iOS App Store / Google Play)
         |
         | HTTPS / WebSockets
         v
Next.js 16 on Vercel (Edge Functions, global CDN)
  /api/analyze        — Trust Report pipeline
  /api/quiz           — Daily challenge + quiz attempts
  /api/share          — Generate OG badge image
  /api/stripe-webhook — Subscription lifecycle events
         |
    _____|_____________________________
    |          |          |           |
    v          v          v           v
Gemini    Google       Supabase    Stripe
API       Fact Check   Postgres    Billing
(LLM)     Tools API    + Auth      API
                       + RLS
```

### Stack (Locked In)
| Layer | Choice | Notes |
|---|---|---|
| Frontend | Next.js 16 + TypeScript + Tailwind 4 | Already scaffolded |
| Hosting | Vercel | Zero-config global CDN |
| Auth + DB | Supabase | Wire real keys next |
| LLM | Gemini API (free tier for hackathon) | Replace heuristics |
| Fact Check | Google Fact Check Tools API | Already wired in factcheck.ts |
| Payments | Stripe (mock → live post-hackathon) | Already mocked |
| Email | Resend (free: 100 emails/day) | Streak reminders |
| i18n | `next-intl` | Add after core features |
| PWA | Native manifest + service worker | No extra library needed |

---

## 10. Remaining Sprint Plan (Jul 27 → Aug 16)

### Week 1 — Make It Real (Jul 28–Aug 3) 🔴 URGENT
- [ ] Get Gemini API key → add to `.env.local` → replace heuristics in `llm.ts`
- [ ] Create Supabase project → run schema SQL from Section 8 → wire real keys
- [ ] Enable Supabase Auth (magic link + Google OAuth) → replace mock auth
- [ ] Add `confidence` field to Trust Report UI
- [ ] Add Perspective Panel to `/report/[id]`
- [ ] PWA manifest + service worker + iOS meta tags
- [ ] Test "Add to Home Screen" on Android Chrome + iOS Safari

### Week 2 — Features & Content (Aug 4–9)
- [ ] Build `/creator` page — caption/script audit with citation suggestions
- [ ] Share-a-Verified Badge with native share sheet
- [ ] Seed 20+ real quiz items into Supabase `quiz_items` table
- [ ] Daily challenge rotation logic
- [ ] Boss Battle format for key case studies
- [ ] i18n: add `next-intl` + 5 language string files
- [ ] Accessibility audit: keyboard nav, ARIA labels, contrast

### Week 3 — Story & Submit (Aug 10–16)
- [ ] Write UNESCO proposal (Section 11 below)
- [ ] Record 3-minute pitch video on a real phone (show PWA install!)
- [ ] Final QA: iPhone, Android, Windows PC, cheap Chromebook
- [ ] **Target submission: Aug 13–14** (buffer before Aug 16 deadline)

---

## 11. UNESCO Judging Criteria — Concrete Evidence for Each

| Criterion | What We Show |
|---|---|
| **Theme consistency** | All 5 MIL pillars live in the product: Access (sources surfaced), Analyze (claim breakdown + confidence), Reflect (self-check questions), Create (Creator Mode), Act (Share Badge). All 3 design challenges answered: Detection (Trust Report), Companion (utility not relationship), Education (Training Mode streaks) |
| **Clarity** | One-line pitch, one demo flow, one opening stat. 3-minute video. No jargon. |
| **Innovation** | Not another fact-checker website — it's the verification workflow *built into the moment of sharing*, cross-platform, for creators + students |
| **Feasibility & sustainability** | Real freemium model, real Stripe checkout, real revenue math from Section 7 — not "we hope to get funding" |
| **Impact & inclusion** | Free tier by design; 5-language UI; PWA works on cheapest smartphones; perspective panel surfaces non-Western sources; school cross-subsidy model |

---

## 12. Proposal Writing Guide (Aug 10–13)

Per Dun Concha Abiera's pitch-crafting session:
1. **Open with one strong stat** — not a mission statement
2. **Origin story**: frustration → curiosity → action (make it personal)
3. **Problem**: localized — whose daily life does this change?
4. **Solution**: plain language, no jargon walls
5. **Checklist**: what / problem / why it matters / who it helps / how it works / what's needed
6. **Feasibility & Sustainability**: show the real business model from Section 7
7. **Keep it concise**: judges read hundreds of proposals — length is not depth

---

## 13. Pitch Video Skeleton (3 min max, English subtitles)

- **0:00–0:20** — Hook: real misleading content, "would you have caught this?"
- **0:20–0:50** — The problem + one stat, told through your story
- **0:50–1:50** — Live demo: paste → Trust Report → Training Mode → show PWA install on phone
- **1:50–2:30** — Business model: how it sustains itself and who pays for it
- **2:30–3:00** — Vision: Grammarly for truth, on every device, for every person on Earth

**Show the product on a real phone. Real results. No slides.**

---

## 14. Ethical Guardrails (Non-Negotiable)

- **Never a bare "true" or "false"** — always confidence score + reasoning + sources
- **Always allow "uncertain"** when evidence is thin — honesty builds trust
- **Perspective Panel** must include non-Western, non-English sources, not just Reuters/BBC
- **No dark patterns in gamification**: no streak-shaming, no manipulative push notifications
  - Max 1 notification/day; always opt-in; always one-tap to disable
  - Celebrate skill growth, not time-in-app (Duolingo-style, not casino-style)
- **AI verdict is probabilistic** — state this in-product, not buried in terms of service
- **Free tier is genuinely useful** — not a crippled demo. Equity of access is core to MIL.
- **Data minimalism** — collect only what's needed; users can delete all their data in one click

---

## 15. Immediate Next Actions (Do These In Order)

1. **Gemini API key** → `.env.local` → test real LLM call in dev (`npm run dev`)
2. **Supabase project** → run Section 8 SQL → add real keys to `.env.local`
3. **PWA manifest** → add `public/manifest.json` → test "Add to Home Screen" on phone
4. **Creator Mode** → build `/creator` page → this is the clearest "paid feature" for demo
5. **Perspective Panel** → add to `/report/[id]` → shows global awareness for judges
6. **Quiz content** → seed 20+ questions into Supabase → Training Mode feels real
7. **Share Badge** → builds the viral loop before submission
8. **Video on phone** → record demo showing PWA install → judges remember real mobile demos

---

*Last updated: July 27, 2026. This document is the single source of truth for all remaining work. Mark items done as [x] as features are completed.*
