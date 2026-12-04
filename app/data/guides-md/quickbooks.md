---
app: QuickBooks
website: https://developer.intuit.com/
---
# QuickBooks: OAuth app setup

You create an app in the Intuit developer portal. The app gives you a Client ID and a Client Secret for the OAuth2 flow. OAuth2 is the only method the source describes.

## Before you start

- An Intuit developer account at https://developer.intuit.com/.
- A decision on the environment. Start with **Sandbox** for a new app. Production apps must meet all of Intuit's requirements.

## Steps

1. Create an app in the Intuit developer portal. Intuit's create-an-app guide is linked below.
2. Select the scopes your app needs. Intuit's scopes page is linked below.
3. In your app, open **Development**, then **Keys & OAuth**.
4. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and enter it as a **Redirect URI** in the **Keys & OAuth** section.
5. Copy the **Client ID** and the **Client Secret** from **Keys & OAuth**. Store them in your app.
6. Choose **Sandbox** or **Production** for the environment your app uses.

## Scopes and settings

- **Scopes**: choose the ones your app needs. The source does not list them.
- **Redirect URI**: your app's redirect URL, entered exactly, under **Development**, then **Keys & OAuth**.
- **Environment**: **Sandbox** for a new app. **Production** requires Intuit's publishing steps.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- What Intuit requires before a Production app is live: the source says the app must meet all requirements and links the publish guide, but does not list them.

## Links

- [Intuit developer portal](https://developer.intuit.com/)
- [Create an app](https://developer.intuit.com/app/developer/qbo/docs/get-started/start-developing-your-app#create-an-app)
- [Get the Client ID and Client Secret](https://developer.intuit.com/app/developer/qbo/docs/get-started/get-client-id-and-client-secret)
- [Learn about scopes](https://developer.intuit.com/app/developer/qbo/docs/learn/scopes)
- [Set up OAuth 2.0](https://developer.intuit.com/app/developer/qbo/docs/develop/authentication-and-authorization/oauth-2.0)
- [Publish your app](https://developer.intuit.com/app/developer/qbo/docs/go-live/publish-app)
