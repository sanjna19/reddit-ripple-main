# Reddit Ripple / Reddit Content Planner — Project Documentation

> **Project type:** Frontend-only web app (Vite + React + TypeScript)  
> **Core purpose:** Generate a *weekly Reddit content calendar* (posts + threaded replies) using a deterministic-ish algorithm with randomness, persona rotation, subreddit distribution limits, quality scoring, and basic engagement prediction.

---

## 1) What this project does

This application helps a marketer / founder plan **Reddit posting for inbound growth** by generating a **weekly calendar** of:

- A set number of **primary posts** (e.g., 5 posts/week)
- **1–2 follow-up replies per post** to simulate natural conversation
- Distribution across **target subreddits** (with frequency weighting and anti-overposting limits)
- Rotation across multiple **personas** with different writing styles
- **Target query mapping** (e.g., “best AI presentation tools”) so threads are aligned with search/LLM discovery themes
- **Quality scoring (1–10)** to review how “natural”/non-promotional the generated content feels
- **Engagement prediction** (rough estimate of upvotes/comments)

The current repo is a **planner UI + algorithm**. It *does not* integrate with Reddit APIs; it assumes “existing post/comment functions are available” (also stated in the footer).

---

## 2) Key features (as implemented)

### Content calendar generation
- Generates a week’s plan starting from **Monday** (UI calculates current week start).
- Schedules posts mainly on **weekdays** (skips weekend days).
- Uses an “optimal hours” list and adds random variation for more organic timing.
- Weights subreddits by `postFrequency` (**high / medium / low**) so high-frequency subs get more planned posts.

### Anti-overposting rules
- Caps posting per subreddit per week:
  - Up to **3** for the “primary” subreddit (first one in the list)
  - Up to **2** for other subreddits
- If the preferred subreddit would exceed its cap, the algorithm picks an alternative subreddit that’s still below cap.

### Persona rotation
- Requires **at least 2 personas** (validated at generation time).
- Chooses a persona for the main post and ensures reply persona(s) are **not the same** as the original poster.
- Second reply (when present) also avoids repeating the first replier persona.

### Replies and timing
- Each main post gets **1–2 replies**:
  - 2 replies occur ~70% of the time (because `Math.random() > 0.3`)
- Replies are scheduled **30 minutes to ~4 hours** after the main post, with randomized delay.

### Quality scoring (1–10)
A lightweight heuristic “naturalness” score:
- Rewards reasonable length, natural conversational phrases, and having a question.
- Penalizes overly promotional phrases.
- Adds small type bonuses (e.g., “experience”, “casual” reply types).

### Engagement prediction
A simple function based primarily on quality score plus randomness:
- Upvotes ~ `qualityScore * 3` with noise
- Comments ~ `qualityScore * 0.5` with noise

### UI / UX
- Single-page app with:
  - **Hero/landing state** (before generation)
  - **Config panel** (company info, personas, subreddits, queries, settings)
  - **Generated calendar view** (week tabs, day grouping, thread cards)
- Toast notifications for success/failure.
- Responsive layout + sticky header and sticky config panel once results exist.

---

## 3) Tech stack and tools used

### Core stack
- **Vite** (build tool + dev server)
- **React 18** (UI library)
- **TypeScript** (type safety)
- **React Router DOM** (routing: `/` and catch-all `*`)
- **Tailwind CSS** (utility-first styling + design tokens via CSS variables)
- **shadcn/ui** components (built on Radix UI primitives)

### UI & UX libraries
- **Radix UI** primitives (accordion, dialog, tabs, etc.) used through shadcn components.
- **Lucide React** (icons)
- **date-fns** (date formatting)

### Utility libraries
- **clsx** + **tailwind-merge** (className composition via the `cn()` helper)
- **class-variance-authority (CVA)** for Tailwind variant patterns (e.g., `Badge` variants)

### App “plumbing”
- **@tanstack/react-query** is included and `QueryClientProvider` is wired at the app root (useful for future API integrations), though the current planner logic is local-only.

### Dev tools
- **ESLint** for linting
- **@vitejs/plugin-react-swc** for fast React compilation
- **PostCSS + Autoprefixer**
- **tailwindcss-animate**

> Note: The dependency list includes several additional shadcn/radix components and some form/validation libs (react-hook-form, zod) that are not heavily used in the current screens, but are available for extension.

