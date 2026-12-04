---
app: Reddit
website: https://www.reddit.com/prefs/apps
---
# Reddit: OAuth app setup

You create a third-party app in your Reddit account. It shows a client ID under the app name and gives you a client secret. Reddit uses OAuth2. Reddit requires manual approval before you can create a new app, so the approval step comes first.

## Before you start

- A Reddit account.
- Approval from Reddit. Reddit closed self-service access to its public data API in November 2025. Review Reddit's Responsible Builder Policy, then submit a request through Reddit's Developer Support form.

## Steps

1. Read Reddit's Responsible Builder Policy (linked below).
2. Submit a request through Reddit's Developer Support form (linked below).
3. Once approved, open https://www.reddit.com/prefs/apps. Or go to your profile, then **Settings > Privacy > Third-party app authorizations > are you a developer? create an app**.
4. Create the app. Enter your app's redirect URL (the callback URL of your app or of your integration platform) as the **redirect uri**.
5. Copy the client ID shown under your app's name. This is the **Client ID**.
6. Copy the app's **secret**. This is the **Client Secret**.

## Scopes and settings

- Redirect URI: your app's redirect URL.
- Scopes: not stated in the source.

## Common problems

- Cannot create an app: Reddit requires pre-approval first. Submit the request through the Developer Support form.

## Not covered

- Approval time: not stated in the source.
- Scopes: not stated in the source.
- App type to choose in Reddit's form: not stated in the source.

## Links

- [Reddit developer platform](https://support.reddithelp.com/hc/en-us/articles/14945211791892-Developer-Platform-Accessing-Reddit-Data)
- [Responsible Builder Policy](https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy)
- [Developer Support form](https://support.reddithelp.com/hc/en-us/requests/new?ticket_form_id=14868593862164)
- [Third-party apps](https://www.reddit.com/prefs/apps)
