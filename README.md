# Greenville Climate Action Tracker

A single-city prototype. The Public Viewer and demo City Admin share state in the current tab. Reloading restores the six sample actions.

## Run locally

Use Node.js 20.9 or newer and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Switch to **City Admin** to change the baseline or target year and manage actions. Switch back to see the updated public dashboard.

```sh
npm test
npm run build
npm start
```

The target check totals the annual estimates for actions starting on or before the target year. It assumes full delivery by then. The dashboard also shows estimates from all actions and from completed work.

## Free-text import

Copy `.env.example` to `.env.local`, set `OPENAI_API_KEY` to your [OpenAI API key](https://platform.openai.com/api-keys), and restart the dev server. The server calls the OpenAI Responses API with `gpt-4.1-mini-2025-04-14`. Manual entry works without a key.

1. In **City Admin**, paste a description into **Import from text** and select **Extract draft**. The server sends up to 4,000 characters to OpenAI and stops waiting after 15 seconds.
2. Review the draft in the action form. Fill in any blanks and verify inferred values. The supplied LED example pre-fills 2027 with an inference note because the source says “by 2027.” Other deadlines leave the start year blank.
3. Select **Save action** when ready. Extracting a draft does not add an action or change the dashboard. If import fails, your source text stays in the form and you can enter the action manually.

`npm test` uses mocked provider responses and does not require an API key.
