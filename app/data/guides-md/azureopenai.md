---
app: Microsoft Foundry
website: https://aka.ms/appregistrations
---
# Microsoft Foundry: OAuth app setup

You register an app in the Microsoft identity platform, create a client secret for it, and give the app a role on your Microsoft Foundry or Azure OpenAI resource. The app signs in with the OAuth2 client credentials grant, so there is no browser sign-in and no redirect URI. The service also accepts an API key, a non-OAuth method that needs no app registration.

## Before you start

- An Azure subscription.
- Access to Azure OpenAI or Microsoft Foundry in that subscription. For Azure OpenAI you may need to request access first.
- A resource with a deployed model. The deployment name is the model name you use.

## Steps

1. Open the Microsoft Application Registration Portal (https://aka.ms/appregistrations) and select **Register an application**.
2. Enter a **Name** for your app.
3. In **Supported account types**, select an option that includes your tenant.
4. Select **Register**. You don't need a redirect URI.
5. Copy the **Application (client) ID**. This is your client ID.
6. Copy the **Directory (tenant) ID**. This is your tenant ID.
7. On the app's page, select **Certificates & secrets**, then **+ New client secret**.
8. Enter a **Description**, such as `my integration`, and select **Add**.
9. Copy the secret's **Value** now. This is your client secret.
10. In the Azure portal, open your resource and go to **Access control (IAM)**. Assign a role to your app, choosing **User, group, or service principal** as the member type.
11. Role assignments can take up to five minutes to start.

## Scopes and settings

- Endpoint type **Classic** (`*.openai.azure.com`): needs a resource name and an API version. Role: **Cognitive Services OpenAI User**.
- Endpoint type **Microsoft Foundry** (`*.services.ai.azure.com`): needs the full endpoint URL, for example `https://<resource>.services.ai.azure.com/openai/v1`. Optional project: the name of the project that owns your deployments. Role: **Foundry User** (older name **Azure AI User**).
- No redirect URI and no scope list are stated in the source.

## Common problems

- Model calls fail with HTTP 403: the app has no role on the resource. Assign the role in **Access control (IAM)** and wait up to five minutes.
- Deployments do not list: the deployment list needs the Microsoft Foundry endpoint type.

## Not covered

- Review or approval time: not stated in the source.
- Client secret expiry choice: not stated in the source.
- Which API version to use: see Microsoft's API lifecycle page (linked below).

## Links

- [Register an application with the Microsoft identity platform](https://learn.microsoft.com/en-us/graph/auth-register-app-v2)
- [Entra ID authentication for Azure OpenAI](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/managed-identity)
- [Role-based access control for Microsoft Foundry](https://learn.microsoft.com/en-us/azure/foundry/concepts/rbac-foundry)
- [Create a Microsoft Foundry resource](https://learn.microsoft.com/en-us/azure/foundry/tutorials/quickstart-create-foundry-resources)
- [Azure OpenAI API version lifecycle](https://learn.microsoft.com/en-us/azure/ai-services/openai/api-version-deprecation)