---

## 4) Project structure

```
reddit-ripple-main/
├─ public/
├─ src/
│  ├─ App.tsx                  # App providers + routing
│  ├─ main.tsx                 # React root mounting
│  ├─ index.css                # Tailwind + theme tokens (CSS variables)
│  ├─ pages/
│  │  ├─ Index.tsx             # Main page (hero + config + calendar view)
│  │  └─ NotFound.tsx          # 404 route
│  ├─ components/
│  │  ├─ ConfigPanel.tsx       # Configuration UI (company/personas/subreddits/queries/settings)
│  │  ├─ CalendarView.tsx      # Week view + metrics + grouping by day
│  │  ├─ ContentCard.tsx       # Thread card (post + expandable replies)
│  │  ├─ PersonaAvatar.tsx     # Persona avatar UI
│  │  └─ ui/                   # shadcn components (button, card, toast, etc.)
│  ├─ data/
│  │  └─ sample-data.ts        # Default config + sample personas/subreddits/queries
│  ├─ lib/
│  │  ├─ calendar-algorithm.ts # Core content planning algorithm
│  │  └─ utils.ts              # cn() helper
│  ├─ hooks/
│  │  └─ use-toast.ts          # Toast state + helpers
│  └─ types/
│     └─ calendar.ts           # Type definitions
├─ tailwind.config.ts
├─ vite.config.ts
└─ package.json
```

---

## 5) Data model (TypeScript interfaces)

Defined in `src/types/calendar.ts`.

### `CalendarConfig`
The main configuration object edited by the user:
- `companyInfo`: brand/product description
- `personas[]`: at least 2 personas required
- `subreddits[]`: list of target subreddits with `postFrequency`
- `chatGPTQueries[]`: list of queries to rotate through as targeting themes
- `postsPerWeek`: desired weekly post count (1–10 via slider)

### `WeeklyCalendar`
Generated output:
- `threads[]`: list of `ContentThread` objects
- `metrics`: totals + distributions (subreddit and persona)

### `ContentThread`
- `post`: main post `ContentPost`
- `replies[]`: reply `ContentPost` array
- `totalQualityScore`: average across post + replies

### `ContentPost`
Represents a scheduled post/comment with:
- subreddit, persona, content, scheduledTime
- qualityScore + engagementPrediction
- optional title/targetQuery

---

## 6) Algorithm documentation (calendar generation)

Implemented in `src/lib/calendar-algorithm.ts`.

### 6.1 Inputs and validation
- Requires `config.personas.length >= 2`. Otherwise throws an error.

### 6.2 Posting schedule generation
Function: `generatePostingSchedule(weekStart, numberOfPosts, subreddits)`

Behavior:
- Uses predefined “optimal” hours: `[9, 11, 14, 16, 19, 21]`
- Skips weekends:
  - day index 0 (Sunday) and 6 (Saturday) are skipped
- Spreads posts across weekdays using `postsPerDay = ceil(numberOfPosts / 5)`
- Subreddit weighting:
  - high → weight 3
  - medium → weight 2
  - low → weight 1
- Adds variation:
  - hour variation: -1, 0, or +0 (because random -1..0 in code)
  - minute variation: 0–44
- Returns sorted schedule by datetime.

### 6.3 Subreddit caps (anti-overposting)
When assigning final subreddit:
- Max posts per week:
  - 3 for the first subreddit in config
  - 2 for all others
- If cap is reached, algorithm finds the first available subreddit below cap.

### 6.4 Persona selection
Function: `selectPersonaForRole(personas, role, usedPersonaId?)`
- For replies, excludes the persona used in the post (or previous reply).

### 6.5 Content generation
Main post:
- Picks a random title template and a random content variation.
- Associates a `targetQuery` (rotated from `chatGPTQueries`).
- Produces `qualityScore` via heuristics.

Replies:
- Reply type chosen based on whether it’s a second reply.
- Uses company/product fields for semi-contextual content.

### 6.6 Quality scoring
Function: `calculateQualityScore(title, content, type)`
- Base score: 5
- Rewards length in a “natural” range
- Adds points for conversational phrases
- Subtracts points for overly promotional phrases
- Adds bonus if content contains questions
- Final score clamped to 1–10 (rounded to 1 decimal place)

