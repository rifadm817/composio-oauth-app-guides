---
app: Nextcloud
website: https://nextcloud.com/
---
# Nextcloud: OAuth app setup

You add an OAuth2 client on your own Nextcloud server, under **Administrator Security Settings**. The client gives you a Client ID and a Client Secret. You then point your app at two Nextcloud URLs. Nextcloud also supports basic auth with an app password, which needs no client. One line on that is included below.

## Before you start

- Administrator access to your Nextcloud server.
- The address you use to open Nextcloud, such as `https://cloud.example.com`.

## Steps

1. In Nextcloud, open **Administrator Security Settings**.
2. Find the **Add client** section under **OAuth 2.0 clients**.
3. Enter a **Name** for the client, such as `My integration`.
4. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and enter it as the **Redirection URI**.
5. Select **Add**.
6. Copy the **Client Identifier** and enter it as your app's Client ID.
7. Copy the **Secret** and enter it as your app's Client Secret.
8. In your app, set the Authorization URL and the Access Token URL (see below).

## Scopes and settings

- **Authorization URL**: `https://cloud.example.com/apps/oauth2/authorize`
- **Access Token URL**: `https://cloud.example.com/apps/oauth2/api/v1/token`
- **WebDAV URL** for file access: your Nextcloud address plus `/remote.php/webdav`. If Nextcloud sits in a subdirectory, add `/<subdirectory>` before `/remote.php/webdav`.
- **Basic auth** (no client needed): your user name and an app password. Nextcloud recommends an app password over your login password. Create one under **Personal settings**, then **Security**, in the **App Password** section.

Replace `cloud.example.com` with your own server address.

## Common problems

- The Authorization URL or Access Token URL returns not found: the server does not use Pretty URLs. Add `/index.php/` between your server address and `/apps/oauth2`, for example `https://cloud.example.com/index.php/apps/oauth2/api/v1/token`.

## Not covered

- Review or approval time: not stated in the source.
- OAuth scopes for the client: not stated in the source.
- Server installation and upgrades: the source links the user manual only.

## Links

- [Nextcloud API documentation](https://nextcloud-server.netlify.app/)
- [Nextcloud OAuth2 configuration](https://docs.nextcloud.com/server/latest/admin_manual/configuration_server/oauth2.html)
- [Nextcloud user manual](https://docs.nextcloud.com/server/stable/user_manual/en/contents.html)
- [Third-party WebDAV clients](https://docs.nextcloud.com/server/stable/user_manual/en/files/access_webdav.html#third-party-webdav-clients)
