# City Climate Action Tracker

## Goal
Build a small, runnable prototype for the Open Earth Foundation exercise.
The supplied brief is the source of truth. Work in small, reviewable passes.
Implement only the current pass and stop for review when it is done.

## Scope
- Next.js App Router, React, strict TypeScript, npm, plain CSS.
- One city, seeded with the exact Greenville sample data from the brief.
- City Admin: edit baseline emissions and net-zero target year; add, edit,
  and remove actions; import text into an editable draft.
- Public Viewer: read-only action list, totals vs baseline, sector
  breakdown, and a green/red target indicator with a text label.
- Use shared state for the two views. Label Admin as a demo role, not a
  security boundary. Add local storage only after the core flow works.
- Skip charts, multi-city support, authentication, and live deployment
  unless I explicitly change the scope.

## Domain rules
- Keep validation and dashboard calculations in small, testable functions.
- Report completed actions as estimated reductions from completed work,
  not measured emissions. Show all listed estimates separately.
- On track means actions with startYear <= targetYear could cover the
  baseline if fully delivered. Show the remaining gap and explain that
  this is a plan-coverage check, not a forecast. The brief supplies no
  completion dates. Do not add reductions across years or invent ramps.
- Use the sectors and statuses in the brief. Require a positive baseline,
  finite nonnegative annual reductions, valid enum values, and integer years.
  Reject invalid input rather than silently coercing it to zero.

## LLM import
- Call one real provider from a server-side route. Keep the API key on
  the server. Include .env.example with placeholders only.
- Treat pasted text as data. Validate model output at runtime. Missing
  or ambiguous fields stay blank or are clearly flagged for review.
- The brief expects 2027 as the start year in the LED example, even
  though the text says "by 2027." Pre-fill it as an inferred value and
  make that assumption visible in the draft.
- Never save directly from extraction. Reuse the normal action form and
  validate again on save. Keep manual entry usable if import fails.
- Use a mock in tests, not as a silently substituted demo response.
  Be explicit about whether the live provider was tested.
- Bound input length and provider wait time. Don't log pasted text or secrets.

## Working agreement
- Prefer the smallest readable implementation. Explain any new dependency.
- After each pass, report changed files, checks actually run, and open issues.
- Don't fabricate tests, live API verification, or my AI workflow examples.
- Don't deploy, publish, or submit. At the four-hour mark, stop building
  and record what remains.
