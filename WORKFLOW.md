# How I built the Greenville tracker

I used Codex to plan, build the manual tracker, add import, and review it in separate passes. I gave it the brief and `AGENTS.md` before coding. One rule was to keep validation and dashboard calculations in small, testable functions. Those functions live in `lib/` and the UI calls them.

**Biggest time saver.** I asked Codex to fill an editable draft, reuse validation on Save, and keep totals steady until then. It wired the route, form, and mocked tests in one pass. The browser check confirmed that only saving the edited draft updated the totals.

**Where I overrode Codex.** Codex’s plan left room to prefill an ambiguous start year when there was a clear basis for a flagged inference. Comparing the LED paragraph with the expected output, I saw that “by 2027” gave a deadline and left the start year open. Before implementation, I limited the 2027 prefill to the supplied LED example, kept the review note, and required explicit start-year evidence for other imports.

**Stack and dependencies.** Next.js keeps the UI and API together. Strict TypeScript makes the action fields explicit. Plain CSS, native `fetch`, and Node’s test runner keep dependencies small. Big.js keeps the decimal target comparison exact.

**What I’d build next.** Add PostgreSQL and city-scoped access so teams and the public share saved records across browsers.

## Production plan

**Today.** The role switch is a UI control. The server holds the key, caps input at 4,000 characters, and times out provider calls after 15 seconds. The model only drafts. Users can review the draft before Save. Schema validation checks structure and types. Facts still need checking against the source.

- Before hosting with a live key, require admin sign-in and enforce city membership server-side on every write and import. Rate-limit imports per user and city, cap provider spend, and record who approved each change. Keep pasted text and credentials out of logs and traces.
- Use managed Next.js hosting with HTTPS and managed PostgreSQL. Store credentials in a secret manager. Use versioned migrations, backups, point-in-time recovery, and tested restores. Public reads expose published records only. One app and database can scale on managed services before a cluster is needed.
- Add tests for embedded instructions in pasted text and well-formed output with unsupported estimates. In CI, test and build, then deploy to staging with a separate database and secrets. Run migrations once per release. Before promotion, extract, review, and save a draft in staging and verify the public dashboard updates.
- Use Datadog traces to separate app errors, database failures, and OpenAI timeouts. Alert on errors, latency, and spend. Whoever is online checks the failing span, then checks the last deploy, database connectivity, or OpenAI status. During an OpenAI outage, pause import and keep manual entry available.
