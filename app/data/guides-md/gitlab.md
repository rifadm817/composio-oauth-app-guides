---
app: GitLab
website: https://gitlab.com/
---
# GitLab: OAuth app setup

Create an OAuth application in your GitLab profile. GitLab gives it an application ID and a secret, which your app uses as the client ID and client secret. GitLab supports OAuth2 (recommended) and personal access tokens.

## Before you start

- A GitLab account.

## Steps

1. In GitLab, select your avatar, then **Edit profile**.
2. In the left sidebar, select **Applications**.
3. Select **Add new application**.
4. Enter a **Name** for the application, for example `my integration`.
5. Enter your app's redirect URL (the callback URL of your app or of your integration platform) as the **Redirect URI**.
6. Select the **Scopes** you need. See the next section.
7. Select **Save application**.
8. Copy the **Application ID**. This is your client ID.
9. Copy the **Secret**. This is your client secret.

## Scopes and settings

- `api`: full API access. Or select narrower scopes from GitLab's personal access token scope list (linked below).
- API access token (non-OAuth): create it under **Edit profile** > **Access tokens**, select the scopes, then enter the token with your GitLab server URL. If you leave the expiry date blank, GitLab sets it to 365 days after the creation date.

## Common problems

- None stated in the source.

## Not covered

- Server URL for a self-managed GitLab instance with OAuth: not stated in the source.
- Review or approval time: not stated in the source.
- Token expiry for OAuth tokens: not stated in the source.

## Links

- [GitLab OAuth 2.0 identity provider](https://docs.gitlab.com/ee/integration/oauth_provider.html)
- [GitLab OAuth 2.0 identity provider API](https://docs.gitlab.com/ee/api/oauth2.html)
- [Personal access token scopes](https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html#personal-access-token-scopes)
- [Create a personal access token](https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html#create-a-personal-access-token)
- [GitLab API documentation](https://docs.gitlab.com/ee/api/rest/)
