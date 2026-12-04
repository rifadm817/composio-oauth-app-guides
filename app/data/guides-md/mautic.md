---
app: Mautic
website: https://developer.mautic.org/#rest-api
---
# Mautic: OAuth app setup

You create API credentials on your own Mautic instance. Choose OAuth 2 as the authorization protocol to get a Client ID and a Client Secret. Mautic also supports HTTP basic auth, which needs no app. One line on that is included below.

## Before you start

- An account on a Mautic instance, and the base URL of that instance.
- The Mautic API enabled. Step 1 below turns it on.

## Steps

1. Enable the API. Go to **Settings**, then **Configuration**, then **API Settings**. Set **API enabled?** to **Yes** and save.
2. Go to **Configuration**, then **Settings**, and select **API Credentials**.
3. Select the option to create a new client.
4. Select **OAuth 2** as the **Authorization Protocol**.
5. Enter a **Name** for the client, such as `My integration`.
6. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and enter it as the **Redirect URI** in Mautic.
7. Select **Apply**.
8. Copy the **Client ID** and the **Client Secret**. Store them in your app.
9. Note the base URL of your Mautic instance. Your app needs it too.

## Scopes and settings

- **Authorization Protocol**: OAuth 2.
- **Redirect URI**: your app's redirect URL, entered exactly.
- **API enabled?**: must be **Yes**.
- **Basic auth** (no app needed): set **Enable HTTP basic auth?** to **Yes** under **API Settings**, then use your Mautic user name and password.

## Common problems

- No **API Credentials** menu under **Configuration**: the API is not enabled. Enable it as in step 1. If the menu still does not show, clear the Mautic cache.

## Not covered

- Review or approval time: not stated in the source.
- OAuth scopes for the client: not stated in the source.
- Token expiry and refresh: not stated in the source.

## Links

- [Mautic API documentation](https://developer.mautic.org/#rest-api)
- [What is Mautic's API?](https://kb.mautic.org/article/what-is-mautic-039;s-api.html)
- [Mautic API Settings](https://docs.mautic.org/en/5.x/configuration/settings.html#api-settings)
