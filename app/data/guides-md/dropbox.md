---
app: Dropbox
website: https://www.dropbox.com/developers/apps
---
# Dropbox: OAuth app setup

You create a scoped app in the Dropbox App Console. The app gives you an App key (used as the Client ID) and a Secret (used as the Client Secret) for OAuth2. Dropbox also offers an access token for testing. The source lists both as supported methods.

## Before you start

- A Dropbox developer account.
- Decide the **App Access Type** you need: **App Folder** (one folder for the app) or **Full Dropbox** (all files and folders in the user's Dropbox).

## Steps

1. Open the App Console in the Dropbox developer portal.
2. Select **Create app**.
3. Under **Choose an API**, select **Scoped access**.
4. Under **Choose the type of access you need**, select **App Folder** or **Full Dropbox**.
5. Under **Name your app**, enter a name.
6. Check the box to agree to the **Dropbox API Terms and Conditions**.
7. Select **Create app**. The app's **Settings** open.
8. Copy the **App key** and use it as the Client ID.
9. Copy the **Secret** and use it as the Client Secret.
10. Copy your app's redirect URL (the callback URL of your app or of your integration platform). Add it under **Redirect URIs**.
11. In your client, select the same **App Access Type** you chose in step 4.

## Scopes and settings

- **App Access Type**: App Folder or Full Dropbox. It must match the type chosen in step 4.
- **Redirect URIs**: the redirect URL of your client, added in step 10.
- **Private or production**: for internal tools and limited use, keep the app private. For more than 50 users, or to distribute the app, you need Dropbox's production approval.
- **Access token (testing only, not OAuth)**: in the app's Settings, under **OAuth 2**, select **Generate** next to **Generated access token**. Dropbox suggests this for your own account and a few other users.

## Common problems

- The app stops linking new users: once the app links 50 Dropbox users, Dropbox gives two weeks to apply for and receive production approval. After that, Dropbox freezes linking until approval.

## Not covered

- Production approval review time: the source gives the two-week window above, not how long the review takes.
- Dropbox scopes for each action: not stated in the source.

## Links

- [Dropbox App Console](https://www.dropbox.com/developers/apps)
- [Dropbox developer documentation](https://www.dropbox.com/developers/documentation)
- [DBX Platform developer guide](https://www.dropbox.com/developers/reference/developer-guide)
- [Dropbox Implementing OAuth](https://developers.dropbox.com/oauth-guide#implementing-oauth)
