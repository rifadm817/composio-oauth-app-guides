---
app: Microsoft Work IQ
website: https://aka.ms/appregistrations
---
# Microsoft Work IQ: OAuth app setup

You register a Microsoft Entra app, grant it Work IQ delegated permissions with admin consent, and use its client ID and client secret (or a certificate) in OAuth2. OAuth2 is the only method the source lists.

## Before you start

- A Microsoft 365 work or school account. Personal Microsoft accounts cannot use Work IQ.
- A Microsoft administrator who has enabled Work IQ in your organization. See the Enable Work IQ page linked below.
- Admin consent for each Work IQ permission your app uses.

## Steps

1. Open the Microsoft Application Registration Portal at https://aka.ms/appregistrations and select **New registration**.
2. Enter a **Name** for your app.
3. Under **Supported account types**, select **Accounts in any organizational directory** for a multi-tenant app, or **Accounts in this organizational directory only** for a single-tenant app. Do not include personal Microsoft accounts.
4. Under **Redirect URI**, select **Web** and paste your app's redirect URL (the callback URL of your app or of your integration platform).
5. Select **Register**.
6. Copy the **Application (client) ID**.
7. Go to **API permissions** > **Add a permission** > **APIs my organization uses**. Search for **Work IQ** and select **Delegated permissions**.
8. Select the permissions for the access level you want (see below).
9. Select **Add permissions**.
10. Select **Grant admin consent** for your tenant. Each Work IQ permission needs it.
11. Create a client secret, or register a certificate, and copy the secret value.

## Scopes and settings

- Tenant ID: your Microsoft Entra tenant ID (a GUID) or a verified domain such as `contoso.onmicrosoft.com`. Find it in the Microsoft Entra admin center under **Overview**. Use `organizations` for a multi-tenant app registration.
- Access level, and the permissions to add for it:
  - Agent Only: `WorkIQAgent.Ask`. Asks Work IQ agents questions.
  - Agent Plus Direct Read: `WorkIQAgent.Ask` and `WorkIQ.Read`. Also reads Microsoft 365 data directly.
  - Agent Plus Direct Changes: `WorkIQAgent.Ask` and `WorkIQ.Act`. Also reads and changes Microsoft 365 data directly.
- Also request `offline_access` so the app can refresh its token.
- Microsoft documents `WorkIQAgent.Ask` as read and write access to the Microsoft 365 resources an agent can reach. Do not treat asking an agent as read-only.

## Common problems

- Work IQ missing from **APIs my organization uses**: the Work IQ service principal may not exist in your tenant yet. Enable Work IQ first (see the link below).
- Sign-in fails with `AADSTS65001`: a permission for your access level has no admin consent. Add it and grant admin consent, or choose a lower access level.

## Not covered

- Review or approval time: not stated in the source.
- The exact screens for creating a client secret or certificate: not restated in the source.
- The MCP endpoint address: not stated in the source.

## Links

- [Work IQ MCP overview](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/mcp/overview)
- [Work IQ API permissions](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/permissions)
- [Enable Work IQ](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/work-iq/enable-work-iq)
- [Microsoft Application Registration Portal](https://aka.ms/appregistrations)
