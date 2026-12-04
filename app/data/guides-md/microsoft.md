---
app: Microsoft
website: https://aka.ms/appregistrations
---
# Microsoft: OAuth app setup

You register an app in the Microsoft Identity Platform (Microsoft Entra app registration), add a client secret or a certificate, and use the client ID in OAuth2 for Microsoft 365 services such as Outlook, OneDrive, SharePoint, Excel, Teams and To Do. OAuth2 is the only method the source lists.

## Before you start

- A Microsoft Azure account. Create one at https://azure.microsoft.com/.
- A user account with access to the Microsoft service you want to use.
- If a corporate Microsoft Entra account manages that user, an administrator must allow users to consent to apps.

## Steps

1. Open the Microsoft Application Registration Portal at https://aka.ms/appregistrations.
2. Select **Register an application**.
3. Enter a **Name** for your app.
4. Under **Supported account types**, select **Accounts in any organizational directory (Any Azure AD directory - Multi-tenant) and personal Microsoft accounts (for example, Skype, Xbox)**.
5. Under **Redirect URI (optional)**, paste your app's redirect URL (the callback URL of your app or of your integration platform). Then select **Select a platform** > **Web**.
6. Select **Register**.
7. Copy the **Application (client) ID**.
8. On your app's page, select **Certificates & secrets** in the left navigation.
9. In **Client secrets**, select **+ New client secret**. Enter a **Description** and select **Add**.
10. Copy the **Secret** from the **Value** column.

## Scopes and settings

- Scopes: enter a space-separated list. Include `openid offline_access` so the app can refresh its token. For example, a SharePoint app can use `openid offline_access Sites.ReadWrite.All`.
- Cloud environment: choose the Microsoft Graph endpoint that matches your tenant. Options are Global (standard Microsoft 365), US Government (GCC), US Government DOD, and China (21Vianet).
- Government tenants also need the government authorization and token URLs, for example `https://login.microsoftonline.us/{tenant}/oauth2/v2.0/authorize`. Replace `{tenant}` with your tenant ID, or use `common` for a multi-tenant app.
- Certificate instead of a client secret: the private key must be RSA. To create a self-signed pair:

```
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout private-key.pem \
  -out certificate.pem \
  -days 365 \
  -subj "/CN=my-app-cert"
```

  Upload `certificate.pem` (the public part) under **Certificates & secrets** > **Certificates**. Keep `private-key.pem` private.

## Common problems

- Sign-in stops at **Need admin approval** or **Approval required** with error `AADSTS65004`: a tenant administrator must approve the permissions first. Ask a Global Administrator or Privileged Role Administrator to consent on behalf of the organization.
- 403 errors after you add a scope: users who signed in earlier keep their old token. They must sign in again.

## Not covered

- Review or approval time: not stated in the source, beyond the admin approval steps above.
- Per-service settings (Dynamics domain and region, SharePoint subdomain, Outlook shared inbox): not covered here.
- Teams Trigger event scopes: not covered here.

## Links

- [Microsoft Application Registration Portal](https://aka.ms/appregistrations)
- [Register an application with the Microsoft Identity Platform](https://learn.microsoft.com/en-us/graph/auth-register-app-v2)
- [Add credentials](https://learn.microsoft.com/en-us/graph/auth-register-app-v2#add-credentials)
- [Scopes and permissions in the Microsoft identity platform](https://learn.microsoft.com/en-us/entra/identity-platform/scopes-oidc)
- [Grant admin consent](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent)
- [Admin consent workflow](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/admin-consent-workflow-overview)
