---
app: Grist
website: https://support.getgrist.com/oauth-apps/
---
# Grist: OAuth app setup

You register an OAuth app in your Grist account. Grist gives you a Client ID and a Client Secret, and shows the secret only once. Grist also accepts an API key, which is a simpler option and does not expire.

## Before you start

- A Grist account.
- For a self-managed Grist instance: the full edition, which includes OAuth apps. If your instance does not offer them, use an API key.
- The Grist server URL. Use `https://api.getgrist.com` for hosted Grist. For a single team, use `https://YOUR_TEAM.getgrist.com`. For a self-managed instance, use its own URL.

## Steps

1. Open the account menu (top right) and go to **Account settings** > **Developer**.
2. In the **OAuth apps** section, select **Register app**.
3. Enter an **Application name**.
4. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Paste it as the **Redirect URI**.
5. Select the scopes `offline_access`, `doc:read` and `doc:write`.
6. Select **Register**. Copy the **Client ID** and the **Client Secret** now.
7. Start the OAuth2 flow in your client. On Grist's authorization screen, choose **All documents (now and in the future)** or **Selected resources**, then select **Authorize**.

## Scopes and settings

- **Default scopes**: `offline_access`, `doc:read`, `doc:write`. Without `doc:write`, the app can read records but cannot create, update or delete them.
- **Scope match**: register the app with every scope your client requests. Otherwise the authorization fails with an `invalid_scope` error.
- **Document selection**: Grist enforces the chosen grant on every call. A request for a document outside the grant fails, even if the user can open it.
- **Revoking access**: the user can change or revoke the grant in **Account settings** > **Authorized apps** in Grist.
- **Refresh token**: it expires after 60 days without use. A client that uses the connection at least every 30 days keeps it working.

## Common problems

- Authorization fails with `invalid_scope`: the app was registered with fewer scopes than the client requests. Register the app again with the needed scopes, or request only the scopes it has.
- Connection stopped working: it was unused for more than 60 days. Reconnect it.

## Not covered

- Review or approval time: not stated in the source.
- Scope list beyond the defaults: the source links Grist's full list of OAuth scopes.

## Links

- [Grist OAuth apps](https://support.getgrist.com/oauth-apps/)
- [Grist OAuth scopes](https://support.getgrist.com/oauth-apps/#scopes)
- [Grist connected apps](https://support.getgrist.com/connected-apps/)
- [Grist REST API authentication](https://support.getgrist.com/rest-api/#authentication)
