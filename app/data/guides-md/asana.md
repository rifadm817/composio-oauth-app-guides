---
app: Asana
website: https://app.asana.com/0/my-apps
---
# Asana: OAuth app setup

You create an app in the Asana developer console. The app gives you a Client ID and a Client Secret for the OAuth2 flow. Asana also accepts a personal access token, which needs no app. It is covered in one line under Scopes and settings.

## Before you start

- An Asana account.
- Access to the Asana developer console at https://app.asana.com/0/my-apps.

## Steps

1. Open the Asana developer console and select **Create new app** in the **My apps** section.
2. Enter an **App name** for your application, such as `My integration`.
3. Select a purpose for your app.
4. Check the box to agree to the **Asana API terms**.
5. Select **Create app**. The app's **Basic Information** page opens.
6. Select **OAuth** from the left menu.
7. Copy your app's redirect URL (the callback URL of your app or of your integration platform).
8. Select **Add redirect URL** and enter the URL you copied.
9. Copy the **Client ID** and the **Client Secret**. Store them in your app.

## Scopes and settings

- **Redirect URL**: must match the URL your app sends in the authorization request, exactly as entered in step 8.
- **Personal access token** (no app needed): in the console, under **Personal access tokens**, select **Create new token**. Enter a **Token name**, agree to the **Asana API terms**, and select **Create token**. Copy the token.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- OAuth scopes for your app: not stated in the source.
- Token expiry and refresh: not stated in the source.

## Links

- [Asana developer console](https://app.asana.com/0/my-apps)
- [Asana OAuth: register an application](https://developers.asana.com/docs/oauth#register-an-application)
- [Asana quick start](https://developers.asana.com/docs/quick-start#setup)
- [Asana developer guides](https://developers.asana.com/docs/overview)
