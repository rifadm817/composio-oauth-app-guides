---
app: Spotify
website: https://developer.spotify.com/dashboard
---
# Spotify: OAuth app setup

You create an app in the Spotify developer dashboard. The app gives you a Client ID and a Client Secret for OAuth2. The source lists OAuth2 as the only supported method.

## Before you start

- A Spotify Developer account.

## Steps

1. Open the Spotify developer dashboard.
2. Select **Create an app**.
3. Enter an **App name**.
4. Enter an **App description**.
5. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Enter it as the **Redirect URI**.
6. Check the box to agree to the Spotify Terms of Service and Branding Guidelines.
7. Select **Create**. The **App overview** page opens.
8. Copy the **Client ID**.
9. Copy the **Client Secret**.
10. Run the OAuth2 flow in your client and approve access.

## Scopes and settings

- **Redirect URI**: the callback URL of your client, entered in step 5.
- **Scopes**: the source does not list any. Choose the scopes your client needs when it requests access.

## Common problems

None stated in the source.

## Not covered

- Review or approval time for the app: not stated in the source.
- Scope names and what each one allows: not stated in the source.
- Rate limits: not stated in the source.

## Links

- [Spotify developer dashboard](https://developer.spotify.com/dashboard)
- [Spotify Web API documentation](https://developer.spotify.com/documentation/web-api)
- [Spotify Apps](https://developer.spotify.com/documentation/web-api/concepts/apps)
