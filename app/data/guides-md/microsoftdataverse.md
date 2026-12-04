---
app: Microsoft Dataverse
website: https://entra.microsoft.com/
---
# Microsoft Dataverse: OAuth app setup

You register an app in Microsoft Entra ID and point it at your Dataverse environment. Dataverse OAuth2 has two grant types: Authorization Code, which acts as a signed-in user, and Client Credentials, which acts as the app alone. The steps below use a client secret.

## Before you start

- A Dataverse environment and its URL, such as `https://contoso.crm.dynamics.com`.
- A Microsoft Entra ID app registration, or permission to create one.
- For Authorization Code: API consent rights, or an administrator who can grant consent, and a user with a suitable security role.
- For Client Credentials: an administrator to create an application user.

## Steps

1. Open the Microsoft Entra admin center at https://entra.microsoft.com/. Go to **App registrations**, then **New registration**.
2. Enter a name, and select **Accounts in this organizational directory only** for access within one tenant.
3. For Authorization Code, copy your app's redirect URL (the callback URL of your app or of your integration platform) and add it under **Redirect URI** with the type **Web**. For Client Credentials, leave it empty.
4. Select **Register**. On the **Overview** page, copy the **Application (client) ID** and the **Directory (tenant) ID**.
5. Go to **Certificates & secrets**, then **Client secrets**. Select **New client secret**, and copy its **Value**, not its Secret ID. Microsoft shows it only once.
6. For Authorization Code, go to **API permissions**, then **Add a permission**, then **Dynamics CRM**, then **Delegated permissions**. Select **user_impersonation**.
7. For Client Credentials, in the Power Platform admin center, go to your environment's **Settings**, then **Users + permissions**, then **Application users**. Add your app by its application ID and assign security roles.

## Scopes and settings

- **Environment URL**: the HTTPS base URL only. Do not add `/api/data/v9.2` or a table name.
- **Tenant ID**: the directory (tenant) ID. Client Credentials needs the tenant GUID, not `common`.
- **Scope**: `<environment-url>/.default offline_access` for Authorization Code, or `<environment-url>/.default` for Client Credentials.
- **Login host** by national cloud: Global `https://login.microsoftonline.com`, US Government `https://login.microsoftonline.us`, China (21Vianet) `https://login.partner.microsoftonline.cn`.

## Common problems

- **Redirect URI mismatch**: register the exact redirect URL with the type **Web**. The Dataverse URL is not the redirect URL.
- **Admin approval required**: an Entra administrator grants the delegated permission. Consent alone does not give row access; the user still needs a security role.
- **Token request fails**: use the client secret's Value, not its ID. Use the tenant GUID, not `common`, for Client Credentials. Check that the national cloud matches the environment.
- **Access error**: an active application user with the same application ID must exist in the same environment. A token alone does not prove access; test with a GET to `/api/data/v9.2/WhoAmI` on your environment URL.

## Not covered

- Review or approval time: not stated in the source.
- Certificate setup steps: not stated in the source.

## Links

- [Register an app for Dataverse](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/walkthrough-register-app-azure-active-directory)
- [Use OAuth with Dataverse](https://learn.microsoft.com/en-us/power-apps/developer/data-platform/authenticate-oauth)
- [Manage Dataverse application users](https://learn.microsoft.com/en-us/power-platform/admin/manage-application-users)
