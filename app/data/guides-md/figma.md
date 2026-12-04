---
app: Figma
website: https://www.figma.com/developers/apps
---
# Figma: OAuth app setup

You register an app on Figma's developer apps page, add a callback URL, and then use the client ID and client secret in OAuth2. Figma also offers a personal access token, a non-OAuth option described below.

## Before you start

- A Figma account with admin or owner level access.

## Steps

1. Open Figma's developer apps page at https://www.figma.com/developers/apps.
2. Select **Create a new app**.
3. Enter a **Name** for your app.
4. In the app settings, select **Add a callback** and enter your app's redirect URL (the callback URL of your app or of your integration platform).
5. Save the app.
6. Copy the **Client ID** and the **Client Secret**.

## Scopes and settings

- Starting scopes: `webhooks:read` and `webhooks:write`. Some features may not work with more restrictive scopes.
- Custom scopes: pick the scopes your app needs from Figma's full scope list at https://developers.figma.com/docs/rest-api/scopes/.
- Personal access token (non-OAuth): generate one as described in Figma's API access token documentation.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Whether other users need the app approved before they can authorize it: not stated in the source.
- Which Figma API calls your app makes: not covered.

## Links

- [Figma developer apps](https://www.figma.com/developers/apps)
- [Figma REST API](https://www.figma.com/developers/api)
- [Figma OAuth documentation](https://www.figma.com/developers/api#oauth2)
- [Figma API access tokens](https://www.figma.com/developers/api#access-tokens)
- [Figma OAuth scopes](https://developers.figma.com/docs/rest-api/scopes/)
