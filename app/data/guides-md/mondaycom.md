---
app: monday.com
website: https://developer.monday.com/api-reference/docs/basics
---
# monday.com: OAuth app setup

You build an app in the monday.com Developer Center. It gives you a Client ID and a Client Secret. monday.com supports OAuth2 and an API token. This guide covers OAuth2.

## Before you start

- A monday.com account.
- Access to the Developer Center, opened from your profile picture in the top right corner.

## Steps

1. In monday.com, select your profile picture in the top right corner.
2. Select **Developers**. The Developer Center opens in a new tab.
3. In the Developer Center, select **Build app**.
4. Enter a **Name** for your app.
5. Copy the **Client ID** and enter it in your app's settings.
6. Select **Show** next to the **Client Secret**, copy it, and enter it in your app's settings.
7. In the left menu, select **OAuth**.
8. Under **Scopes**, select `boards:write` and `boards:read`.
9. Select **Save Scopes**.
10. Select the **Redirect URLs** tab.
11. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and enter it as the **Redirect URL**.
12. Save your changes in monday.com.
13. Start the connection from your app to finish the setup.

## Scopes and settings

Select these two scopes under **OAuth**:

```
boards:write
boards:read
```

- API token (not OAuth): in the Developer Center, select **My Access Tokens > Show**. Copy your personal token and use it as the **Token V2**.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes beyond the two boards scopes: not stated in the source.
- Token expiry and refresh: not stated in the source.

## Links

- [Create an app](https://developer.monday.com/apps/docs/create-an-app)
- [OAuth and permissions](https://developer.monday.com/apps/docs/oauth)
- [API authentication](https://developer.monday.com/api-reference/docs/authentication)
