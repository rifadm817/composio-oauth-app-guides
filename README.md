<p align="center">
  <img src="docs/assets/logo.png" width="72" height="72" alt="logo" />
</p>

<h1 align="center">Composio OAuth take-home task</h1>

<p align="center">
  Name an app. Get a setup guide for your own OAuth app with that provider:<br />
  how hard it is, how long it takes, what is required, and who does each step.
</p>

<p align="center">
  <a href="https://wish-casting-domains-defined.trycloudflare.com/run">Live demo</a> ·
  <a href="docs/summary.pdf">Two-page summary</a> ·
  <a href="docs/how-it-works.md">How it works</a> ·
  <a href="docs/what-was-checked.md">What was checked</a>
</p>

<p align="center">
  <img src="docs/assets/chat.png" width="760" alt="The Gmail guide in the chat: summary card and step list" />
</p>

By Mohammed Rifad, for the APM Integrations role.

## What you get

- **A library.** 13 guides written by the agent and 60 drafts for other apps. A draft is marked "Draft, not checked" until the agent checks it.
- **A chat.** Type an app name, a website or a question. A saved guide answers in about 3 seconds. A new app starts a live research run of about 1 minute, and you watch each step.
- **Four answers per app.** How hard. How long, with the approval wait. What the provider requires. Which steps the agent does and which are yours.
- **Six components the agent fills.** Summary, steps, values to enter, review path, what blocks approval, managed app against your own app.
- **A source on every claim.** Official, Tested, Reported or Unverified. A time with no source is shown as "not published", never estimated.
- **A link for every guide,** plus a `.md` download.

## Try it in two minutes

1. In the live demo, open a saved thread (Gmail, TikTok, Typeform or Xero).
2. Ask a follow-up: "What could get my app rejected?"
3. Type an app that is not in the library and watch the run.

## Run it

Needs Node 22, bubblewrap (`bwrap`) and an OpenRouter key.

```bash
cd app/web && npm i && npm run build
cd ../server && npm i
npx playwright install chromium
OPENROUTER_API_KEY=your-key PORT=4300 npm start
```

Open http://127.0.0.1:4300. No key? `npm run mock` replays a recorded Gmail run.

Settings are in `app/server/.env.example`. The key is read from the environment and never written to disk.

## How it works

1. The server looks the app up in Composio's managed OAuth list.
2. A first pass in code reads the provider's page list, the likely docs pages and the developer console in parallel.
3. The agent researches (turn 1), then writes the guide as JSON against a schema (turn 2). It runs in a read-only sandbox and stops at sign-in.
4. The server checks the result. A claim with no source becomes Unverified. A guide with no steps is refused.
5. A re-check never overwrites a guide. It is saved as a proposal with a diff for a person to approve.

More: [docs/how-it-works.md](docs/how-it-works.md).

## What was checked

- **15 claims** against the providers' own pages: 12 held, 1 was wrong and is corrected, 2 could not be verified.
- **8 live runs** on apps outside the library, read by hand. They led to 7 fixes.
- **4 more live runs** after the research prompt became a framework: Typeform, Pipedrive, Xero and a misspelt "datbricks" gave 6 to 11 sourced steps in 42 to 102 seconds.

More: [docs/what-was-checked.md](docs/what-was-checked.md) and [the claim table with quotes](docs/claim-check-2026-12-04.md).

## Limitations

- The approval wait has a source for Gmail only. Setup time has no source anywhere.
- Free web search is blocked from a server address, so research leans on the provider's own page list.
- Nothing behind a provider login was attempted. The console check ends at the sign-in page.
- 3 of the 13 agent guides were checked against sources. The 60 drafts are unchecked.
- No accounts: the recent chats are shared by all visitors.

## Stack

React, assistant-ui, Hono on Node 22, Codex SDK with a DeepSeek model through OpenRouter, Playwright, bubblewrap.

## Third-party parts

- Chat thread from the assistant-ui registry. Sidebar from a shadcn registry block.
- Drafts restate setup steps from the public [n8n credential docs](https://github.com/n8n-io/n8n-docs) in new words. The original pages are not included.
- `app/library` holds copies of public pages from docs.composio.dev, kept as the agent's reference.
