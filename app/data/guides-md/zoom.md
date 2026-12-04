---
app: Zoom
website: https://marketplace.zoom.us/
---
# Zoom: OAuth app setup

Create an OAuth app in the Zoom App Marketplace. It gives you a client ID and a client secret for OAuth2. Zoom no longer issues JWT access tokens, so use OAuth2 for new apps.

## Before you start

- A Zoom account with one of these roles: Account owner, Account admin, or Zoom for developers role.

## Steps

1. Open the Zoom App Marketplace and create a new OAuth app. The Zoom guide linked below shows the form.
2. Under **Select how the app is managed**, select **User-managed app**.
3. Enter your app's redirect URL (the callback URL of your app or of your integration platform) as an **OAuth Redirect URL**.
4. If your integration platform shows a whitelist URL, also enter it as an **OAuth Redirect URL**.
5. Enter the scopes you need. For all meeting functions, select `meeting:read` and `meeting:write`.
6. Copy the **Client ID** and the **Client Secret** from the Zoom app.

## Scopes and settings

- `meeting:read` and `meeting:write`: the meeting scopes. Add other scopes only if your app needs them.
- API JWT token (non-OAuth): Zoom fully deprecated it and removed JWT access tokens in June 2023. Do not create new credentials with it.

## Common problems

- None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes outside the meeting scopes: see Zoom's full scope list (linked below).

## Links

- [Create an OAuth app](https://developers.zoom.us/docs/integrations/create/)
- [OAuth scopes: meeting scopes](https://developers.zoom.us/docs/integrations/oauth-scopes/#meeting-scopes)
- [Zoom API documentation](https://developers.zoom.us/docs/api/)
- [Zoom App Marketplace](https://marketplace.zoom.us/)
