---
app: Facebook Lead Ads
website: https://developers.facebook.com/apps
---
# Facebook Lead Ads: OAuth app setup

You create a Meta app with the Facebook Login for Business product. Its App ID and App Secret become the client ID and client secret for OAuth2. The app connects in development mode, but it must be taken live before lead triggers work for real forms.

## Before you start

- A Meta for Developers account.
- A business portfolio. You can connect the app to one, or skip it and connect later.
- A Privacy Policy URL. It is required to take the app live.
- Business verification, for Advanced Access.

## Steps

1. Open the App Dashboard (https://developers.facebook.com/apps) and select **Create App**.
2. If you don't want to connect a business portfolio yet, select **I don't want to connect a business portfolio yet**, then **Next**.
3. Select **Other**, then **Next**.
4. Select **Business**, then **Next**.
5. Enter an **App name** and an **App contact email**. Select **Create app**.
6. On **Add products to your app**, select **Facebook Login for Business**.
7. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Paste it as a **Valid OAuth Redirect URI** under **Client OAuth settings**.
8. Go to **App settings > Basic**. Copy the **App ID** as the client ID, and the **App Secret** as the client secret.
9. To go live: on **App settings > Basic**, enter a **Privacy Policy URL** and select **Save changes**.
10. At the top of the page, switch **App Mode** from **Development** to **Live**.
11. Go to **App Review > Permissions and Features**, search for `public_profile`, and select **Request advanced access**.
12. Complete business verification.
13. Use the Lead Ads Testing Tool to send demo form submissions and test.

## Scopes and settings

- Product: Facebook Login for Business.
- Advanced Access is needed for `public_profile`.
- Redirect: Valid OAuth Redirect URIs.

## Common problems

- The app connects but lead triggers do not fire: the app is still in Development mode. Complete the steps to go live.

## Not covered

- Review time for Advanced Access and business verification: not stated in the source.
- Other permissions the trigger needs: the source names only `public_profile`.

## Links

- [Create a Meta app](https://developers.facebook.com/docs/development/create-an-app)
- [App modes](https://developers.facebook.com/docs/development/build-and-test/app-modes)
- [Publish: app types](https://developers.facebook.com/docs/development/release#app-types)
- [Lead Ads guide](https://developers.facebook.com/docs/marketing-api/guides/lead-ads/)
- [Lead Ads Testing Tool](https://developers.facebook.com/tools/lead-ads-testing)
- [Business verification](https://www.facebook.com/business/tools/meta-verified-for-business/)
