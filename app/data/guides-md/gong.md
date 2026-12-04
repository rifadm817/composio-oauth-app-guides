---
app: Gong
website: https://app.gong.io/company/api
---
# Gong: OAuth app setup

Gong offers two methods. The API access token method uses an access key and access key secret from Gong's API page. The OAuth2 method uses a client ID and client secret from an OAuth app you create for Gong. This guide covers the OAuth app.

## Before you start

- A Gong account.
- A Gong developer account, applied for through Gong's partner application form (linked below).
- For the API access key method only: you must be a technical administrator in Gong.

## Steps

1. Apply for a Gong developer account through Gong's partner application form.
2. Create an OAuth app for Gong. Follow Gong's guide, "Create an app for Gong" (linked below).
3. Copy the **Client ID** and the **Client Secret** that Gong generates for the app.
4. Enter them in the OAuth2 settings of your platform.

## Scopes and settings

- Scopes: not stated in the source.
- Redirect URL: not stated in the source. If Gong's guide asks for one, use your app's redirect URL (the callback URL of your app or of your integration platform).

## Common problems

- None stated in the source.

## Not covered

- Review or approval time for the developer account: not stated in the source.
- Steps inside Gong's app creation screen: see Gong's guide.
- Request format and authentication details: see Gong's API documentation.

## Links

- [Gong API documentation](https://gong.app.gong.io/settings/api/documentation)
- [Create an app for Gong](https://help.gong.io/docs/create-an-app-for-gong)
- [Gong partner application](https://gong.partnerfleet.app/application_forms/become-a-gong-technology-partner/partner_applications/new)
- [Gong API key page](https://app.gong.io/company/api)
