---
app: Zoho
website: https://www.zoho.com/accounts/protocol/oauth-setup.html
---
# Zoho: OAuth app setup

You register a server-based application with Zoho. The application gives you a Client ID and a Client Secret for the OAuth2 flow. OAuth2 is the only method the source describes. Zoho runs one access token URL per data center, so you also need to know which data center your account uses.

## Before you start

- A Zoho account.
- The data center your Zoho account is hosted in. See the options under Scopes and settings.

## Steps

1. Register an application with Zoho on the OAuth setup page at https://www.zoho.com/accounts/protocol/oauth-setup.html.
2. Set the **Client Type** to **Server-based Applications**.
3. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and enter it in the **Authorized Redirect URIs** field.
4. Create the application.
5. Copy the **Client ID** and the **Client Secret** from the application. Store them in your app.

## Scopes and settings

- **Client Type**: Server-based Applications.
- **Authorized Redirect URIs**: your app's redirect URL, entered exactly.
- **Access Token URL**: pick the code for your data center. The codes are AU, CN, EU, IN and US. The data centers are: AU (Australia), EU (European Union), IN (India) and US (United States). Zoho's multi-DC page, linked below, lists the token URL for each.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- OAuth scopes for the Zoho CRM API: not stated in the source.
- Token lifetime and refresh: not stated in the source.
- The meaning of the CN code: the source's description is unclear, so check Zoho's multi-DC page.

## Links

- [Zoho OAuth setup](https://www.zoho.com/accounts/protocol/oauth-setup.html)
- [Zoho CRM API documentation](https://www.zoho.com/crm/developer/docs/api/v3/)
- [Zoho multi-DC](https://www.zoho.com/crm/developer/docs/api/v3/multi-dc.html)
