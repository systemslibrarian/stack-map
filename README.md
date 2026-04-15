# Stack Map

> A complete stack decision engine for developers. Choose the right stack, understand why, see tradeoffs, and get build-ready next steps — all in your browser.

**[Live Demo →](https://systemslibrarian.github.io/stack-map/)**

---

## Why this exists

Every new project starts with the same question: *What should I build this with?*

Most developers bounce between blog posts, Reddit threads, and outdated comparison articles for hours before making a decision they're not confident about.

Stack Map replaces that with a structured decision system. Answer a few questions about what you're building. Get a specific, opinionated recommendation — with the reasoning, tradeoffs, costs, and next steps to actually start building.

No accounts. No backend. No AI calls. Everything runs in your browser.

## Features

### Stack Wizard
Six scenario paths — searchable web app, real-time, AI-powered, internal tool, mobile, SaaS — each with a branching decision engine that produces a specific named stack recommendation.

Each recommendation includes:
- **Selected stack** — Database, backend, frontend, search layer, auth
- **Why this won** — Clear reasoning for why this stack was chosen over alternatives
- **Tradeoffs** — Pros, cons, complexity level, cost expectations, vendor lock-in risk
- **Confidence score** — How well this fits your context (team size, budget, experience)
- **When to switch** — At what scale or condition this stack stops being ideal, and what to migrate to
- **Build guide** — Step-by-step next actions, a copyable AI starter prompt, and a suggested database schema
- **Cost tiers** — Free tier viability, hobby cost, production cost range
- **Alternative options** — Cheaper, more scalable, and simpler alternatives

### Compare Mode
Side-by-side comparisons of popular developer tools:
- Supabase vs Firebase · Postgres vs MongoDB · Vercel vs Render · Neon vs PlanetScale · Clerk vs Auth.js · Pinecone vs pgvector · Algolia vs Typesense · Next.js vs Remix
- Scored across 8 categories (performance, cost, DX, ecosystem, lock-in, etc.)
- Clear winner per category with detailed notes
- Overall recommendation with "choose X when" guidance

### Database Guide
12 databases (PostgreSQL, MySQL, Supabase, Firebase, Neon, MongoDB Atlas, PlanetScale, Upstash, SQLite/Turso, pgvector, Pinecone, CockroachDB) with scalability ratings, free tier status, built-in search/auth markers, and skip conditions.

### Beginner & Advanced Modes
- **Beginner** — Simpler questions, opinionated defaults, faster path to a recommendation
- **Advanced** — Additional filters for team size, budget, experience level, and lock-in tolerance

### Shareable Results
- Unique URL for every recommendation (shareable via query params)
- "Copy as Markdown" for pasting into docs, Notion, or PRs
- "Copy share link" for sending to teammates

## When to use it

- Starting a new project and unsure which stack to pick
- Comparing two tools (Supabase vs Firebase, Postgres vs MongoDB, etc.)
- Advising teammates or clients on architecture decisions
- Teaching full-stack decision-making organized by scenario
- Architecture reviews and system design interview prep

## What can go wrong

- Platform pricing changes frequently — cost estimates are ranges, not guarantees
- Free tier limits change without notice (PlanetScale removed its free tier in 2024)
- The "right" answer depends on team size, compliance needs, and existing contracts
- Recommendations are opinionated by design — always validate against your specific context

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | Vanilla TypeScript (no React, no framework) |
| Build | Vite |
| Styling | Custom CSS (CSS variables, responsive, dark mode) |
| Hosting | GitHub Pages (static, no backend) |
| Engine | Rule-based decision engine with enrichment layer |

## Development

```bash
npm install
npm run dev
```

## Project structure

```
src/
├── components/
│   ├── Wizard.ts          # Main wizard (scenarios, questions, results)
│   ├── Comparison.ts      # Side-by-side comparison mode
│   ├── DatabaseGuide.ts   # Database reference guide
│   ├── ThemeToggle.ts     # Light/dark theme switch
│   └── Footer.ts          # Site footer
├── data/
│   ├── types.ts           # TypeScript interfaces (StackRec, ComparisonResult, etc.)
│   ├── questions.ts       # Scenario paths + question trees
│   ├── databases.ts       # 12 database profiles
│   └── comparisons.ts     # 8 head-to-head comparison datasets
├── engine/
│   └── decide.ts          # Decision engine (22 paths + enrichment)
├── styles/
│   ├── main.css           # All component styles
│   └── theme.css          # CSS custom properties (light/dark)
└── main.ts                # App entry point + tab wiring
```

## Roadmap

- [ ] AI-enhanced recommendations (LLM-powered reasoning layer)
- [ ] "Export as image" for sharing stack cards on social media
- [ ] User-submitted stack reports and community voting
- [ ] More comparison pairs (hosting, ORMs, CSS frameworks)
- [ ] Embeddable widget for docs and blogs
- [ ] Save/bookmark results locally

---

*"So whether you eat or drink or whatever you do, do it all for the glory of God." — 1 Corinthians 10:31*