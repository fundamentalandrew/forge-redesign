export const TEAM = {
  yara:   { name: 'Yara Mensah',     handle: 'yara',   color: '#ff7a45' },
  jamal:  { name: 'Jamal Reyes',     handle: 'jamal',  color: '#5eb3ff' },
  priya:  { name: 'Priya Iyer',      handle: 'priya',  color: '#c7a3ff' },
  sam:    { name: 'Sam Okafor',      handle: 'sam',    color: '#6bd49a' },
  marcus: { name: 'Marcus Lin',      handle: 'marcus', color: '#ffce5e' },
  hana:   { name: 'Hana Vogel',      handle: 'hana',   color: '#ff6b9d' },
  theo:   { name: 'Theo Brandt',     handle: 'theo',   color: '#ff6b6b' },
  ola:    { name: 'Ola Bergstrom',   handle: 'ola',    color: '#9ad7ff' },
};

export const TYPE_META = {
  link:   { label: 'Article', color: '#5eb3ff', soft: 'rgba(94,179,255,0.10)',  glyph: '↗'  },
  video:  { label: 'Video',   color: '#ff6b6b', soft: 'rgba(255,107,107,0.10)', glyph: '▶'  },
  prompt: { label: 'Prompt',  color: '#c7a3ff', soft: 'rgba(199,163,255,0.12)', glyph: '✱'  },
  code:   { label: 'Code',    color: '#6bd49a', soft: 'rgba(107,212,154,0.10)', glyph: '<>' },
};

export const CURRENT_USER = 'yara';

