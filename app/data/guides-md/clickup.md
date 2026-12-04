---
app: ClickUp
website: https://clickup.com/api/
---
# ClickUp: OAuth app setup

You create an app in ClickUp's API settings, then use its client ID and secret in your OAuth2 sign-in flow. ClickUp also issues a personal API token, a non-OAuth option described below.

## Before you start

- A ClickUp account.

## Steps

1. In ClickUp, select your avatar and select **Integrations**.
2. Select **ClickUp API**.
3. Select **Create an App**.
4. Enter a **Name** for your app.
5. Enter your app's redirect URL (the callback URL of your app or of your integration platform) as the app's **Redirect URL**.
6. Create the app. Copy the **client_id** and the **secret**.
7. Start your OAuth2 sign-in flow with ClickUp and approve access. Follow the ClickUp OAuth flow documentation linked below.

## Scopes and settings

- Redirect URL: must match the redirect URL your app sends. Enter it exactly as your platform shows it.
- Scopes: not stated in the source.
- Personal API token (non-OAuth): in ClickUp 2.0, select your avatar, then **Apps**. In ClickUp 3.0, select your avatar, then **Settings**, then **Apps** in the sidebar. Under **API Token**, select **Generate**, and copy the token.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes the app requests: not stated in the source.
- The token exchange code in your own app: not covered.

## Links

- [ClickUp API](https://clickup.com/api/)
- [ClickUp OAuth flow](https://clickup.com/api/developer-portal/authentication#oauth-flow)
- [ClickUp personal token](https://clickup.com/api/developer-portal/authentication#personal-token)
