---
app: WhatsApp Business Cloud
website: https://developers.facebook.com/apps/
---
# WhatsApp Business Cloud: OAuth app setup

You create a Meta app with WhatsApp in the Meta for Developers dashboard. The app's App ID and App Secret are the client ID and client secret for OAuth2. The same app also gives an access token and a WhatsApp Business Account ID, which is the API key method. This guide covers the Meta app and both sets of values.

## Before you start

- A Meta developer account (https://developers.facebook.com). Register, agree to the terms, give a phone number for verification, and select your role.
- A Meta business portfolio. WhatsApp messaging requires one.
- A Privacy Policy URL and a Terms of Service URL for the app.

## Steps

1. Open the Meta for Developers Apps dashboard (https://developers.facebook.com/apps/) and select **Create app**.
2. On **Add products to your app**, select **Set up** in the WhatsApp tile.
3. On the WhatsApp **Quickstart** page, select your business portfolio, then **Continue**.
4. Go to **App settings > Basic**. Enter the **Privacy Policy URL** and the **Terms of Service URL**.
5. Change **App Mode** to **Live**.
6. For OAuth2: on **App settings > Basic**, copy the **App ID** as the Client ID and the **App Secret** as the Client Secret.
7. For the access token: go to **WhatsApp > API Setup**, select **Generate access token**, confirm the access, and copy the **Access token**.
8. Copy the **WhatsApp Business Account ID** from the same page.

## Scopes and settings

- Client ID and Client Secret: from **App settings > Basic**.
- Access token and Business Account ID: from **WhatsApp > API Setup**.
- Scopes or permissions for OAuth2: not stated in the source.

## Common problems

- None stated in the source.

## Not covered

- Which redirect URL to register for OAuth2: the source does not say.
- How the OAuth2 client ID and secret are used in the flow: the source does not describe it.
- Business verification and App Review: needed to fully launch the app. Review time is not stated.

## Links

- [WhatsApp Cloud API get started](https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started)
- [WhatsApp Business Platform overview](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview)
- [Become a Tech Provider](https://developers.facebook.com/documentation/business-messaging/whatsapp/solution-providers/get-started-for-tech-providers)
- [App Review](https://developers.facebook.com/documentation/resp-plat-initiatives/individual-processes/app-review)
- [Meta developer account](https://developers.facebook.com/docs/development/register)
