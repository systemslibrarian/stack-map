# stack-map

> Browser-based stack decision wizard — describe what you are building, answer 5 questions, get a specific opinionated recommendation: database, backend, frontend, search layer, auth, and cost. No backends. No simulated data.

## What it is
Two-panel tool: (1) Stack wizard — 6 scenario paths (searchable database, real-time, AI app, internal tool, mobile, SaaS) each with a branching decision engine that outputs a specific named stack, not vague options. (2) Database guide — 12 databases (PostgreSQL, MySQL, Supabase, Firebase, Neon, MongoDB Atlas, PlanetScale, Upstash, SQLite/Turso, pgvector, Pinecone, CockroachDB) with scalability ratings, free tier status, built-in search/auth markers, and skip conditions.

## When to use it
- Starting a project and unsure which database or hosting combo to pick
- Advising someone on MySQL vs Postgres vs Supabase vs Firebase
- Teaching full-stack decision-making organized around "which layer am I solving?"
- Evaluating a searchable database + web frontend stack (the most common real-world question)

## Live demo
**[systemslibrarian.github.io/stack-map/](https://systemslibrarian.github.io/stack-map/)**

## What can go wrong
- Platform pricing changes frequently — cost estimates are ranges, not guarantees
- Free tier limits change without notice (PlanetScale removed its free tier in 2024)
- The "right" answer changes with team size, compliance requirements, and existing contracts

## Real-world usage
Stack planning for new projects, technical advising for non-developers, architecture reviews, interview prep for system design rounds

---
*"So whether you eat or drink or whatever you do, do it all for the glory of God." — 1 Corinthians 10:31*