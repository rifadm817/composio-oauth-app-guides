---
app: HighLevel
website: https://marketplace.gohighlevel.com/
---
# HighLevel: OAuth app setup

You create an app in the HighLevel developer marketplace. It gives you a client ID and client secret for OAuth2 (API v2). HighLevel also has an API key method, but that belongs to API v1, which HighLevel has deprecated. Use OAuth2 for any new setup.

## Before you start

- A HighLevel developer account, created through the marketplace (https://marketplace.gohighlevel.com/).

## Steps

1. Sign in to the marketplace and open **My Apps**.
2. Select **Create App**.
3. Set **Distribution Type** to **Sub-Account**.
4. Add the scopes listed below in the app.
5. Enter your app's redirect URL (the callback URL of your app or of your integration platform) as a **Redirect URL** in the app.
6. Copy the **Client ID** and **Client Secret** from HighLevel.
7. In your integration platform, enter the same scopes as one space-separated list.

## Scopes and settings

```
locations.readonly
contacts.readonly
contacts.write
opportunities.readonly
opportunities.write
users.readonly
```

As a space-separated list:

```
locations.readonly contacts.readonly contacts.write opportunities.readonly opportunities.write users.readonly
```

## Common problems

- API key fails or is unsupported: HighLevel deprecated API v1.0 and no longer maintains it. Create an OAuth2 app on API v2 instead.

## Not covered

- Review or approval time: not stated in the source.
- Other scopes beyond these six: see HighLevel's scopes documentation.
- Distribution types other than Sub-Account: not stated in the source.

## Links

- [HighLevel developer marketplace](https://marketplace.gohighlevel.com/)
- [HighLevel API 2.0 documentation](https://highlevel.stoplight.io/docs/integrations/0443d7d1a4bd0-overview)
- [HighLevel API authorization](https://highlevel.stoplight.io/docs/integrations/a04191c0fabf9-authorization)
- [HighLevel API scopes](https://highlevel.stoplight.io/docs/integrations/vcctp9t1w8hja-scopes)
