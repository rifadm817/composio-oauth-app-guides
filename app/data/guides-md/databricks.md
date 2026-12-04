---
app: Databricks
website: https://accounts.cloud.databricks.com/
---
# Databricks: OAuth app setup

Create a custom OAuth app connection in the Databricks account console. It gives you a client ID and a client secret. Each user then signs in with their own Databricks account, and requests run with that user's permissions. Databricks also offers a service principal (machine to machine) flow and personal access tokens.

## Before you start

- A Databricks workspace on AWS, Azure or GCP.
- A Databricks account admin, to create the connection in the account console. Free Edition has no account console access.
- The workspace entitlements and object permissions your operations need, such as **Workspace access**.

## Steps

1. Log in to the Databricks account console for your cloud: AWS, Azure or GCP. Select the **Settings** icon in the sidebar.
2. On the **App connections** tab, select **Add connection**.
3. Enter a name for the connection.
4. Add your app's redirect URL (the callback URL of your app or of your integration platform) as a redirect URL.
5. Select the access scopes. Select **All APIs** if your app calls Databricks REST APIs.
6. Turn on client secret generation. Your app is a confidential client, so it needs a secret.
7. Save the connection, then copy the **Client ID** and **Client Secret**. Databricks shows the secret only once.
8. In your app, start the authorization code flow for user login. Enter your workspace URL as the host, then sign in with your Databricks account.

## Scopes and settings

- `all-apis`: Databricks REST APIs.
- `ai-gateway`: AI Gateway services. The **All APIs** option does not cover it. Add it to the connection if your app calls AI Gateway services.
- `offline_access`: keeps the connection alive past one hour. Databricks allows it automatically.
- A CLI scope update replaces the whole list, so include every scope the app needs.
- Token lifetimes, set on the app connection: access token 60 minutes by default (renewed automatically). Refresh token 10080 minutes (7 days) by default, maximum 129600 minutes (90 days).

## Common problems

- `Scopes 'ai-gateway' are not assigned to the client` or `Invalid scope, required scopes: ai-gateway`: the connection lacks the `ai-gateway` scope. Add it, then each user must sign in again. Refreshing an old token does not add the scope.
- Refresh token expires: the user must sign in again before calls succeed. Set longer lifetimes for apps that run unattended.
- `invalid_client` with a service principal: the service principal exists only at account level. Assign it to the workspace with **Workspace access**.

## Not covered

- Review or approval time: not stated in the source.
- Service principal setup in full: create it in the account console, assign it to the workspace, then generate an OAuth secret (at most 730 days).

## Links

- [Databricks authentication documentation](https://docs.databricks.com/aws/en/dev-tools/auth/)
- [Enable or disable partner OAuth applications](https://docs.databricks.com/aws/en/integrations/enable-disable-oauth)
- [Update Custom OAuth App Integration (API)](https://docs.databricks.com/api/account/customappintegration/update)
- [Authorize service principal access with OAuth](https://docs.databricks.com/en/dev-tools/auth/oauth-m2m.html)
