---
app: Webflow
website: https://developers.webflow.com/
---
# Webflow: OAuth app setup

Register an application in your Webflow workspace. It gives you a client ID and a client secret for OAuth2. Webflow also offers a site access token (API access token), which works for one site only.

## Before you start

- A Webflow account.
- A workspace where you can register an application.
- A Webflow site, for the site access token method only.

## Steps

1. Register an application in your Webflow workspace.
2. Enter your app's redirect URL (the callback URL of your app or of your integration platform) as the **Redirect URI** of the application.
3. After the application is created, copy the **Client ID** and the **Client Secret**.

## Scopes and settings

- Webflow's Data API V1 is deprecated. Build against the current Webflow REST API.
- Site access token (non-OAuth): open the site's **Site Settings** > **Apps & integrations** > **API access**, then select **Generate API token**. Tokens are site-specific.

## Common problems

- None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes the application can request: not stated in the source.

## Links

- [Webflow REST API introduction](https://developers.webflow.com/data/reference/rest-introduction)
- [Register an app](https://developers.webflow.com/data/docs/register-an-app)
- [Webflow OAuth](https://developers.webflow.com/data/reference/oauth-app)
- [Get a site token](https://developers.webflow.com/data/v1.0.0/docs/get-a-site-token)