### 6.7 Engagement prediction
Function: `predictEngagement(qualityScore)`
- Upvotes: `floor(qualityScore * 3) ± noise`
- Comments: `floor(qualityScore * 0.5) ± noise`

---

## 7) UI documentation

### 7.1 Home page (`src/pages/Index.tsx`)
State:
- `config`: current CalendarConfig
- `calendars[]`: generated WeeklyCalendar instances
- `activeWeek`: selected week tab index
- `isGenerating`: UI loading flag

Actions:
- **Generate Content Calendar**
  - runs generation after a simulated 1.5s delay
  - shows toast with totals and avg quality
- **Generate Next Week**
  - uses `generateNextWeek(config, lastCalendar)`
  - appends to calendars and switches active week

Layout:
- Before generation: hero + feature cards + “How it works” + ConfigPanel
- After generation: week tabs + CalendarView + ConfigPanel (sticky)

### 7.2 Config Panel (`src/components/ConfigPanel.tsx`)
Tabs:
- Company: name/product/description/audience/value proposition
- Personas: add/edit/remove (min 2)
- Subreddits: add/edit/remove (min 1) + frequency dropdown
- Queries: add/edit/remove (min 1)
- Settings: posts per week slider + summary of algorithm rules

### 7.3 Calendar View (`src/components/CalendarView.tsx`)
- Shows:
  - Week header (date range)
  - Metric cards (posts, replies, avg quality, #subreddits)
  - Distribution badges for subreddits and personas
  - Timeline grouped by day (threads sorted chronologically)

### 7.4 Thread card (`src/components/ContentCard.tsx`)
- Displays:
  - Persona avatar/name + subreddit + scheduled time
  - Quality badge
  - Post title + content
  - Engagement predictions and target query badge
  - Expand/collapse to see planned replies

---

## 8) Setup and runbook

### Prerequisites
- Node.js + npm installed

### Install
```bash
npm install
```

### Start development server
```bash
npm run dev
```
Vite is configured to run on **port 8080**.

### Build production bundle
```bash
npm run build
```

### Preview production build locally
```bash
npm run preview
```

### Lint
```bash
npm run lint
```

---

## 9) Configuration guide (how to use the app)

1. **Company tab**
   - Provide product and audience details. This text is reused in generated content (and affects naturalness).
2. **Personas tab**
   - Create personas with distinct voices. Keep at least 2.
3. **Subreddits tab**
   - Add relevant communities and set posting frequency.
4. **Queries tab**
   - Add search/LLM discovery queries you want your content to map to.
5. **Settings tab**
   - Pick weekly volume; the algorithm will distribute posts across weekdays.
6. Click **Generate Content Calendar**
7. Review the generated threads:
   - Check target queries, subreddit distribution, persona distribution
   - Use quality scores to decide what to rewrite
8. Click **Generate Next Week** to extend planning into future weeks.

---

## 10) Deployment

This is a static frontend and can be deployed anywhere that hosts static assets:
- Vite build output (commonly `dist/`)
- Lovable’s “Share → Publish” flow (as referenced in README)

---

## 11) Known limitations (current repo)

- **No Reddit API integration**: posting is not automated.
- **No persistence**: refresh resets state (unless you add localStorage or a backend).
- **Randomness**: output changes per generation; there’s no seed control.
- **Content is template-driven**: not LLM-generated; it uses company fields and canned variations.
- **Timezone assumptions**: posting hours are set directly; no user locale conversion logic is implemented.

---

## 12) Suggested enhancements (next steps)

### Product-level improvements
- Add **seeded randomness** for reproducible calendars.
- Add “export” options:
  - CSV / JSON / Google Calendar / Notion
- Add an “approval workflow”:
  - draft → reviewed → scheduled → posted

### Algorithm improvements
- Add subreddit “best time” profiles and audience activity weighting.
- Add persona “fatigue” rules (avoid repeated persona clusters).
- Add content diversity controls (limit repeated templates/phrases).

### Integration opportunities
- Integrate **Reddit API** (submit post/comment) via a backend service.
- Use an LLM to generate:
  - richer post bodies
  - better persona-consistent writing
  - subreddit-specific tone/format
- Store calendars in a DB and add team collaboration.

---

## 13) Credits / notes

This repository includes scaffolding that matches a Lovable + shadcn project template and is intended to be iterated on through either Lovable or a local IDE.
