---
app: Strava
website: https://www.strava.com/settings/api
---
# Strava: OAuth app setup

You create an app in Strava's API settings. It gives you a Client ID and a Client Secret. Strava supports OAuth2 only.

## Before you start

- A Strava account.

## Steps

1. Sign in to Strava and open **Settings > API** at https://www.strava.com/settings/api.
2. Create a Strava application.
3. Copy your app's redirect URL (the callback URL of your app or of your integration platform).
4. In your Strava app, enter only the host name of that URL as the **Authorization Callback Domain**. Remove the protocol (`https://` or `http://`) and the path. For example, `https://oauth.example.com/oauth2/callback` becomes `oauth.example.com`.
5. Copy the **Client ID** and enter it in your app's settings.
6. Copy the **Client Secret** and enter it in your app's settings.
7. Start the connection from your app.

## Scopes and settings

- Authorization Callback Domain: host name only, with no protocol and no path.
- Scopes: not stated in the source.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes: not stated in the source.
- Rate limits and token expiry: not stated in the source.

## Links

- [Strava getting started](https://developers.strava.com/docs/getting-started/#account)
- [Strava API reference](https://developers.strava.com/docs/reference/)
- [Strava authentication](https://developers.strava.com/docs/authentication/)
