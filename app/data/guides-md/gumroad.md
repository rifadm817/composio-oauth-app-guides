---
app: Gumroad
website: https://app.gumroad.com/api
---
# Gumroad: OAuth app setup

You create an application in Gumroad's advanced settings. Gumroad gives it an Application ID and an Application Secret, which you use as the Client ID and Client Secret. Gumroad supports OAuth2 and an API access token. This guide covers OAuth2.

## Before you start

- A Gumroad account.

## Steps

1. In Gumroad, go to **Settings > Advanced**.
2. Create an application. Gumroad's help article at https://gumroad.com/help/article/280-create-application-api has the form details.
3. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and enter it as the **Redirect URI**.
4. Create the application. Gumroad generates an **Application ID** and an **Application Secret**.
5. Copy the **Application ID** and enter it in your app's settings as the Client ID.
6. Copy the **Application Secret** and enter it in your app's settings as the Client Secret.
7. Start the authorization from your app.

## Scopes and settings

- Default scope: `view_sales`.
- Other scopes: request them only when you need them, and list them in your app's scope setting. Leave the custom scope setting off when the default is enough.
- API access token (not OAuth): create an application in Gumroad to generate the token, as described in the help article above.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scope names beyond `view_sales`: not stated in the source.
- Token expiry and refresh: not stated in the source.
- Whether a localhost redirect URI works: not stated in the source.

## Links

- [Create an application for the API](https://gumroad.com/help/article/280-create-application-api)
- [Gumroad API documentation](https://app.gumroad.com/api)
