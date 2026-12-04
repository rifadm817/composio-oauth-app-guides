---
app: Formstack Trigger
website: https://www.formstack.com/admin/apiKey/main
---
# Formstack Trigger: OAuth app setup

You create an application in Formstack's admin area. Formstack gives you a Client ID and a Client Secret for OAuth2. You can also copy an access token from the same application. The source lists both methods.

## Before you start

- A Formstack account.

## Steps

1. Open the Formstack application page and create a new application.
2. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Enter it as the **Redirect URI**.
3. Set **Platform** to **Website**.
4. Save the application.
5. Select the application in the applications list to open its **Application Details**.
6. Copy the **Client ID** and the **Client Secret**.
7. Start the OAuth2 flow in your client and approve access.

## Scopes and settings

- **Platform**: Website.
- **Redirect URI**: the callback URL of your client, added in step 2.
- **Access token (not OAuth)**: create the application with the same settings, then copy its access token from the applications list or from its details.
- **Token permissions**: Formstack ties each access token to a Formstack user. The token follows that user's in-app permissions.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- OAuth scopes: not stated in the source.
- Token expiry and refresh: not stated in the source.

## Links

- [Formstack application page](https://www.formstack.com/admin/apiKey/main)
- [Formstack API overview](https://developers.formstack.com/reference/api-overview)
- [Formstack API authorization](https://developers.formstack.com/reference/api-overview#obtaining-an-api-key-oauth2-access-token)
