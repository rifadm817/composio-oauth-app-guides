---
app: Webex by Cisco
website: https://developer.webex.com
---
# Webex by Cisco: OAuth app setup

You register an integration on the Webex developer site. It gives you a client ID and client secret for OAuth2, and you choose the scopes it asks for. Webex by Cisco supports OAuth2 for this setup.

## Before you start

- A Webex by Cisco account. Creating one should also give you developer account access.

## Steps

1. Sign in to the Webex developer site (https://developer.webex.com) with your Webex account.
2. Register an integration by following Webex's "Registering your Integration" guide.
3. Enter your app's redirect URL (the callback URL of your app or of your integration platform) as the redirect URL of the integration.
4. Select the scopes your app needs (see below).
5. Copy the **Client ID** and **Client Secret** from the integration.

## Scopes and settings

Scopes for messaging, memberships, recordings and meetings:

```
spark:rooms_read
spark:messages_write
spark:messages_read
spark:memberships_read
spark:memberships_write
meeting:recordings_write
meeting:recordings_read
meeting:preferences_read
meeting:schedules_write
meeting:schedules_read
```

Request only the scopes your app uses.

## Common problems

- None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- The redirect URL field on the Webex side: check Webex's registration guide.
- Which scope each API call needs: not stated in the source.

## Links

- [Webex registering your integration](https://developer.webex.com/docs/integrations#registering-your-integration)
- [Webex API getting started](https://developer.webex.com/docs/getting-started)
