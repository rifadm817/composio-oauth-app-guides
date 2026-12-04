---
app: Notion
website: https://www.notion.so/my-integrations
---
# Notion: OAuth app setup

Create a public integration in the Notion integration dashboard. It gives you a client ID and a client secret for OAuth2. Notion also offers an internal integration token for use in one workspace.

## Before you start

- A Notion account with admin-level access.

## Steps

1. Open your Notion integration dashboard and select **+ New integration**.
2. Enter a **Name** for the integration. A **Logo** is optional.
3. Select **Submit**.
4. Open the **Capabilities** tab and select the capabilities your app needs. See the next section.
5. Select **Save changes**.
6. Open the **Distribution** tab and turn on **Do you want to make this integration public?**
7. In **Organization Information**, enter your company name and website.
8. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Add it as a **Redirect URI** in the **OAuth Domain & URLs** section.
9. Open the **Secrets** tab.
10. Copy the **Client ID** and the **Client Secret**.

## Scopes and settings

- Capabilities: `Read content`, `Update content`, `Insert content`, and `User information without email addresses`.
- Public integrations use OAuth 2.0. They need a Notion security review before publishing.
- Internal integration token (non-OAuth): create the integration the same way, then copy the **Internal Integration Token** from the **Secrets** tab. It needs no security review, but it works only in its own workspace.

## Common problems

- API requests fail for a page: the page is not shared with the integration. Open the page, select the three-dot menu at the top right, then **Connections** > **Connect to**, and pick your integration.

## Not covered

- Security review time: not stated in the source.
- The OAuth token exchange code: not stated in the source.

## Links

- [Notion API documentation](https://developers.notion.com/reference/intro)
- [Public integration auth flow setup](https://developers.notion.com/docs/authorization#public-integration-auth-flow-set-up)
- [Integration permissions](https://developers.notion.com/docs/authorization#integration-permissions)
- [Internal vs. public integrations](https://developers.notion.com/docs/getting-started#internal-vs-public-integrations)
- [Notion integration dashboard](https://www.notion.so/my-integrations)
