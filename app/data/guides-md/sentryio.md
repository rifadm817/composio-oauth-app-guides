---
app: Sentry.io
website: https://docs.sentry.io/organization/integrations/integration-platform/
---
# Sentry.io: OAuth app setup

You create a public integration in Sentry. It gives you a Client ID and a Client Secret, and it takes an authorized redirect URI. Sentry supports OAuth2 and API tokens. This guide covers OAuth2.

## Before you start

- A Sentry.io account.

## Steps

1. Create a public integration in Sentry, following the Public integrations documentation linked below.
2. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and add it as an **Authorized Redirect URI**.
3. Copy the **Client ID** and enter it in your app's settings.
4. Copy the **Client Secret** and enter it in your app's settings.
5. Start the authorization from your app.

## Scopes and settings

- Authorized Redirect URI: your app's redirect URL.
- Scopes: not stated in the source.
- API token (not OAuth): generate a **User Auth Token** under **Account > Settings > User Auth Tokens**.
- Self-hosted Sentry (not OAuth): use a server API token and the URL of your self-hosted instance.

## Common problems

None stated in the source.

## Not covered

- Review or approval time for public integrations: not stated in the source.
- Scopes the integration needs: not stated in the source.
- Token expiry and refresh: not stated in the source.

## Links

- [Sentry API documentation](https://docs.sentry.io/api/)
- [Creating an integration](https://docs.sentry.io/organization/integrations/integration-platform/#creating-an-integration)
- [Public integrations](https://docs.sentry.io/organization/integrations/integration-platform/public-integration/)
- [User Auth Tokens](https://docs.sentry.io/account/auth-tokens/#user-auth-tokens)
