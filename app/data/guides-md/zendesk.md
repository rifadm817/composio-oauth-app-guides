---
app: Zendesk
website: https://developer.zendesk.com/api-reference/
---
# Zendesk: OAuth app setup

You create an OAuth client in the Zendesk Admin Center. It gives you a Client ID (the unique identifier) and a Client Secret. Zendesk supports OAuth2 and an API token. This guide covers OAuth2.

## Before you start

- A Zendesk account.
- Your Zendesk subdomain: the part of your Zendesk URL between `https://` and `.zendesk.com`. In `https://acme-support.zendesk.com/agent/dashboard`, the subdomain is `acme-support`.

## Steps

1. In the Admin Center, go to **Apps and integrations > APIs > Zendesk API > OAuth Clients**.
2. Create a new OAuth client.
3. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and enter it as a **Redirect URL** in the OAuth client.
4. Copy the **Unique identifier** of the client and enter it in your app's settings as the Client ID.
5. Copy the **Secret** and enter it in your app's settings as the Client Secret.
6. Enter your subdomain in your app's settings.
7. Start the connection from your app.

## Scopes and settings

- Subdomain: the host part only, for example `acme-support`.
- API token (not OAuth): turn on token access under **Apps and integrations > APIs > Zendesk APIs** in the Admin Center, then generate a token under **Apps and integrations > APIs > Zendesk API**.
- Scopes: not stated in the source.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes: not stated in the source.
- Token expiry and refresh: not stated in the source.

## Links

- [Zendesk API reference](https://developer.zendesk.com/api-reference/)
- [Zendesk API token](https://developer.zendesk.com/api-reference/introduction/security-and-auth/#api-token)
- [Registering your application with Zendesk](https://support.zendesk.com/hc/en-us/articles/4408845965210-Using-OAuth-authentication-with-your-application#topic_s21_lfs_qk)
