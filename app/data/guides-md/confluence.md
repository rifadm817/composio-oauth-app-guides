---
app: Confluence
website: https://developer.atlassian.com/console/myapps/
---
# Confluence: OAuth app setup

You create an OAuth 2.0 (3LO) integration in the Atlassian Developer Console. The console gives you a Client ID and a Client Secret for a Confluence Cloud site. The source names OAuth2 as the only supported method.

## Before you start

- A Confluence Cloud site.
- Access to the Atlassian Developer Console.

## Steps

1. Open the Atlassian Developer Console and select **Create** > **OAuth 2.0 integration**.
2. Enter a **Name** for your app, agree to the terms, and select **Create**.
3. Select **Authorization** in the left sidebar.
4. Next to **OAuth 2.0 (3LO)**, select **Add**.
5. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Paste it into the **Callback URL** field.
6. Select **Save changes**.
7. Select **Permissions** in the left sidebar, then select **Add** next to **Confluence API**.
8. Select **Configure** next to **Confluence API**, then **Edit Scopes**. Enable the scopes listed below and save.
9. Select **Settings** in the left sidebar.
10. Copy the **Client ID**.
11. Copy the **Secret** and use it as the Client Secret.
12. Run the OAuth2 flow from your client and approve access.

## Scopes and settings

Enable these granular scopes on the app:

```
read:page:confluence
write:page:confluence
read:hierarchical-content:confluence
read:space:confluence
read:attachment:confluence
read:comment:confluence
read:label:confluence
read:content-details:confluence
write:attachment:confluence
delete:attachment:confluence
write:comment:confluence
delete:comment:confluence
write:label:confluence
delete:page:confluence
```

- Atlassian rejects an authorization request that asks for a scope the app has not enabled. Enable every scope your client requests.
- Request `offline_access` as well. Atlassian grants it on request. It lets the app refresh tokens without a new sign-in.
- The app does not store a site. Each call names the site, or uses the only site the connection can reach.

## Common problems

- Authorization request fails: a requested scope is not enabled on the app. Enable it in the console, then try again.
- You change the scope list in your client: enable each new scope on the app as well.

## Not covered

- Review or approval time: not stated in the source.
- Rate limits and API plan limits: not stated in the source.

## Links

- [OAuth 2.0 (3LO) apps](https://developer.atlassian.com/cloud/jira/platform/oauth-2-3lo-apps/)
- [Confluence scopes for OAuth 2.0 (3LO) and Forge apps](https://developer.atlassian.com/cloud/confluence/scopes-for-oauth-2-3LO-and-forge-apps/)
- [Atlassian Developer Console](https://developer.atlassian.com/console/myapps/)
