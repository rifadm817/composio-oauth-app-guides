---
app: X (formerly Twitter)
website: https://developer.x.com
---
# X (formerly Twitter): OAuth app setup

You create an app in the X developer portal. The app gives you a Client ID and a Client Secret for OAuth 2.0. The source lists OAuth2 as the supported method. The older OAuth 1.0a method is deprecated.

## Before you start

- An X developer account at developer.x.com.
- A project with an app. You can use the default project and app created when you sign up, or create a new app.

## Steps

1. In the X developer portal, open your project.
2. On the project's **Overview** tab, find the **Apps** section and select **Add App**.
3. Enter a **Name** for the app and select **Next**.
4. Open **App Settings**.
5. In **User authentication settings**, select **Set Up**.
6. Under **App permissions**, choose **Read and write and Direct message** if the app needs every action, including direct messages.
7. Under **Type of app**, select **Web App, Automated App or Bot**.
8. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Enter it as the **Callback URI / Redirect URL** in **App Info**.
9. Add a **Website URL**.
10. Save your changes.
11. Copy the **Client ID** and the **Client Secret** that X shows, and keep them for your client.

## Scopes and settings

- **App permissions**: set in step 6. The permission level limits what the app can do.
- **Authentication**: OAuth 2.0 Bearer Token. The app uses app-level rate limits.
- **OAuth 1.0a (deprecated)**: the source says it is no longer the method to use.

## Common problems

- **Rate limit errors**: X sets time-based limits per endpoint, based on the developer access plan. Check the X rate limits page for your plan.

## Not covered

- Review or approval time: not stated in the source.
- OAuth scope names: not stated in the source.
- Access plan prices and limits: not stated in the source. The source links X's rate limits page.

## Links

- [X developer portal](https://developer.x.com)
- [X developer apps](https://docs.x.com/fundamentals/developer-apps)
- [OAuth 2.0 authentication](https://docs.x.com/fundamentals/authentication/oauth-2-0/overview)
- [Application-only authentication](https://docs.x.com/fundamentals/authentication/oauth-2-0/application-only)
- [Rate limits](https://docs.x.com/fundamentals/rate-limits)
- [X API introduction](https://docs.x.com/x-api/introduction)
