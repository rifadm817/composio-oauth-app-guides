---
app: GoToWebinar
website: https://developer.goto.com/
---
# GoToWebinar: OAuth app setup

You create an OAuth client in the GoTo Developer Center, set its redirect URI, and use the client ID and client secret in an OAuth2 flow. OAuth2 is the only method the source lists.

## Before you start

- A GoToWebinar account with Developer Center access.

## Steps

1. Sign in to the GoTo Developer Center at https://developer.goto.com/.
2. Follow the guide to create an OAuth client: https://developer.goto.com/guides/Get%20Started/02_HOW_createClient/.
3. Set the **Redirect URI** of the OAuth client to your app's redirect URL (the callback URL of your app or of your integration platform).
4. Finish creating the client. Copy the **Client ID** and the **Client Secret**.

## Scopes and settings

- Redirect URI: your app's redirect URL, entered exactly as your platform shows it.
- Scopes: not stated in the source.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes and permissions: not stated in the source.
- Which GoToWebinar API endpoints to call: see the API documentation below.

## Links

- [GoTo Developer Center](https://developer.goto.com/)
- [Create an OAuth client](https://developer.goto.com/guides/Get%20Started/02_HOW_createClient/)
- [GoToWebinar API documentation](https://developer.goto.com/GoToWebinarV2)
