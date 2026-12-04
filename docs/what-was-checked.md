# What was checked

Three checks were run. The first two changed the product.

## 1. Fifteen claims against the providers' own pages

Gmail, GitHub and Zoom, five claims each. Full table with quotes: [claim-check-2026-12-04.md](claim-check-2026-12-04.md).

| Result | Count | Detail |
|---|---|---|
| Held | 12 | The provider's page states the claim. Three held with a caveat: two Gmail claims sit on the restricted-scope verification page and not on the page the guide cites, and GitHub's page does not state what happens after a callback mismatch. |
| Wrong | 1 | Zoom: the guide rated it hard and guessed at a review on publishing. Zoom's page describes a different gate: each scope added is a request to the Zoom Security Review team, which may reject it. The guide is corrected to medium with that quote. |
| Could not verify | 2 | GitHub "no review step" and Zoom "no scopes enabled by default": the pages are silent on both. |

## 2. Eight live runs on apps outside the library

Salesforce, Zoom, Notion, Shopify, X, HubSpot, Stripe and a made-up name, read by hand.

| Found | Fix |
|---|---|
| The agent marked console steps as its own although they need a login. | Any console or dashboard step belongs to the developer. |
| The model stated the wrong managed status for Shopify and X. | The managed flag comes from the Composio list in code, never from the model. |
| An empty guide was saved for an app whose docs could not be read. | A guide with no steps and no sources is refused. |
| The search tool returned a guessed docs URL as a result. | The guessed URL was removed. |
| The console check never ran: the browser was missing inside the sandbox. | The browser is mounted read-only. GitHub now has a step labelled Tested. |
| Difficulty defaulted to "medium" without a reason. | Difficulty must rest on a quoted fact, or it is Unverified. |
| Steps pointed at a provider's home page. | A step link must be the exact page of that step, and the chat hides home-page links. |

## 3. Four live runs after the research prompt became a framework

| Typed | Time | Steps | Values to enter |
|---|---|---|---|
| Typeform | 65 s | 8 | 5 |
| Pipedrive | 42 s | 9 | 4 |
| https://www.xero.com | 53 s | 11 | 4 |
| datbricks (misspelt) | 102 s | 6 | 4 |

## Not verified

- Setup time for every guide.
- The approval wait for every guide except Gmail.
- Anything behind a provider login.
- The 60 drafts.