export const ITEMS = [
  {
    id: 'i1', type: 'link', author: 'yara',
    title: "Why we moved off Redis Streams to Kafka (and what broke first)",
    source: 'engineering.linear.app',
    readTime: '8 min',
    summary: "Linear's infra team explains the migration: throughput plateaued at 40k msg/s, consumer groups became the bottleneck. Honest about the two weekend-long incidents during cutover.",
    body: 'A long post about migrating between message brokers, with three lessons: 1) double-write before cutting reads, 2) replay tooling is not optional, 3) the boring choice usually wins.',
    tags: ['infra', 'kafka', 'redis', 'postmortem'],
    ts: '2h', favs: 14, views: 89, addedDays: 0,
    preview: { kind: 'article', host: 'linear.app', accent: '#5eb3ff' },
  },
  {
    id: 'i2', type: 'video', author: 'jamal',
    title: 'Pair programming with Claude on the auth refactor',
    duration: '23:14',
    summary: "Walks through Friday's session refactoring the token rotation logic. Good demonstration of using `claude.md` to scope the session and rejecting the first three suggestions before getting one that fit our patterns.",
    transcript: "so today we're going to tackle this auth refactor that's been sitting in my queue. The key thing I want to show is how to keep claude from over-eagerly rewriting code that's already fine...",
    tags: ['claude', 'auth', 'pair-programming', 'demo'],
    ts: '5h', favs: 28, views: 142, addedDays: 0,
    preview: { kind: 'video', accent: '#ff6b6b' },
  },
  {
    id: 'i3', type: 'prompt', author: 'priya',
    title: 'Turn a bug report into a failing test',
    summary: 'Takes an unstructured bug report and produces a minimal reproducible test case. Works best with Jest/Vitest; ask it to use `it.fails` so the test goes red without blocking CI.',
    body: `You are a senior engineer triaging a bug. Given the report below, produce:
1. A one-line restatement of the bug.
2. The smallest test that fails because of it (Vitest, TypeScript).
3. Three guesses at the root cause, ranked.

Use \`it.fails\` so the test doesn't block CI.

Bug report:
"""
{{REPORT}}
"""

Stack & relevant files:
"""
{{CONTEXT}}
"""`,
    tags: ['testing', 'triage', 'vitest'],
    ts: '8h', favs: 41, views: 203, addedDays: 0,
    preview: { kind: 'prompt', accent: '#c7a3ff' },
  },
  {
    id: 'i4', type: 'code', author: 'sam',
    title: 'A 60-line file watcher we actually use',
    lang: 'rust',
    summary: "Sam's replacement for our flaky chokidar setup. Debounces aggressively, ignores `target/` and `node_modules/`, exits cleanly on SIGTERM. Drop-in for our dev scripts.",
    body: `use notify::{RecursiveMode, Watcher};
use std::{path::Path, sync::mpsc, time::Duration};

fn main() -> anyhow::Result<()> {
    let (tx, rx) = mpsc::channel();
    let mut watcher = notify::recommended_watcher(tx)?;
    watcher.watch(Path::new("./src"), RecursiveMode::Recursive)?;

    let mut last = std::time::Instant::now();
    for res in rx {
        if last.elapsed() < Duration::from_millis(120) { continue; }
        last = std::time::Instant::now();
        match res {
            Ok(event) => handle(event)?,
            Err(e) => eprintln!("watch error: {e:?}"),
        }
    }
    Ok(())
}`,
    tags: ['rust', 'tooling', 'dx'],
    ts: '1d', favs: 33, views: 178, addedDays: 1,
    preview: { kind: 'code', accent: '#6bd49a' },
  },
  {
    id: 'i5', type: 'link', author: 'marcus',
    title: 'The case for SQLite in 2026',
    source: 'fly.io/blog',
    readTime: '12 min',
    summary: "A measured argument: SQLite + LiteFS handles ~90% of internal tools we'd otherwise reach for Postgres for. Includes benchmarks against our usual workloads.",
    tags: ['sqlite', 'databases', 'infra'],
    ts: '1d', favs: 22, views: 134, addedDays: 1,
    preview: { kind: 'article', host: 'fly.io', accent: '#5eb3ff' },
  },
  {
    id: 'i6', type: 'prompt', author: 'hana',
    title: 'Plan a feature in three sizes (S/M/L)',
    summary: "Hana's planning prompt: produces three implementation sketches at different scope levels, with explicit cost tradeoffs. Great for the spec doc you write before the PR.",
    body: `You're helping plan a feature. The user will describe what they want.
Produce three sketches:

- **Small** — under 200 LOC, ships this week. List what's cut.
- **Medium** — proper version. Acceptance criteria + 5-10 step plan.
- **Large** — the "right" version with infra changes. Risks called out.

For each: estimated effort (eng-days), what it unlocks, what it locks us out of.

Feature: {{FEATURE}}
Context: {{CONTEXT}}`,
    tags: ['planning', 'specs', 'claude'],
    ts: '2d', favs: 58, views: 312, addedDays: 2,
    preview: { kind: 'prompt', accent: '#c7a3ff' },
  },
  {
    id: 'i7', type: 'video', author: 'theo',
    title: 'Lightning talk: feature flags at 1k req/s',
    duration: '9:42',
    summary: "Theo's Friday talk on the flag-eval hot path. The trick: evaluating against a snapshot loaded at request start, not per-call. Slides at the end.",
    tags: ['flags', 'performance', 'talks'],
    ts: '2d', favs: 19, views: 98, addedDays: 2,
    preview: { kind: 'video', accent: '#ff6b6b' },
  },
  {
    id: 'i8', type: 'code', author: 'ola',
    title: 'Claude Code skill: PR review checklist',
    lang: 'markdown',
    summary: "A skill that runs through our team's review checklist on the current diff: tests, error handling, perf hotspots, naming. Drop-in for the `.claude/skills/` folder.",
    body: `---
name: PR Review (team checklist)
description: Runs our standard PR review checklist against the current diff.
---

Walk through the diff in \`git diff main...HEAD\`. For each file changed, check:

1. **Tests** — is there a test for the new behavior? If not, suggest one.
2. **Errors** — every \`throw\` and unhandled \`Result\`/\`Promise\`. Surfaces or swallows?
3. **Perf** — N+1 queries, sync I/O in async paths, allocation in hot loops.
4. **Naming** — does the public API read well from the call site?

Group findings by severity (blocker / nit / question).`,
    tags: ['claude', 'skills', 'review'],
    ts: '3d', favs: 67, views: 401, addedDays: 3,
    preview: { kind: 'code', accent: '#6bd49a' },
  },
  {
    id: 'i9', type: 'link', author: 'priya',
    title: 'How Anthropic uses Claude internally (notes from their dev productivity talk)',
    source: 'youtube.com',
    readTime: '6 min',
    summary: 'Priya\'s notes from the talk. Highlights: Claude.md files at every repo level, internal "skills" library for shared workflows, and the team conventions for when to use agents vs. inline edits.',
    tags: ['claude', 'workflow', 'notes'],
    ts: '3d', favs: 84, views: 522, addedDays: 3,
    preview: { kind: 'article', host: 'youtube.com', accent: '#5eb3ff' },
  },
  {
    id: 'i10', type: 'prompt', author: 'jamal',
    title: 'Convert raw SQL to Drizzle ORM',
    summary: 'Takes a SQL query (any dialect) and outputs the Drizzle equivalent with proper typing. Handles joins and CTEs well; less reliable for window functions.',
    body: `Convert the following SQL to Drizzle ORM (TypeScript).
Use our schema imports from \`@/db/schema\`.
Preserve column ordering. If types are ambiguous, leave a TODO comment.

SQL:
\`\`\`sql
{{SQL}}
\`\`\``,
    tags: ['drizzle', 'sql', 'typescript'],
    ts: '4d', favs: 29, views: 167, addedDays: 4,
    preview: { kind: 'prompt', accent: '#c7a3ff' },
  },
  {
    id: 'i11', type: 'video', author: 'yara',
    title: 'Debugging a memory leak in production (live)',
    duration: '34:08',
    summary: "Yara walks through last week's incident: a Node process slowly climbing past 4GB. Uses heapdump + Clinic.js; the culprit ends up being an event listener registered per-request.",
    tags: ['debugging', 'node', 'memory'],
    ts: '5d', favs: 46, views: 289, addedDays: 5,
    preview: { kind: 'video', accent: '#ff6b6b' },
  },
  {
    id: 'i12', type: 'code', author: 'hana',
    title: 'Tailwind tokens for our design system',
    lang: 'js',
    summary: "The canonical token export. Spacing, colors, type ramp, and motion. Import from `@forge/tokens` instead of redefining in each app.",
    body: `export const tokens = {
  color: {
    bg:     'oklch(0.18 0.005 60)',
    surface:'oklch(0.22 0.006 60)',
    border: 'oklch(0.30 0.008 60)',
    fg:     'oklch(0.92 0.01  85)',
    accent: 'oklch(0.72 0.16  45)',
  },
  space: [0, 4, 8, 12, 16, 24, 32, 48, 64],
  radius: { sm: 4, md: 8, lg: 12, pill: 999 },
  font: {
    sans: '"IBM Plex Sans", system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
  },
};`,
    tags: ['design-system', 'tokens', 'tailwind'],
    ts: '6d', favs: 38, views: 211, addedDays: 6,
    preview: { kind: 'code', accent: '#6bd49a' },
  },
  {
    id: 'i13', type: 'link', author: 'sam',
    title: 'Rust analyzer: the part of your workflow you forgot to tune',
    source: 'matklad.github.io',
    readTime: '5 min',
    summary: 'Three settings that doubled the responsiveness of rust-analyzer on our monorepo. Mostly about cargo check scope.',
    tags: ['rust', 'dx', 'editors'],
    ts: '1w', favs: 17, views: 121, addedDays: 8,
    preview: { kind: 'article', host: 'matklad.github.io', accent: '#5eb3ff' },
  },
  {
    id: 'i14', type: 'prompt', author: 'ola',
    title: 'Rubber-duck a tricky decision',
    summary: 'A non-judgmental prompt that walks you through a 5-step framing exercise. Good for stuck mornings; surprisingly useful for non-technical decisions too.',
    body: `I'm stuck on a decision. Don't try to solve it — help me think through it.

Step me through these one at a time, waiting for my reply before moving on:
1. State the decision in one sentence.
2. What are the two real options? (Not the strawman version.)
3. What does each option's first week look like?
4. Which one am I avoiding, and why?
5. What's the smallest reversible step toward each?

My situation: {{SITUATION}}`,
    tags: ['thinking', 'meta'],
    ts: '1w', favs: 92, views: 488, addedDays: 9,
    preview: { kind: 'prompt', accent: '#c7a3ff' },
  },
];

export const PLAYLISTS = [
  { id: 'p1', name: 'AI workflow gems',     owner: 'priya',  desc: 'Prompts and patterns the team has been refining.',         items: ['i3', 'i6', 'i9', 'i10', 'i14', 'i8'], color: '#c7a3ff' },
  { id: 'p2', name: 'Infra deep dives',     owner: 'yara',   desc: 'Long-reads on the stuff that runs in production.',         items: ['i1', 'i5', 'i13', 'i11'],            color: '#5eb3ff' },
  { id: 'p3', name: 'Friday lightning talks', owner: 'theo', desc: 'Recorded talks from our weekly slot.',                     items: ['i7', 'i2', 'i11'],                   color: '#ff6b6b' },
  { id: 'p4', name: 'Read before onboarding', owner: 'marcus', desc: 'The dozen things every new engineer should look at.',    items: ['i9', 'i12', 'i8', 'i6'],             color: '#ffce5e' },
];
