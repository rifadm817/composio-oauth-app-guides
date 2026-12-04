---
app: Jira
website: https://developer.atlassian.com/console/myapps/
---
# Jira: OAuth app setup

You create an OAuth 2.0 (3LO) integration in the Atlassian Developer Console for Jira Software Cloud. It gives you a Client ID and a Secret. Jira Software Cloud also accepts an API token, and Jira Software Server uses an account email and password. This guide covers OAuth2.

## Before you start

- An Atlassian account with access to a Jira Software Cloud site.
- Access to the Atlassian Developer Console.
- The Site URL of your Jira site, for example `https://example.atlassian.net`.

## Steps

1. Open the Atlassian Developer Console and select **Create** > **OAuth 2.0 integration**.
2. Enter a **Name** for your app, agree to the terms, and select **Create**.
3. Select **Authorization** in the left sidebar.
4. Next to **OAuth 2.0 (3LO)**, select **Add**.
5. Copy your app's redirect URL (the callback URL of your app or of your integration platform).
6. Paste it into the **Callback URL** field and select **Save changes**.
7. Select **Permissions** in the left sidebar, then select **Add** next to **Jira API**.
8. Select **Configure** next to **Jira API**, then **Edit Scopes**. Enable the scopes listed below and save.
9. Select **Settings** in the left sidebar.
10. Copy the **Client ID** and enter it in your app's settings.
11. Copy the **Secret** and enter it in your app's settings as the Client Secret.
12. Enter your **Site URL** in your app's settings.
13. Start the connection from your app and follow Atlassian's prompts to authorize the app.

## Scopes and settings

Enable at least these scopes on the app:

```
read:jira-user
read:jira-work
write:jira-work
manage:jira-webhook
```

- Every scope your app requests must be enabled on the app. Atlassian rejects the authorization request otherwise.
- `offline_access`: your app also requests it. Atlassian grants it automatically. It is needed to refresh tokens, so the connection keeps working.
- `manage:jira-configuration`: needed for creating and deleting users. It is not in the default set. Enable it on the app, add it to your app's scope list, and reconnect. All other Jira operations work with the default scopes.
- API token (Jira Software Cloud, not OAuth): create one under **Security > API tokens** in your Atlassian profile, then use it with your account email and site domain.
- Server (not OAuth): an account email, the account password, and the domain.

## Common problems

- Authorization fails with a scope error: the app requests a scope that is not enabled. Enable every listed scope in the Developer Console, then reconnect.
- Creating or deleting users fails: the `manage:jira-configuration` scope is missing. Enable it and reconnect.
- A new API token does not work: wait up to a minute and retry.

## Not covered

- Review or approval time: not stated in the source.
- Redirect URL rules, such as localhost: not stated in the source.

## Links

- [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)
- [OAuth 2.0 (3LO) apps](https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/)
- [Manage API tokens for your Atlassian account](https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/)
