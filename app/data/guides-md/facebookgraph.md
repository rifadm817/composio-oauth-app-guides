---
app: Facebook Graph API
website: https://developers.facebook.com/apps
---
# Facebook Graph API: OAuth app setup

Create a Meta app in the Meta for Developers App Dashboard. Then generate a client ID and client secret for it. Meta offers OAuth2 with Facebook Login for Business, and app access tokens for calls that need no user sign-in.

## Before you start

- A Meta for Developers account.
- For OAuth2: the **Facebook Login for Business** product added to the app. You do not need it for an app access token only.

## Steps

1. Open the Meta Developer App Dashboard and select **Create App**.
2. Enter an **App name** and an **App contact email**.
3. Select the **Use case** that fits. For products in Meta's Business suite, such as Messenger, Instagram, WhatsApp, Marketing API or Webhooks, select **Other**, then **Next**.
4. For **App type**, select **Business**, then **Next**.
5. Optionally connect a business portfolio. Otherwise leave **No business portfolio selected**.
6. Select **Create app**.
7. On the **Add products to your app** page, add **Facebook Login for Business** and any other products you need.
8. In the left menu, select **Products** > **Facebook Login for Business** > **Settings**.
9. Paste your app's redirect URL (the callback URL of your app or of your integration platform) into **Valid OAuth Redirect URIs**. Select **Save changes**.
10. In the left menu, select **App settings** > **Basic**.
11. Copy the **App ID** as the client ID, and the **App Secret** as the client secret.

## Scopes and settings

- Development mode: only people with a role on the app (Administrator, Developer or Tester) can sign in or generate tokens. Your own account can stay in Development mode.
- Going Live: to let users without a role sign in, enter a **Privacy Policy URL** under **App settings** > **Basic** and select **Save changes**. Then switch **App Mode** from **Development** to **Live**. The Privacy Policy URL is required before the app can go Live.
- App access token: in the Graph API Explorer, select your app under **Access Token**, choose **Get App Token**, then **Generate Access Token**.

## Common problems

- "App unavailable" warning when generating an app access token: after you take the app live, wait a few minutes, then try again.

## Not covered

- Review or approval time: not stated in the source.
- Permissions your app needs beyond the products you add: not stated in the source.
- Token exchange and refresh: not stated in the source.

## Links

- [Create an app](https://developers.facebook.com/docs/development/create-an-app)
- [Facebook Login for Business](https://developers.facebook.com/docs/facebook-login/facebook-login-for-business)
- [App modes](https://developers.facebook.com/docs/development/build-and-test/app-modes)
- [Publish: app types](https://developers.facebook.com/docs/development/release#app-types)
- [Graph API overview](https://developers.facebook.com/docs/graph-api/overview)
- [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
