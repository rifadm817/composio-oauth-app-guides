---
app: Philips Hue
website: https://developers.meethue.com/
---
# Philips Hue: OAuth app setup

You create a remote API app on the Hue developer site, set its callback URL, and copy its AppId, client ID and client secret for OAuth2. OAuth2 is the only method the source lists.

## Before you start

- A Philips Hue account. Create one at https://www.philips-hue.com/en-us.
- A Philips Hue developer account at https://developers.meethue.com/.

## Steps

1. Sign in to the Hue developer site at https://developers.meethue.com/.
2. Open the **Add new Hue Remote API app** page at https://developers.meethue.com/add-new-hue-remote-api-app/ and create a new remote app.
3. Add your app's redirect URL (the callback URL of your app or of your integration platform) as the **Callback URL**.
4. Copy the **AppId**, the **ClientId** and the **ClientSecret**.

## Scopes and settings

- Callback URL: your app's redirect URL, entered exactly as your platform shows it.
- Scopes: not stated in the source.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes, and which Hue API calls your app makes: not stated in the source. See the CLIP API reference below.
- The token exchange in your own code: not covered.

## Links

- [Philips Hue developer site](https://developers.meethue.com/)
- [Add new Hue Remote API app](https://developers.meethue.com/add-new-hue-remote-api-app/)
- [Hue CLIP API reference](https://developers.meethue.com/develop/hue-api-v2/api-reference/)
- [Philips Hue](https://www.philips-hue.com/en-us)
