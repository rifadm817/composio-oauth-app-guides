---
app: Discord
website: https://discord.com/developers/applications
---
# Discord: OAuth app setup

You create an application in the Discord developer portal. It gets a bot user, and it gives you a client ID and client secret for OAuth2 plus a bot token. Discord also supports webhooks, which need no app, but this guide covers the OAuth2 app and the bot token it needs. Discord's OAuth2 flow lets people add your bot to their servers.

## Before you start

- A Discord account.
- Access to the Discord developer portal (https://discord.com/developers/applications).

## Steps

1. Open the developer portal and create an app.
2. Enter a **Name** for your app and select **Create**.
3. Select **Bot** from the left menu.
4. Under **Token**, select **Reset Token**. Copy the **Bot Token** and keep it secret.
5. Under **Bot > Privileged Gateway Intents**, turn on the intents your bot needs. Turn on **SERVER MEMBERS INTENT** if your bot receives GUILD_MEMBERS events.
6. Under **Installation > Installation Contexts**, select **Guild Install** for server apps, or **User Install** for user apps.
7. Under **Installation > Install Link**, select **Discord Provided Link**.
8. In **Default Install Settings**, select the `applications.commands` and `bot` scopes.
9. On **Bot > Bot Permissions**, select the permissions your bot uses (see below).
10. Open **OAuth2**. Copy the **Client ID**, and generate a **Client Secret**.
11. Under **OAuth2 > Redirects**, add your app's redirect URL (the callback URL of your app or of your integration platform). Save the change.
12. Open the **Install Link** from step 7 in a browser and select **Add to server**.

## Scopes and settings

- Bot permissions for the Discord node: Manage Roles, Manage Channels, Read Messages/View Channels, Send Messages, Create Public Threads, Create Private Threads, Send Messages in Threads, Send TTS Messages, Manage Messages, Manage Threads, Embed Links, Attach Files, Read Message History, Add Reactions.
- Interactive `/slash` commands need a public endpoint. See Discord's interactivity guide (linked below).
- Webhook option (no app needed): in the server's **Integrations** settings, create a webhook and copy its **Webhook URL**. It can post to one channel but cannot respond to commands.
- Authentication: when your platform asks, choose whether to send it in the header or the body.

## Common problems

- None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Which permissions your bot needs: depends on your use. The list above is the recommended set for the Discord node.

## Links

- [Discord: creating an app](https://docs.discord.com/developers/quick-start/getting-started#step-1-creating-an-app)
- [Discord: choosing installation contexts](https://docs.discord.com/developers/quick-start/getting-started#choosing-installation-contexts)
- [Discord: OAuth2 scopes](https://discord.com/developers/docs/topics/oauth2#shared-resources-oauth2-scopes)
- [Discord: permissions](https://discord.com/developers/docs/topics/permissions)
- [Discord: handling interactivity](https://docs.discord.com/developers/quick-start/getting-started#step-3-handling-interactivity)
- [Discord: making a webhook](https://support.discord.com/hc/en-us/articles/228383668-Intro-to-Webhooks)
