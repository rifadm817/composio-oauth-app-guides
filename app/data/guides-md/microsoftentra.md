---
app: Microsoft Entra ID
website: https://aka.ms/appregistrations
---
# Microsoft Entra ID: OAuth app setup

Register an application with the Microsoft identity platform, then create a client secret for it. Entra ID supports OAuth2 for sign-in and Microsoft Graph access. You can use a certificate instead of a client secret.

## Before you start

- A Microsoft Entra ID account or subscription. Microsoft includes a free Entra ID plan with a Microsoft Azure account.
- If your account is managed by a company, an administrator must allow users to consent to apps that access company data for them.

## Steps

1. Open the Microsoft Application Registration Portal and select **Register an application**.
2. Enter a **Name** for your app.
3. Under **Supported account types**, select **Accounts in any organizational directory (Any Azure AD directory - Multi-tenant) and personal Microsoft accounts (for example, Skype, Xbox)**.
4. Under **Redirect URI (optional)**, select **Web** as the platform. Paste your app's redirect URL (the callback URL of your app or of your integration platform).
5. Select **Register**.
6. Copy the **Application (client) ID**. This is your client ID.
7. In the left navigation, select **Certificates & secrets**.
8. Under **Client secrets**, select **+ New client secret**. Enter a **Description** and select **Add**.
9. Copy the secret **Value** right away. Microsoft shows it only once. This is your client secret.

## Scopes and settings

- Base scopes: `openid` and `offline_access`.
- Add the Microsoft Graph delegated permissions your app needs under **API permissions** > **Add a permission** > **Microsoft Graph** > **Delegated permissions**.
- Cloud endpoint: use the one that matches your tenant. Global is the default for standard Microsoft 365 tenants. US Government is for Azure US Government (GCC) tenants. US Government DOD is for Department of Defense tenants. China is for Microsoft 365 operated by 21Vianet.
- Government cloud sign-in URLs: `https://login.microsoftonline.us/{tenant}/oauth2/v2.0/authorize` and `https://login.microsoftonline.us/{tenant}/oauth2/v2.0/token`. Replace `{tenant}` with your tenant ID, or use `common` for multi-tenant apps.
- Certificate instead of a client secret: `private_key_jwt`, with a private key and certificate.

## Common problems

- "Admin approval required" screen: organization-wide consent has not been granted. An admin signs in and grants consent. Or an admin grants it in Microsoft Entra: **Enterprise applications** > your app > **Security** > **Permissions** > **Grant admin consent for [your organization]**.

## Not covered

- Review or approval time: not stated in the source.
- Exact Graph permissions for each Microsoft service: set by what your app calls. Check Microsoft's permissions reference (linked below).
- Setting up one app for a whole organization with pre-filled credentials: not covered here.

## Links

- [Register an application with the Microsoft identity platform](https://learn.microsoft.com/en-us/graph/auth-register-app-v2)
- [Microsoft authentication and authorization basics](https://learn.microsoft.com/en-us/graph/auth/auth-concepts)
- [Grant admin consent](https://learn.microsoft.com/en-us/entra/identity/enterprise-apps/grant-admin-consent)
- [OpenID Connect scopes](https://learn.microsoft.com/en-us/entra/identity-platform/scopes-oidc)
- [Microsoft Graph permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference)
- [Microsoft Entra ID documentation](https://www.microsoft.com/en-us/security/business/identity-access/azure-active-directory)
