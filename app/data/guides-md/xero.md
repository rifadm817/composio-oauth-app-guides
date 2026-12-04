---
app: Xero
website: https://developer.xero.com/app/manage
---
# Xero: OAuth app setup

You create an OAuth2 custom connection app in the Xero developer portal under **My Apps**. The app gives you a Client ID and a Client Secret. The source lists OAuth2 as the only supported method.

## Before you start

- A Xero account.
- Access to the Xero developer portal, **My Apps**.

## Steps

1. Open **My Apps** in the Xero developer portal.
2. Create an OAuth2 custom connection app.
3. Enter an app name. Do not use the name of the integration platform in it. Xero does not support app names that contain it.
4. Set the **Integration Type** to **Web app**.
5. For the **Company or Application URL**, enter the address of your application server or reverse proxy.
6. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Add it as an **OAuth 2.0 redirect URI**.
7. Select the scopes you need (see below).
8. Copy the **Client ID** and the **Client Secret**.

## Scopes and settings

- **Full contacts and transactions**: add `accounting.contacts` and `accounting.transactions`. The source says both are needed to use all functions of the Xero node.
- The source names no other scopes. Xero's scopes page lists the rest.

## Common problems

- **App name rejected**: the name contains the integration platform's name. Choose a different name.

## Not covered

- Review or approval time: not stated in the source.
- Scopes beyond the two above: not stated in the source. See Xero's scopes page.

## Links

- [Xero developer portal, My Apps](https://developer.xero.com/app/manage)
- [Xero custom connections](https://developer.xero.com/documentation/guides/oauth2/custom-connections/)
- [Xero OAuth2 scopes](https://developer.xero.com/documentation/guides/oauth2/scopes/)
- [Xero Accounting API overview](https://developer.xero.com/documentation/api/accounting/overview)
