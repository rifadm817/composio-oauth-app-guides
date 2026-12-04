# How it works

## What a provider OAuth app is

| Term | Meaning |
|---|---|
| Provider OAuth app | The app you register with the provider. It holds the client ID and secret, the redirect address and the scopes. Its name is on the consent screen, and it is what the provider reviews. |
| Your integration | Your code that sends a user to that consent screen and then calls the provider's API for them. |
| Your users' connections | Each user who clicks Allow gets their own connection and token. The limits of an unreviewed app (a warning screen, a cap on users) land on them. |
| Managed or your own | Composio runs a reviewed OAuth app for 139 toolkits ([list](https://docs.composio.dev/toolkits/managed-auth)). On it users can connect today, under Composio's name. Your own app carries your name and needs the setup and the review. |

Every guide starts by saying which case the app is in, because it changes the advice: ship on the managed app while your own app waits for review.

## Scope

The brief describes one problem: a developer cannot tell whether an OAuth app takes an hour or weeks, or what blocks approval. So the product answers four questions per app and nothing else: how hard, how long, what is required, who does which step. It does not connect accounts, store tokens or build the integration.

Depth of evidence was chosen over number of guides. A guide that says "6 weeks" without a source is worse than one that says "No figure", because a developer plans around the number.

## The run, step by step

1. The web app (React, assistant-ui chat) sends the app name to the server (Hono on Node 22).
2. The server looks the app up in the Composio list.
3. A first pass in code reads the likely docs pages, the provider's page list (sitemap or llms.txt), Composio's toolkit page and the developer console, all in parallel. The agent starts with material instead of searching for it.
4. The agent starts (Codex SDK, a DeepSeek model through OpenRouter) inside a bubblewrap sandbox with read-only mounts. It has three tools: web search, a page reader, and a console check that opens the provider's developer console in a headless browser and stops at the sign-in page.
5. Turn 1 is research. Turn 2 writes the guide as JSON against a schema, following one writing skill (`app/server/skills/oauth-guide-writing/SKILL.md`).
6. The server checks the result. Evidence without a listed source becomes Unverified. The managed flag comes from the Composio list, not from the model. A guide with no steps and no sources is refused.
7. The guide is saved as JSON and served as a page, a link and a Markdown file.

A question about a saved guide skips the agent: one model call answers from the guide's text only.

A re-check of a checked guide never overwrites it. The new version is saved as a proposal, shown as a diff in a Changes tab, and a person approves it or keeps the current one. Each decision is listed in a History tab.

## Key decisions

- **The research prompt is a framework, not a script.** It names no provider. It lists eight questions every guide must answer, the sources in order of trust with the label each earns, and a stop rule. Pages are found by rule, so an app nobody tuned for gets the same treatment.
- **Library first.** A saved guide answers in seconds. The agent runs only for a new app or on request.
- **Two turns.** With the schema on the first turn the model skipped research and wrote from memory. Research first, then writing, fixed that.
- **The server decides what the model cannot be trusted with.** The managed flag and the evidence labels are checked in code.
- **The agent stops at sign-in.** It never signs in, pays or submits a form. Every step that needs the developer's account is marked "You", which is also the honest answer to "where do I take over".
- **Components from data.** The chat components are drawn from the guide's own fields, so a number in a card always matches the guide. The agent only names the component an answer needs.
- **Drafts are shown as drafts.** The 60 extra apps give the library breadth. They carry no labels and say so.

## Evidence labels

| Label | Meaning |
|---|---|
| Official | The provider's docs say so. |
| Tested | The agent did it and saw the result. |
| Reported | Developers report it. |
| Unverified | No source, so no figure is shown. |
