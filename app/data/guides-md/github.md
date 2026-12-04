---
app: GitHub
website: https://github.com/settings/apps
---
# GitHub: OAuth app setup

You register an OAuth app in your GitHub developer settings. The app gives you a Client ID and a Client Secret for the OAuth2 flow. GitHub also issues personal access tokens, which need no app. One line on those is included below.

## Before you start

- A GitHub account.
- Access to your GitHub profile **Settings**.

## Steps

1. Open your GitHub profile **Settings**, then select **Developer settings**.
2. In the left navigation, select **OAuth apps**.
3. Select **New OAuth App**. If you have not created an app before, select **Register a new application** instead.
4. Enter an **Application name**, such as `My integration`.
5. Enter the **Homepage URL** for your app's website.
6. Optionally, enter an **Application description**. GitHub shows it to end users.
7. Paste your app's redirect URL (the callback URL of your app or of your integration platform) into the **Authorization callback URL** field.
8. Select **Register application**.
9. Copy the **Client ID** and the **Client Secret** that GitHub generates. Store them in your app.

## Scopes and settings

- **Authorization callback URL**: must match your app's redirect URL exactly.
- The source gives no OAuth scope list for this flow. GitHub's scopes page is linked below.
- **Personal access token (classic)**, if you need no OAuth app: add the `repo` scope for most uses. Use `admin:repo_hook` to limit access to repository webhooks.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Which OAuth scopes to request: not stated in the source.
- GitHub Enterprise Server: the source mentions it only for the access token setup. OAuth app steps for it are not stated.

## Links

- [GitHub developer settings](https://github.com/settings/apps)
- [Scopes for OAuth apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps#available-scopes)
- [Authorizing OAuth apps](https://docs.github.com/en/apps/oauth-apps/using-oauth-apps/authorizing-oauth-apps)
- [Creating a personal access token (classic)](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#creating-a-personal-access-token-classic)
