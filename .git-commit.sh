#!/bin/bash
cd /workspaces/stack-map
git add -A
git commit -m 'feat: upgrade Stack Map to full decision engine with comparison mode, tradeoffs, build guides

- Add enrichment engine: CoreRec -> enrich() auto-generates whyWon, tradeoffs,
  confidence, whenToSwitch, nextSteps, starterPrompt, suggestedSchema, costTier,
  altOptions for all 22 decision paths
- Add comparison mode: 8 head-to-head comparisons with scored categories
- Add beginner/advanced modes with common questions
- Add result tabs: Recommendation, Tradeoffs & Analysis, Build Guide
- Add shareable URLs via query params with restore-on-load
- Add markdown export for recommendations and comparisons
- Add hero section, updated branding, responsive CSS
- Fix XSS: validate URL params against known question IDs and option values
- Fix escapeHtml defense-in-depth on innerHTML renders
- Fix redundant classList operation in tab switching
- New files: comparisons.ts, Comparison.ts'
git push origin main
