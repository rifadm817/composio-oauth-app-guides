---
app: Calendly
website: https://developer.calendly.com
---
# Calendly: OAuth app setup

You create a web OAuth app in the Calendly developer portal. The app gives you a Client ID and a Client Secret for the OAuth2 flow. Calendly also offers a Personal Access Token, which needs no app. It is covered under Scopes and settings.

## Before you start

- A Calendly account.
- A Calendly developer account at https://developer.calendly.com.
- A paid Calendly plan if your app uses webhooks. Calendly offers webhooks only on paid plans.

## Steps

1. Log in to the Calendly developer portal and open **My apps** at https://developer.calendly.com/console/apps.
2. Select **Create new app**.
3. Enter a **Name of app**, such as `My integration`.
4. In **Kind of app**, select **Web**.
5. In **Environment type**, select **Sandbox** or **Production**. Calendly recommends starting with **Sandbox**, then creating a second app for **Production** when you go live.
6. Add your app's redirect URL (the callback URL of your app or of your integration platform) as a **Redirect URI**.
7. In the **Scopes** section, add the scopes listed below.
8. Select **Save & Continue**. The app details display.
9. Copy the **Client ID** and the **Client secret**. Store them in your app.
10. Start the authorization flow from your app and sign in to Calendly to approve it.

## Scopes and settings

Add these four scopes:

```
users:read
webhooks:read
webhooks:write
scheduled_events:read
```

- **Personal Access Token**: needs the same four scopes. Select them when you create the token.
- **Redirect URI**: your app's redirect URL, entered exactly.

## Common problems

- Redirect fails when you test through a tunnel (such as ngrok or Cloudflare Tunnel): start the flow at the same public address you registered as the redirect URL. Otherwise the callback can fail because the session cookie belongs to a different host.

## Not covered

- Review or approval time: not stated in the source.
- How Production approval works after the Sandbox app: not stated in the source.

## Links

- [Calendly developer portal](https://developer.calendly.com)
- [Calendly My apps](https://developer.calendly.com/console/apps)
- [Registering your application with Calendly](https://developer.calendly.com/docs/authentication/creating-an-oauth-app)
- [Calendly personal access tokens](https://developer.calendly.com/docs/authentication/how-to-authenticate-with-personal-access-tokens)
- [Calendly API documentation](https://developer.calendly.com/getting-started)
