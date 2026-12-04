---
app: WordPress
website: https://developer.wordpress.com/apps/
---
# WordPress: OAuth app setup

You create a developer application on WordPress.com, add your redirect URL, and copy its client ID and client secret for OAuth2. OAuth2 works only with WordPress.com-hosted sites. The source also lists basic auth with an application password, a non-OAuth option described below.

## Before you start

- A WordPress.com account with access to the developer portal at https://developer.wordpress.com/apps/.
- Your WordPress.com site: a `.wordpress.com` subdomain or a custom domain.

## Steps

1. Open https://developer.wordpress.com/apps/ and select **Create New Application**.
2. Enter a **Name** for your application.
3. Paste your app's redirect URL (the callback URL of your app or of your integration platform) into the **Redirect URLs** field.
4. Fill in the **Description**, **Website URL** and other fields as needed.
5. Select **Create**.
6. Open the application you created and copy the **Client ID** and **Client Secret**.
7. In your OAuth client, enter the client ID, the client secret, and your WordPress.com site identifier, such as `myblog.wordpress.com`.

## Scopes and settings

- Site identifier: your `.wordpress.com` subdomain or your custom domain, for example `myblog.com`.
- Redirect URLs: the redirect URL your client sends must be listed in the application.
- Scopes: not stated in the source.
- Basic auth (non-OAuth): the WordPress username and an application password. Turn on Two-Step Authentication in your WordPress profile, then create the password under **Security** > **Two-Step Authentication** > **Application passwords**.

## Common problems

- OAuth2 fails on a self-hosted WordPress site: OAuth2 works only with WordPress.com-hosted sites. Use basic auth for self-hosted WordPress.

## Not covered

- Review or approval time: not stated in the source.
- Scopes: not stated in the source.
- The WordPress API calls your app makes: see the API documentation below.

## Links

- [WordPress.com developer applications](https://developer.wordpress.com/apps/)
- [WordPress.com OAuth2 authentication](https://developer.wordpress.com/docs/oauth2/)
- [WordPress.com API documentation](https://developer.wordpress.com/docs/api/)
- [Enable two-step authentication](https://wordpress.com/support/security/two-step-authentication/)
