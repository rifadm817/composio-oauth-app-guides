---
app: Microsoft Entra Service Principal
website: https://entra.microsoft.com/
---
# Microsoft Entra Service Principal: OAuth app setup

You register an app in the Microsoft Entra admin center, grant it Microsoft Graph application permissions with admin consent, and add a client secret or certificate. The app signs in as itself, using the OAuth2 client credentials grant. No user signs in.

## Before you start

- A Microsoft 365 organization tenant. Personal Microsoft accounts don't support application permissions.
- An administrator who can create app registrations and grant admin consent, or who can grant consent for you.

## Steps

1. Open the Microsoft Entra admin center (https://entra.microsoft.com/) and go to **Entra ID > App registrations**.
2. Select **New registration**. Enter a **Name** and choose **Accounts in this organizational directory only**.
3. Select **Register**. You don't need a redirect URI.
4. On the **Overview** page, copy the **Application (client) ID** and the **Directory (tenant) ID**.
5. Go to **API permissions > Add a permission > Microsoft Graph > Application permissions**. Do not choose Delegated permissions.
6. Add the permissions for the services you use (see below), then select **Add permissions**.
7. On **API permissions**, select **Grant admin consent for <your-tenant>**. Check that every permission shows **Granted**.
8. Go to **Certificates & secrets > Client secrets > New client secret**. Enter a **Description**, choose an expiry, and select **Add**.
9. Copy the secret's **Value** at once. Microsoft shows it only once.

## Scopes and settings

- Tenant ID: the directory GUID or a verified domain such as `contoso.onmicrosoft.com`.
- Microsoft Graph base URL: `https://graph.microsoft.com` for standard tenants. Sovereign clouds: `https://graph.microsoft.us` (US Government), `https://dod-graph.microsoft.us` (US Government DoD), `https://microsoftgraph.chinacloudapi.cn` (China).
- Permissions by service (application permissions):
  - OneDrive: `Files.ReadWrite.All` (`Files.Read.All` for read-only)
  - Outlook: `Mail.ReadWrite`, `Mail.Send`, `Calendars.ReadWrite`, `Contacts.ReadWrite`, `MailboxSettings.Read`
  - SharePoint: `Sites.Read.All` or `Sites.ReadWrite.All`, or `Sites.Selected` with a per-site grant
  - Teams: `Team.ReadBasic.All` plus one permission per operation
  - To Do: `Tasks.ReadWrite.All`
- Per-site grant for `Sites.Selected`: `POST https://graph.microsoft.com/v1.0/sites/<site-id>/permissions` with `"roles": ["read"]` or `["write"]`, sent by an administrator.
- Certificate: upload it under **Certificates & secrets**.

## Common problems

- Every call fails with a permissions error (for example HTTP 403 `Authorization_RequestDenied`): an application permission is missing, or admin consent was not granted.
- A connection test can pass while calls fail. The missing permission shows when a call runs.
- `AADSTS7000215`, `AADSTS7000222` or `AADSTS700027`: the secret is wrong or expired, or the certificate does not match. Check the secret's Value and expiry.
- "tenant ID is not a valid GUID or domain": enter the GUID or the domain, not a URL.
- Changes don't take effect: tokens are cached. Retest after consent or secret rotation.

## Not covered

- Operations that only signed-in users have, such as drive search and Teams chats: not available.
- Teams online meetings: need an application access policy (Teams PowerShell).
- Review time: not stated in the source.

## Links

- [Get access without a user](https://learn.microsoft.com/en-us/graph/auth-v2-service)
- [Microsoft Graph permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference)
