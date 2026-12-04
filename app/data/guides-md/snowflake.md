---
app: Snowflake
website: https://docs.snowflake.com/en/api-reference
---
# Snowflake: OAuth app setup

You create a custom OAuth security integration in Snowflake with SQL, read its client ID and client secret, and use them in OAuth2. Snowflake also supports password and key-pair authentication. Those are non-OAuth options, noted below.

## Before you start

- A Snowflake account.
- The `ACCOUNTADMIN` role, or a role with the `CREATE INTEGRATION` privilege.

## Steps

1. In a Snowflake worksheet, run the following as `ACCOUNTADMIN` or as a role with `CREATE INTEGRATION`:

```sql
CREATE SECURITY INTEGRATION my_oauth_integration
  TYPE = OAUTH
  ENABLED = TRUE
  OAUTH_CLIENT = CUSTOM
  OAUTH_CLIENT_TYPE = 'CONFIDENTIAL'
  OAUTH_REDIRECT_URI = '<your-redirect-url>'
  OAUTH_ALLOW_NON_TLS_REDIRECT_URI = TRUE
  OAUTH_ISSUE_REFRESH_TOKENS = TRUE
  OAUTH_REFRESH_TOKEN_VALIDITY = 7776000
  OAUTH_USE_SECONDARY_ROLES = IMPLICIT
  OAUTH_ENFORCE_PKCE = TRUE;
```

2. Replace `<your-redirect-url>` with your app's redirect URL (the callback URL of your app or of your integration platform). If you use HTTPS, you can remove the `OAUTH_ALLOW_NON_TLS_REDIRECT_URI` line.
3. Retrieve the client ID and secret:

```sql
SELECT SYSTEM$SHOW_OAUTH_CLIENT_SECRETS('MY_OAUTH_INTEGRATION');
```

4. Copy the client ID and client secret from the output.

## Scopes and settings

- Redirect URL: must match the `OAUTH_REDIRECT_URI` value exactly.
- Refresh token validity: `7776000` seconds, which is 90 days.
- Role scope: the default scope in the source is `refresh_token session:role:SYSADMIN`, so the Snowflake user must have the `SYSADMIN` role. For another role, turn on custom scopes and replace `session:role:SYSADMIN` with `session:role:<your-role>` for a role the user holds.
- Removing the default scopes may stop the integration from working correctly.
- Password (non-OAuth): a username and password. Key-pair (non-OAuth): a username with a public key assigned, and a PKCS#8 private key, with an optional passphrase.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Connection fields (account name, database, warehouse, schema, role): not covered.
- Client session keep-alive: not covered.

## Links

- [OAuth for custom clients](https://docs.snowflake.com/en/user-guide/oauth-custom)
- [Snowflake API reference](https://docs.snowflake.com/en/api-reference)
- [Snowflake SQL command reference](https://docs.snowflake.com/en/sql-reference-commands)
- [Key-pair authentication](https://docs.snowflake.com/en/user-guide/key-pair-auth)
