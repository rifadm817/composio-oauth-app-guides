---
app: Pipedrive
website: https://developers.pipedrive.com/
---
# Pipedrive: OAuth app setup

You create a public app in the Developer Hub of a Pipedrive developer sandbox account. The app gives you a Client ID and a Client Secret for OAuth2. Pipedrive also offers a personal API token, which needs no app. The source names both methods.

## Before you start

- A Pipedrive developer sandbox account. The sandbox account has the Developer Hub.

## Steps

1. Select your profile name in the upper right corner.
2. Find the company name of your sandbox account and select **Developer Hub**.
3. Select **Create an app**.
4. Select **Create public app**. The **Basic info** tab opens.
5. Enter an **App name**.
6. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Add it as the app's **Callback URL**.
7. Select **Save**. The **OAuth & access scopes** tab opens.
8. Turn on the scopes your app needs (see below).
9. Copy the **Client ID** and the **Client Secret**.

## Scopes and settings

Scopes are set per object, as read only or full access:

```
activities:read    activities:full
deals:read         deals:full
leads:read         leads:full
contacts:read      contacts:full
products:read      products:full
webhooks:full
```

- **Contacts**: covers persons and organizations.
- **Files and notes**: their scope depends on the object they belong to. Files relate to deals, activities or contacts. Notes relate to deals or contacts. Use the scope of that object.
- **Custom API calls**: add the scopes for each call you make.
- **Webhooks**: the source says a webhook-based app needs `webhooks:full`.
- **Personal API token (not OAuth)**: in **Personal Preferences** > **API**, copy **Your personal API token**. If you have several companies, select the right company first.

## Common problems

- **No Developer Hub in the account menu**: sign up for a developer sandbox account first.

## Not covered

- Review or approval time for a public app: not stated in the source.
- Admin scope for webhooks: the source's scope section names `webhooks:full`, but its automatic-registration section says webhooks need `admin`. The source does not settle which one applies. Check in Pipedrive.
- Marketplace listing: not stated in the source.

## Links

- [Pipedrive developer sandbox](https://developers.pipedrive.com/)
- [Registering a public app](https://pipedrive.readme.io/docs/marketplace-registering-the-app)
- [Scopes and permissions explanations](https://pipedrive.readme.io/docs/marketplace-scopes-and-permissions-explanations)
- [How to find the API token](https://pipedrive.readme.io/docs/how-to-find-the-api-token)
- [Pipedrive developer documentation](https://pipedrive.readme.io/docs/getting-started)
