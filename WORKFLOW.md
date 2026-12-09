# How I built the Greenville tracker

I used Codex to plan the work, build the manual tracker, add free-text import, and review the finished prototype. I gave it the OEF brief and `AGENTS.md` up front. Those instructions fixed the stack, kept the demo to one city, and defined “on track” as whether the listed actions could cover the baseline under a full-delivery assumption. I approved the plan before asking for code. Codex checked the PDF, ran npm and Node tests, and used Playwright in Chrome to check both views.

**Biggest time saver.** I asked Codex to turn the provider response into an editable draft, reuse the action form’s validation on Save, and keep the dashboard unchanged until then. It wired the server route, form, and mocked tests in one pass. The browser check confirmed that extraction left the dashboard alone and that editing and saving the draft updated the totals. I didn’t time the savings.

**Where I overrode Codex.** Codex’s plan left room to prefill an ambiguous start year when there was a clear basis for a flagged inference. Comparing the LED paragraph with the expected output, I saw that “by 2027” gave a deadline and left the start year open. Before implementation, I limited the 2027 prefill to the supplied LED example, kept the review note, and required explicit start-year evidence for other imports.

**Stack and dependencies.** Next.js let the UI and server-side import share one project. Strict TypeScript kept action fields and allowed values explicit. Plain CSS and npm were enough for the prototype. Big.js kept the target threshold exact for decimal estimates. The import uses native `fetch` with one provider, and Node’s test runner covers the core logic without a separate test framework.

**What I’d build next.** I’d persist the in-memory records in PostgreSQL and add city-scoped admin access so teams can share records and the public can see the same saved data from another browser.

## Production plan

- Run on managed Next.js hosting with HTTPS ingress. One app and a managed database cover the initial workload. Revisit a cluster if independently scaled services or scheduling needs justify the operational cost.
- Use managed PostgreSQL with versioned migrations, automatic backups, point-in-time recovery, and tested restores. Give admins managed sign-in and enforce city membership on every write and import. Public reads expose published data only. Store database and provider credentials in the host’s secret manager.
- In CI, run tests and the production build, then deploy to staging with a separate database and secrets. Run migrations once per release and smoke-test before promoting. Monitor availability, errors, latency, database health, and import failures and cost. Keep pasted text out of logs.
