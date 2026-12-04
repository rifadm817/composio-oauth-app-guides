---
app: HubSpot
website: https://developers.hubspot.com/
---
# HubSpot: OAuth app setup

You create a public app in your HubSpot developer account. The app's Auth tab gives you an App ID, a Client ID and a Client Secret for OAuth2. HubSpot recommends a service key over other non-OAuth methods, and the source says the regular API key method is deprecated.

## Before you start

- A HubSpot developer account at developers.hubspot.com.

## Steps

1. Log in to your HubSpot app developer account.
2. Select **Apps** from the main navigation bar, then select **Create app**.
3. On the **App Info** tab, enter an **App name**, a **Description** and a **Logo**. Add support contact details if you want. Anyone who sees the app sees these.
4. Open the **Auth** tab.
5. Copy the **App ID**, the **Client ID** and the **Client Secret**.
6. In the **Scopes** section, select **Add new scope** and add each scope listed below.
7. Select **Update**.
8. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Enter it as the **Redirect URL**.
9. Select **Create app**.

## Scopes and settings

Starting set for a CRM app:

```
oauth
forms
tickets
crm.objects.companies.read
crm.objects.companies.write
crm.schemas.companies.read
crm.objects.contacts.read
crm.objects.contacts.write
crm.schemas.contacts.read
crm.objects.deals.read
crm.objects.deals.write
crm.schemas.deals.read
crm.objects.owners.read
crm.lists.write
```

For an app that only receives HubSpot webhooks, the source names this read-only set:

```
oauth
crm.objects.companies.read
crm.schemas.companies.read
crm.objects.contacts.read
crm.schemas.contacts.read
crm.objects.deals.read
crm.schemas.deals.read
```

- **Service key (not OAuth, recommended)**: in HubSpot, go to **Development** > **Keys** > **Service Keys**, create a key with the scopes you need, then copy the key. HubSpot marks service keys as public beta.

## Common problems

- Regular API key stops working or is rejected: HubSpot deprecated it. Use a service key instead.
- UI-based private app tokens: HubSpot moved them to legacy status and recommends a service key.

## Not covered

- Review or approval time: not stated in the source.
- Marketplace listing rules for a public app: not stated in the source.

## Links

- [HubSpot developer account](https://developers.hubspot.com/)
- [HubSpot Public Apps](https://developers.hubspot.com/docs/apps/legacy-apps/public-apps/overview)
- [HubSpot Working with OAuth](https://developers.hubspot.com/docs/apps/legacy-apps/authentication/working-with-oauth)
- [HubSpot Service Keys](https://developers.hubspot.com/docs/apps/developer-platform/build-apps/authentication/account-service-keys)
- [HubSpot API overview](https://developers.hubspot.com/docs/api/overview)
