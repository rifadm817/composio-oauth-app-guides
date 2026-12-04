---
app: Microsoft Agent 365
website: https://aka.ms/appregistrations
---
# Microsoft Agent 365: OAuth app setup

You register a custom client app in the Microsoft Application Registration Portal. The app gives you an Application (client) ID and a client secret. You also need your Microsoft Entra tenant ID. The source lists OAuth2 (App Registration) as the only supported method.

## Before you start

- Enrollment in the Microsoft Frontier preview program. Microsoft requires it for the agent user account that receives notifications.
- A Microsoft Azure account.
- An Agent 365 blueprint, created with the Agent 365 CLI. The source recommends the CLI for the blueprint and manifest.

## Steps

1. Find your **Tenant ID** in Microsoft Entra ID and copy it.
2. Open the Microsoft Application Registration Portal. Follow the custom client app registration guide for Agent 365.
3. When the custom client app exists, copy its **Application (client) ID**.
4. Follow Microsoft's credentials guide to create a client secret.
5. Copy the secret's **Value** (not its ID). Store it as the Client Secret.

## Scopes and settings

- **Tenant ID**: your Microsoft Entra tenant ID.
- **Client ID**: the Application (client) ID of the app registration. If your agent receives webhooks, incoming requests are checked against this ID, so it must match the agent's app registration.
- **Client Secret**: copy the **Value** column when the secret is created. Microsoft shows it only at that point.

## Common problems

None stated in the source.

## Not covered

- Review or approval time for the Frontier preview program: not stated in the source.
- API permissions (scopes) for Agent 365 calls: not stated in the source.

## Links

- [Microsoft Agent 365 developer documentation](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/)
- [Microsoft Agent 365 quickstart](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/get-started)
- [Custom client app registration](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/custom-client-app-registration)
- [Agent 365 CLI](https://learn.microsoft.com/en-us/microsoft-agent-365/developer/agent-365-cli)
- [Add credentials to an app](https://learn.microsoft.com/en-us/entra/identity-platform/how-to-add-credentials?tabs=client-secret)
- [Microsoft Frontier program](https://adoption.microsoft.com/copilot/frontier-program/)
