---
app: Atlassian
website: https://developer.atlassian.com/console/myapps/
---
# Atlassian: OAuth app setup

Create an OAuth 2.0 (3LO) integration in the Atlassian Developer Console. It gives your app a client ID and a client secret. Users approve your app against an Atlassian Cloud site. Atlassian supports OAuth2 for its cloud products, such as Jira and Confluence.

## Before you start

- An Atlassian Cloud site for the product you want to reach, such as Jira or Confluence.
- Access to the Atlassian Developer Console.

## Steps

1. Open the Atlassian Developer Console and select **Create** > **OAuth 2.0 integration**.
2. Enter a **Name** for your app, agree to the terms, then select **Create**.
3. Select **Authorization** in the left sidebar.
4. Next to **OAuth 2.0 (3LO)**, select **Add**.
5. Paste your app's redirect URL (the callback URL of your app or of your integration platform) into the **Callback URL** field.
6. Select **Save changes**.
7. Select **Permissions** in the left sidebar. Select **Add** next to the API of each product you want to access, such as **Jira API** or **Confluence API**.
8. Select **Configure** next to each API, select **Edit Scopes**, and enable the scopes you plan to request.
9. Select **Settings** in the left sidebar.
10. Copy the **Client ID**.
11. Copy the **Secret**. This is your client secret.
12. In your authorization request, send the scopes as a space-separated list. For example: `read:jira-work read:page:confluence offline_access`.
13. Start the authorization flow from your app. The user signs in and grants access.

## Scopes and settings

- Every scope your app requests must also be enabled on the app, under **Permissions** > **Edit Scopes**. Atlassian rejects the request otherwise.
- `offline_access` is granted automatically when requested. It needs no extra setting on the app. It lets your app refresh tokens, so the connection keeps working without a new sign-in.

## Common problems

- Authorization request rejected: a requested scope is not enabled on the app. Enable it under **Permissions** > **Edit Scopes**, then request again.

## Not covered

- Review or approval time: not stated in the source.
- Which product APIs your app needs beyond Jira and Confluence: not stated in the source.
- Token exchange and refresh code: not stated in the source.

## Links

- [OAuth 2.0 (3LO) apps](https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/)
- [Jira scopes for OAuth 2.0 (3LO) and Forge apps](https://developer.atlassian.com/cloud/jira/platform/scopes-for-oauth-2-3LO-and-forge-apps/)
- [Confluence scopes for OAuth 2.0 (3LO) and Forge apps](https://developer.atlassian.com/cloud/confluence/scopes-for-oauth-2-3LO-and-forge-apps/)
- [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)
