---
app: Airtable
website: https://airtable.com/create/oauth
---
# Airtable: OAuth app setup

You register an OAuth integration in the Airtable Builder Hub. It gives you a Client ID and a Client Secret for your app. Airtable supports OAuth2 and Personal Access Tokens (PAT). This guide covers OAuth2.

## Before you start

- An Airtable account.
- Access to the Airtable Builder Hub, where OAuth integrations are registered.

## Steps

1. Open the Airtable Builder Hub **OAuth integrations** page at https://airtable.com/create/oauth.
2. Select **Register new OAuth integration**.
3. Enter a name for the integration.
4. Copy your app's redirect URL (the callback URL of your app or of your integration platform).
5. Paste that URL into Airtable as the **OAuth redirect URL**.
6. Select **Register integration**.
7. On the next page, copy the **Client ID** and enter it in your app's settings.
8. Select **Generate client secret**. Copy the client secret and enter it in your app's settings.
9. Select these scopes: `data.records:read`, `data.records:write`, `schema.bases:read`.
10. Select **Save changes**.
11. Start the authorization from your app. Airtable opens a **Grant access** page.
12. Choose the base you want to work on, or all bases.
13. Select **Grant access**.

## Scopes and settings

- Redirect URL: the URL in Airtable's **OAuth redirect URL** field must be the same redirect URL your app uses.
- Scopes:

```
data.records:read
data.records:write
schema.bases:read
```

- Personal Access Token (not OAuth): create it on the Builder Hub **Personal access tokens** page with the same three scopes. Choose which bases the token can reach.

## Common problems

- API key fails: Airtable fully deprecated API keys as of February 2024. Use a Personal Access Token or OAuth2 instead.

## Not covered

- Review or approval time: not stated in the source.
- Rate limits and token expiry: not stated in the source.
- Whether a localhost redirect URL works: not stated in the source.

## Links

- [Airtable OAuth integrations guide](https://airtable.com/developers/web/guides/oauth-integrations)
- [Airtable API authentication](https://airtable.com/developers/web/api/authentication)
- [Airtable scopes](https://airtable.com/developers/web/api/scopes)
- [Airtable personal access tokens](https://support.airtable.com/v1/docs/creating-personal-access-tokens)
