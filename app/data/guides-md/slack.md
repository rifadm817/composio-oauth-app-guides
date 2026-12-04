---
app: Slack
website: https://api.slack.com/apps
---
# Slack: OAuth app setup

You create a Slack app in your workspace, add a redirect URL and the scopes you need, and install the app to the workspace. Slack then gives you a client ID and client secret for OAuth2. Slack also issues a bot token from the same install, a plain access token. Slack event triggers need that token, not OAuth2.

## Before you start

- A Slack account and a workspace where you can install apps.
- Workspace admin rights, needed to select **Install to Workspace**.

## Steps

1. Open your Slack API Apps page (https://api.slack.com/apps). Select **Create New App > From scratch**.
2. Enter an **App Name** and choose the **Workspace**. Select **Create App**.
3. In the left menu under **Features**, select **OAuth & Permissions**.
4. In **Redirect URLs**, select **Add New Redirect URL**. Enter your app's redirect URL (the callback URL of your app or of your integration platform). Select **Add**, then **Save URLs**.
5. In **Scopes**, add the scopes you need (see below).
6. In **OAuth Tokens**, select **Install to Workspace**, then **Allow**.
7. Go to **Settings > Basic Information**. Under **App Credentials**, copy the **Client ID** and **Client Secret**.

Alternative: Slack can create the app from a JSON manifest. Choose **Create New App > From a manifest**, paste the manifest with the scopes and redirect URL, then select **Create**.

## Scopes and settings

Bot token scopes:

```
channels:read
channels:history
chat:write
files:read
files:write
groups:read
groups:history
im:read
im:history
mpim:read
mpim:history
reactions:read
reactions:write
usergroups:read
usergroups:write
users.profile:read
users:read
```

User token scopes (act as the user who authorizes the app):

```
channels:write
groups:write
search:read.public
search:read.private
search:read.im
search:read.mpim
stars:read
stars:write
users.profile:write
```

- `search:read` is deprecated by Slack. Use the more specific `search:read.*` scopes.
- Several scopes are not available as bot token scopes. Use user scopes for them.

## Common problems

- Event triggers do not work with OAuth2: they need the access token method instead.
- Token expired: not stated in the source. See Slack's OAuth documentation (linked below).

## Not covered

- Review or approval time: not stated in the source.
- Event subscriptions and the request URL for triggers: not covered here.
- Request signing: Slack's signing secret checks event requests. It is not part of the OAuth setup.

## Links

- [Slack API apps](https://api.slack.com/apps)
- [Slack quickstart](https://api.slack.com/quickstart)
- [Slack OAuth v2](https://api.slack.com/authentication/oauth-v2)
- [Slack API](https://api.slack.com/apis)
