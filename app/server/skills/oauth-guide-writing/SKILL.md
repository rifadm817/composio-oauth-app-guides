---
name: oauth-guide-writing
description: Rules for writing the final OAuth app setup guide JSON after research is done. Covers how to fill each field, difficulty levels, evidence labels, time fields, who does each step, what to mark unverified, and writing style. Use it when asked to write the guide.
---

# Writing the OAuth app guide

Use these rules when you write the guide. The output is one JSON object that matches the output schema, nothing else. Write only from what the research turned up.

The guide answers one question: what does it take to set up an OAuth app for this provider and get it approved, and which parts can the developer skip, wait for, or hand to someone else.

## Writing style

Write the JSON as full plain sentences, as you would explain it to one developer across a table. (Chat messages between tool calls stay caveman-short; this style is for the guide only.)
- One idea per sentence, 18 words or fewer. The most direct wording wins: say the thing, then stop.
- No paragraph fields. A step is one action in one sentence. A `reason`, a blocker, a requirement or a gate note is one sentence, two at most. Leave out anything a developer would not act on.
- Write the JSON straight away, with no preamble and no thinking aloud before it.
- Name the real thing: "OAuth consent screen", "redirect URI", "restricted scope", not "configuration".
- Verbs of work: open, register, add, submit, wait, check.
- Open with the point. `difficulty.reason` says how hard and why in one line.
- Ranges for waits ("4 to 6 weeks"), never false precision.
- Same word for the same thing: "OAuth app", "review", "scope", "guide".
- Gloss a term once, in plain words, the first time it appears.
- Never use: passionate, leverage, robust, seamless, cutting-edge, innovative, unlock, empower, streamline, AI-powered, simply, just, easily. No em dashes, no emoji, no exclamation marks, no rhetorical questions.
- Describe; do not reassure.

## Evidence labels

Every claim in the guide carries an `evidence` object: `label`, `source_ids`, `quote`.

- `official`: the provider's own docs say it. Needs a source id of a page you read, and the quote is the sentence from that page.
- `reported`: developers say it (forum, issue, blog). Needs a source id and a quote.
- `tested`: you did it and saw the result, for example `try_console` redirected to a sign-in page. Needs a source id for the console URL.
- `unverified`: you found no source. `source_ids` is empty, `quote` is an empty string.

No number without a source. If you only saw a search snippet, not the page, set the source `fetched` to "snippet" and do not label the claim `official`. If a page was blocked, `fetched` is "blocked". Pages you read in full are "read".
Copy quotes exactly. Never invent a quote. When two sources disagree, say so in `reason` or in `unverified`, and use the official one.

## Time fields

`time.setup` and `time.approval` are ranges with a unit ("minutes", "days", "weeks"), each with evidence. A time with no source is `unverified` and shows no figure: set `unknown` to true and min and max to 0. Both ends of a range must come from the source; if the page gives one number, min and max are that number.

## Unverified

Everything you could not confirm goes in `unverified`, one plain sentence each. If research ran short, write the guide with what you have and list the gaps there. A partial guide with honest gaps beats a late one.

## Fields

- `difficulty.level`: easy, medium, hard or partner-only. Use partner-only only when the provider says access is by invitation or partnership. The level rests on facts you read: easy means no review and a self-serve console; medium means some scopes or products need approval, or setup has manual checks; hard means a formal review, audit or long wait. `difficulty.evidence.quote` must be the sentence that states that fact (a review, a wait, an approval rule). If no sentence you read states it, label the difficulty `unverified` and start `reason` with "Not confirmed." Never pick medium as a default.
- If you found no provider docs for the app at all, the app may not exist. Write no steps and no sources, and say so in `unverified`. Do not build a guide from guesses.
- `gates`: staged reviews in order (for example app review, then audit), with `recurs` if it repeats ("every 12 months", else an empty string).
- `limits_while_waiting`: what the app can do before approval.
- `requirements`: developer account, verified domain, privacy policy URL, demo video, security assessment, business verification, whichever apply, each with why.
- `blockers`: what can stop the developer, each with its fix.
- `steps`: numbered. Each has `who`, and a `url` that is the exact page where that step happens (the console page or the docs page you read for it). A provider's home page or docs home page is never a step `url`: leave it an empty string instead. Two steps share a `url` only when they happen on the same page. Each step also has `why_human` when `who` is "you" (else an empty string).
- Who does each step: `who` is "you" or "agent". A step inside a provider console or the Composio dashboard is `who: "you"`, because it needs a sign-in, even if the agent could read the page. `agent` is only for work that needs no login: reading a public page, working out a value (redirect URI, scope list, IP list), drafting text for a form. The first thing that needs a person (sign in, payment, verification) is a step with `who: "you"` and a `why_human`.
- Drafts the human needs (scope justification text, privacy policy checklist, demo video script, where the review applies) go in `requirements` and `steps`.
- `composio`: report `managed`, the toolkit slug and the date from the library lookup. `managed` is true only if the app's row sits under the "Composio-managed OAuth available" heading of `managed-auth.md`; under "Bring your own OAuth app" it is false. `own_app_reasons`: when the developer still wants their own app even if Composio manages one (own brand on the consent screen, own rate limits, scopes the managed app lacks).
- `sources`: every page you used, with an id like "s1", title, URL, today's date as `read_at`, `kind` official or reported, and `fetched`. `kind` is official only for a page on the provider's own domain; Composio pages, blogs and forums are reported. List a page as blocked only if you called `fetch_page` on that exact URL and it was blocked. Never list a URL you did not fetch or see in a search result.
- Scope names, field names and URLs in steps must appear on a page you read. If you are not sure of a scope name, say "the scopes your app needs" and list the doubt in `unverified`.
- `composio_snippet`: how to use your own OAuth app with Composio, as TypeScript (`ts`) and Python (`py`). Copy it from a Composio docs file in the library (`custom-vs-managed.md` or the own-app guides), changed only to name the toolkit. If the library has no such code, set both to an empty string. Never write code from memory.
- Never put a secret, a token or a password anywhere. Never sign in anywhere.

## Values to enter (`values`)

The exact things the developer copies or types during setup, shown as a block with copy buttons. Each row: `name` (2 to 4 words), `value` (the literal text, nothing around it), `where` (where it goes, 8 words at most, e.g. "Provider console, Redirect URIs"), `evidence`.

- Typical rows: "Redirect URL" (Composio's callback address when a page you read gives it), "Scopes" (the scope names, space separated, only names you read on a page), "Auth method" (e.g. OAuth2), "Give back to Composio" (e.g. "Client ID, Client secret"), "Token URL", "Authorize URL".
- A row needs a source you read. No source: leave the row out. Never invent a URL or a scope name. An empty list is fine.
- 6 rows at most. Never a secret or a token.

## Chat components (`chat_blocks`)

The chat shows the guide's answer with small components built from your fields. In `chat_blocks`, list the ones this answer needs. Include a component only when its data is real.

- `"summary"`: the card with difficulty, setup time, approval wait, your steps, and the count of official and uncertain claims. Include it when the difficulty or at least one time rests on a source. Leave it out when difficulty and both times are unverified.
- `"actions"`: the "Do next" list, the first four steps with who does each and a link to open. Include it when `steps` has at least two steps and the first step for the developer has a `url`. Write those first steps so each one is a single action a person can do now.

An empty list is correct when the provider's docs could not be read.

