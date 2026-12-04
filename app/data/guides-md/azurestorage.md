---
app: Azure Storage
website: https://aka.ms/appregistrations
---
# Azure Storage: OAuth app setup

You register an app in the Microsoft Application Registration Portal, add a client secret, and use the client ID and secret in OAuth2. Azure Storage also accepts a shared account key, a non-OAuth option described below.

## Before you start

- A Microsoft Azure subscription. Create one at https://azure.microsoft.com.
- An Azure storage account for the app to use. Create one by following the Azure documentation linked below.

## Steps

1. Open the Microsoft Application Registration Portal at https://aka.ms/appregistrations.
2. Select **Register an application**.
3. Enter a **Name** for your app.
4. Under **Supported account types**, select **Accounts in any organizational directory (Any Azure AD directory - Multi-tenant) and personal Microsoft accounts (for example, Skype, Xbox)**.
5. Under **Register an application**, paste your app's redirect URL into the **Redirect URI (optional)** field. Then select **Select a platform** > **Web**.
6. Select **Register**.
7. Copy the **Application (client) ID**. This is your client ID.
8. On your app's page, select **Certificates & secrets** in the left navigation.
9. In **Client secrets**, select **+ New client secret**. Enter a **Description** and select **Add**.
10. Copy the **Secret** from the **Value** column. This is your client secret.

## Scopes and settings

- Redirect URL: your app's redirect URL (the callback URL of your app or of your integration platform). Enter it exactly as your platform shows it.
- Certificate instead of a client secret: the app can sign in with a certificate. The private key must be RSA. To create a self-signed pair:

```
openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout private-key.pem \
  -out certificate.pem \
  -days 365 \
  -subj "/CN=my-app-cert"
```

  Upload `certificate.pem` (the public part) under **Certificates & secrets** > **Certificates**. Keep `private-key.pem` private.
- Shared key (non-OAuth): you need the storage account name and one of its two account keys, found under **Security + networking** > **Access keys**.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes for Azure Storage API access: not stated in the source.
- Creating the storage account itself: see the Azure documentation below.

## Links

- [Microsoft Application Registration Portal](https://aka.ms/appregistrations)
- [Register an application with the Microsoft Identity Platform](https://learn.microsoft.com/en-us/graph/auth-register-app-v2)
- [Add credentials](https://learn.microsoft.com/en-us/graph/auth-register-app-v2#add-credentials)
- [Microsoft authentication and authorization basics](https://learn.microsoft.com/en-us/graph/auth/auth-concepts)
- [Create an Azure storage account](https://learn.microsoft.com/en-us/azure/storage/common/storage-account-create)
- [Manage storage account access keys](https://learn.microsoft.com/en-us/azure/storage/common/storage-account-keys-manage)
- [Azure Storage REST API](https://learn.microsoft.com/en-us/rest/api/storageservices/)
