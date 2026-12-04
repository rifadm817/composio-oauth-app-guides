---
app: Shopify
website: https://partners.shopify.com/
---
# Shopify: OAuth app setup

Create a public app in the Shopify Partner dashboard. It gives you a client ID and a client secret for OAuth2. Shopify also offers custom app access tokens for a single store. API keys are deprecated.

## Before you start

- A Shopify partner account. OAuth2 apps must be created from a partner account.
- A store where you can install the app for testing.

## Steps

1. Open the Shopify Partner dashboard and select **Apps** in the left navigation.
2. Select **Create app**.
3. Under **Use Shopify Partners**, enter an **App name**.
4. Select **Create app**.
5. Open the app details. Copy the **Client ID** and the **Client Secret**.
6. Select **Configuration** in the left menu.
7. In the **URLs** section, paste your app's redirect URL (the callback URL of your app or of your integration platform) into **Allowed redirection URL(s)**.
8. In the **URLs** section, enter an **App URL**. Its host must match the host of the allowed redirection URL, such as your base URL.
9. Select **Save and release**.
10. Select **Overview**. Install the app on a store to test it, or select **Choose distribution** to publish it.
11. Use the **Shop Subdomain** of the store where the app is installed. It is the part in `https://<subdomain>.myshopify.com`.

## Scopes and settings

- Admin API access scopes: select the scopes your app needs. Some depend on others. For example, `read_orders` also requires `read_products`.
- Access token (non-OAuth, single store): create a custom app under **Settings** > **Apps and sales channels** > **Develop apps**, install it, then copy the **Admin API Access Token** from its API credentials.
- API key: deprecated. Shopify no longer generates keys with passwords. Use the access token instead.

## Common problems

- "Couldn't connect with these settings" or "Forbidden" warning when testing: a scope dependency is missing. Review the scopes assigned to the app.
- No **Create a custom app** option (access token route): custom app development is off for the store. An owner, or a user with the **Enable app development** permission, selects **Allow custom app development** under **Develop apps**.

## Not covered

- Review or approval time for a public app: not stated in the source.
- Which Admin API scopes your app needs: depends on what it does. Not stated in the source.

## Links

- [Shopify authentication documentation](https://shopify.dev/docs/apps/auth)
- [Shopify API access scopes](https://shopify.dev/docs/api/usage/access-scopes)
- [Shopify app build documentation](https://shopify.dev/docs/apps/build)
- [Creating a custom app](https://help.shopify.com/en/manual/apps/app-types/custom-apps)
- [Generate access tokens for custom apps](https://shopify.dev/docs/apps/build/authentication-authorization/access-token-types/generate-app-access-tokens-admin)
