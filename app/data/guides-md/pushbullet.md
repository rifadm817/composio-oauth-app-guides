---
app: Pushbullet
website: https://www.pushbullet.com/create-client
---
# Pushbullet: OAuth app setup

You create an OAuth client, which Pushbullet calls an app, on its create-client page. It gives you a Client ID and a Client Secret. Pushbullet supports OAuth2 only.

## Before you start

- A Pushbullet account.

## Steps

1. Open the create-client page at https://www.pushbullet.com/create-client.
2. Create the app (OAuth client).
3. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and add it as the **redirect_uri** for the app.
4. Copy the **client_id** and enter it in your app's settings as the Client ID.
5. Copy the **client_secret** and enter it in your app's settings as the Client Secret.
6. Start the connection from your app to check that authentication works.

## Scopes and settings

- `redirect_uri`: set to your app's redirect URL, exactly as your app sends it.
- Scopes: not stated in the source.

## Common problems

- Test link does not work: the test link Pushbullet offers during client creation is not compatible with this kind of integration. Skip it. Check authentication with your app's real connect flow instead.

## Not covered

- Review or approval time: not stated in the source.
- Scopes: not stated in the source.
- Token expiry and refresh: not stated in the source.

## Links

- [Pushbullet create client](https://www.pushbullet.com/create-client)
- [Pushbullet API documentation](https://docs.pushbullet.com/)
- [Pushbullet OAuth2 guide](https://docs.pushbullet.com/#oauth2)
