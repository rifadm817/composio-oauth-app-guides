---
app: GetResponse
website: https://apidocs.getresponse.com/v3
---
# GetResponse: OAuth app setup

You register an application in GetResponse. It gives you a Client ID and a Client Secret Key. GetResponse supports OAuth2 and an API key. This guide covers OAuth2.

## Before you start

- A GetResponse account.
- A redirect URL on a domain you control. GetResponse does not accept a localhost address.

## Steps

1. Register your application by following GetResponse's OAuth2 guide at https://apidocs.getresponse.com/v3/authentication/oauth2.
2. Copy your app's redirect URL (the callback URL of your app or of your integration platform).
3. Enter it as the **Redirect URL** in GetResponse.
4. Copy the **Client ID** that GetResponse generates and enter it in your app's settings.
5. Copy the **Client Secret Key** and enter it in your app's settings as the Client Secret.
6. Start the authorization from your app.

## Scopes and settings

- Redirect URL: it must be a URL on your own domain. Example: `https://mytemplatemaker.example.com/gr_callback`.
- API key (not OAuth): in GetResponse, go to **Integrations and API > API** to view or generate the key.

## Common problems

- Localhost redirect rejected: GetResponse does not accept a localhost callback URL. Expose your local server on a public HTTPS address, for example with ngrok, and use that address as the redirect base. Then repeat steps 2 to 6 with that URL.

## Not covered

- Review or approval time: not stated in the source.
- Scope names for OAuth2: not stated in the source.
- Token expiry and refresh: not stated in the source.

## Links

- [GetResponse API v3 documentation](https://apidocs.getresponse.com/v3)
- [GetResponse OAuth2 authentication](https://apidocs.getresponse.com/v3/authentication/oauth2)
- [Where to find the GetResponse API key](https://www.getresponse.com/help/where-do-i-find-the-api-key.html)
- [ngrok](https://ngrok.com/)
