---
app: Twist
website: https://twist.com/app_console/create_app
---
# Twist: OAuth app setup

You create a general integration in the Twist app console, set its OAuth redirect URL, and copy its client ID and client secret for OAuth2. OAuth2 is the only method the source lists.

## Before you start

- A Twist account. Create one at https://twist.com/.

## Steps

1. Open the Twist app console at https://twist.com/app_console/create_app and create a general integration.
2. Open the **OAuth Authentication** settings for the integration.
3. Enter your app's redirect URL as the **OAuth 2 redirect URL**.
4. Select **Update OAuth settings** to save.
5. Copy the **Client ID** and the **Client Secret** from Twist.

## Scopes and settings

- Redirect URL: Twist does not accept a `localhost` redirect URL. Use a public URL on your own domain, for example `https://yourdomain.example.com/gr_callback`.
- Local development: use a tunnel such as ngrok to expose your local callback port on a public HTTPS address, then enter that address as the redirect URL. For example, `ngrok http <your-port>`.
- Scopes: not stated in the source.

## Common problems

- Twist rejects the redirect URL because it contains `localhost`: use a domain you control, or a tunnel address as described above.

## Not covered

- Review or approval time: not stated in the source.
- Scopes the integration requests: not stated in the source.
- The Twist API calls your app makes: see Twist's API documentation below.

## Links

- [Twist app console](https://twist.com/app_console/create_app)
- [Twist API authorization](https://developer.twist.com/v3/#authorization)
- [ngrok](https://ngrok.com/)
