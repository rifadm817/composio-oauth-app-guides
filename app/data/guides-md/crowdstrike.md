---
app: CrowdStrike
website:
---
# CrowdStrike: OAuth app setup

You create an API client in your CrowdStrike account. It gives you a Client ID and a Client Secret. CrowdStrike uses OAuth2 for this.

## Before you start

- A CrowdStrike account.
- The URL of your CrowdStrike instance.
- CrowdStrike's API documentation is behind a login. Sign in to read it.

## Steps

1. Sign in to your CrowdStrike account.
2. Go to **Support > API Clients and Keys**.
3. Create a new API client.
4. Grant the client the `usermgmt:read` scope.
5. Copy the **Client ID** and the **Client Secret**.
6. Enter the Client ID, the Client Secret and your instance URL in your app's settings.
7. Start the connection in your app to test the credentials.

## Scopes and settings

- Scope needed for the connection test:

```
usermgmt:read
```

- The instance URL is the address of your CrowdStrike instance.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes needed for other API calls: not stated in the source.
- Token expiry and refresh: not stated in the source.
- Exact format of the instance URL: not stated in the source.

## Links

- [Getting access to the CrowdStrike API](https://www.crowdstrike.com/blog/tech-center/get-access-falcon-apis/)
- [CrowdStrike](https://www.crowdstrike.com/en-us/)
