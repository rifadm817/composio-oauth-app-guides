# Claim check: Gmail, GitHub and Zoom OAuth guides (2026-12-04)

Five claims per guide, 15 in total, checked against the provider's own public pages fetched on 2026-12-04. Every quote below was copied from text fetched in this session. Where the guide cites a page that does not state the fact, the table says so and gives the official page that does.

## Gmail guide

| Claim (as the guide states it, shortened) | Guide label | Verdict | What the source says (quote) | URL |
|---|---|---|---|---|
| Difficulty hard: restricted Gmail scope needs Google verification and a yearly security assessment | official | HELD | "apps must be reverified for compliance and complete a security assessment at least every 12 months after your assessor's Letter of Assessment (LOA) approval date." | https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification |
| Restricted-scope verification: approval about 6 weeks | official | HELD | Table row "Restricted Scope Verification": "6 weeks * Please note that these estimates are not guaranteed and will vary based on developer responsiveness" | https://support.google.com/cloud/answer/13463817 |
| CASA security assessment recurs every 12 months | official | HELD | "In general, the security assessment must be done once a year." | https://support.google.com/cloud/answer/13463817 |
| Demo video showing each scope in use | official | HELD | "demonstrate the functionality that's enabled by each sensitive and restricted scope that you request." The guide cites the consent-screen page for this; that page has no video text. The wording is on this page. | https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification |
| Step 3: set up the consent screen with app name, domain and privacy policy URL | official | HELD | Consent page: "Under App Information, in App name, enter an App name." The domain and privacy policy part is on the verification page: "Make sure all branding information on the OAuth consent screen, such as the app name, support email, home page URI, privacy policy URI, etc., accurately represents the app's identity." | https://developers.google.com/workspace/guides/configure-oauth-consent ; https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification |

## GitHub guide

| Claim (as the guide states it, shortened) | Guide label | Verdict | What the source says (quote) | URL |
|---|---|---|---|---|
| Difficulty easy: self-serve registration with no review step | unverified | NOT VERIFIABLE | The page shows the registration steps but does not say whether any review exists or does not. No supporting sentence. | https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app |
| Callback URL must match the redirect URI in the connector's auth config | official | HELD | "We can use this to match against the URI originally provided when the code was issued." The page does not state what happens on a mismatch. | https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps |
| An owner can have at most 100 OAuth apps | official | HELD | "A user or organization can own up to 100 OAuth apps." | https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app |
| Up to 10 authorization callback URLs can be added | official | HELD | "You can enter up to 10 callback URLs." | https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app |
| Step 2: click New OAuth App | official | HELD | "Click New OAuth App" (the guide's step URL, the developer settings page, is behind sign-in and was not fetched) | https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app |

## Zoom guide

| Claim (as the guide states it, shortened) | Guide label | Verdict | What the source says (quote) | URL |
|---|---|---|---|---|
| Difficulty hard: publishing likely adds a review that the pages did not show | unverified | WRONG | The page does describe a review: "When you add a scope, you are actually submitting a request to the Zoom Security Review team to allow your app to access specific Zoom API endpoints." Correction: the review applies when a scope is requested, and the team "may reject the scope request." The page describes no review at publishing, so the guide's claim of a publishing review is not supported either way. | https://developers.zoom.us/docs/integrations/create/ |
| OAuth redirect URL and allow list are both required | official | HELD | "Add any unique URLs that Zoom should allow as valid redirects for your OAuth flows." The page marks both the OAuth redirect URL and the OAuth allow lists as required. | https://developers.zoom.us/docs/integrations/create/ |
| Zoom enables no scopes by default | reported | NOT VERIFIABLE | Neither the create page nor the OAuth page says whether scopes are on or off by default. | https://developers.zoom.us/docs/integrations/create/ ; https://developers.zoom.us/docs/integrations/oauth/ |
| Development and production credentials differ | official | HELD | "App credentials for development differ from app credentials for production." | https://developers.zoom.us/docs/integrations/create/ |
| Step 7: Add App Now on the Local Test page authorises a test account | official | HELD | "To do this, navigate to the Local Test page, and choose Add App Now." (the guide's step URL, the Marketplace, is behind sign-in and was not fetched) | https://developers.zoom.us/docs/integrations/oauth/ |

## Counts

- Held: 12
- Wrong: 1 (Zoom difficulty reason, publishing review)
- Not verifiable: 2 (GitHub "no review step"; Zoom "no scopes by default")
