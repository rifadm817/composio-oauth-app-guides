---
app: Todoist
website: https://developer.todoist.com/appconsole.html
---
# Todoist: OAuth app setup

You create an app in Todoist's App Management Console. It gives you a client ID and client secret for OAuth2. Todoist also lets you use your personal API token, a non-OAuth method covered in one line below.

## Before you start

- A Todoist account.

## Steps

1. Open the Todoist App Management Console (https://developer.todoist.com/appconsole.html).
2. Select **Create a new app**.
3. Enter an **App name**, for example `my integration`, and select **Create app**.
4. Enter your app's redirect URL (the callback URL of your app or of your integration platform) as the **OAuth redirect URL**.
5. Copy the **Client ID** from Todoist.
6. Copy the **Client Secret** from Todoist.
7. Configure the rest of the app as your use case needs.

API token (not OAuth): in Todoist, open **Settings > Integrations**, select the **Developer** tab, and copy your **API token**.

## Scopes and settings

- Redirect URL: your app's redirect URL, set as the OAuth redirect URL.
- Scopes: not stated in the source. See Todoist's authorization guide.

## Common problems

- None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes the app requests: not stated in the source.
- Token refresh: not stated in the source.

## Links

- [Todoist App Management Console](https://developer.todoist.com/appconsole.html)
- [Todoist authorization guide](https://developer.todoist.com/guides/#authorization)
- [Find your API token](https://todoist.com/help/articles/find-your-api-token-Jpzx9IIlB)
- [Todoist REST API v2](https://developer.todoist.com/rest/v2/#overview)
