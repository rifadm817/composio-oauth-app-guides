---
app: Supabase
website: https://supabase.com/dashboard
---
# Supabase: OAuth app setup

You publish an OAuth app in your Supabase organization settings. The app gives you a Client ID and a Client Secret for the OAuth2 flow. Supabase also offers API keys (secret keys) for direct project access, which need no app. One line on those is included below.

## Before you start

- A Supabase account with the **Owner** or **Administrator** role for the organization. Supabase requires one of these roles to publish an OAuth app.
- The Supabase Data API enabled on each project your app uses.
- The **Owner** or **Administrator** role for each project you connect.

## Steps

1. In the Supabase dashboard, select your organization and go to **Organization Settings**, then **OAuth Apps**.
2. Select **Publish OAuth app**.
3. Enter an **Application name** and a **Website URL**.
4. Under **Authorization callback URLs**, enter your app's redirect URL (the callback URL of your app or of your integration platform).
5. Set the application permissions. See the table below.
6. Select **Confirm**.
7. Copy the **Client ID** and the **Client Secret**. Supabase shows the client secret only once, so store it now.
8. Start the authorization flow in your app and authorize your Supabase organization.

## Scopes and settings

Set each scope to the level in the column that matches your use. Leave any scope not in the table at **No access**.

| Scope | Basic | With MCP tools |
| --- | --- | --- |
| Analytics | No access | Read-only |
| Database | No access | Read and write |
| Edge Functions | No access | Read and write |
| Environment | No access | Read and write |
| Organizations | No access | Read-only |
| Projects | Read-only | Read and write |
| Secrets | Read and write | Read and write |
| Storage | No access | Read and write |

The **With MCP tools** column adds permissions that Supabase MCP tools need. Basic use does not need them.

If you change the permissions later, reconnect your app so the new permissions apply.

## Common problems

- Permission changes do not take effect: reconnect the app after changing the OAuth app permissions.

## Not covered

- Review or approval time: not stated in the source.
- How to create a Data API secret key for your own app: the source describes a key that the platform creates, not the steps to make one yourself.

## Links

- [Supabase dashboard](https://supabase.com/dashboard)
- [Supabase Data API](https://supabase.com/docs/guides/api)
- [Supabase access control](https://supabase.com/docs/guides/platform/access-control)
- [Build a Supabase OAuth integration](https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration)
- [Supabase OAuth scopes](https://supabase.com/docs/guides/integrations/build-a-supabase-oauth-integration/oauth-scopes)
- [Understanding API keys](https://supabase.com/docs/guides/getting-started/api-keys)
