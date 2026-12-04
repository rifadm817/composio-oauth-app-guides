---
app: Acuity Scheduling
website: https://acuityscheduling.com/oauth2/register
---
# Acuity Scheduling: OAuth app setup

You register your app on Acuity's OAuth2 Account Registration page. The registration gives you a Client ID and a Client Secret. The source also lists API key authentication, which is a separate, non-OAuth method.

## Before you start

- An Acuity Scheduling account.

## Steps

1. Open the Acuity OAuth2 Account Registration page at acuityscheduling.com/oauth2/register.
2. Complete the registration for your app.
3. Copy the **Client ID** and the **Client Secret** from the registration.
4. Use them in your client's OAuth2 flow.

## Scopes and settings

- **Client ID and Client Secret**: keep both. The source gives no other settings for the app.
- **API key (not OAuth)**: this needs a numeric **User ID** and an **API Key**. Acuity's API Quick Start explains how to generate the key and find the User ID.

## Common problems

None stated in the source.

## Not covered

- Redirect URL: the source does not say what to enter at registration. The OAuth2 setup steps sit in a block the source includes from another page, and that block is not in the source.
- Scopes: not stated in the source.
- Review or approval time: not stated in the source.

## Links

- [Acuity OAuth2 Account Registration](https://acuityscheduling.com/oauth2/register)
- [Acuity API Quick Start](https://developers.acuityscheduling.com/reference/quick-start)
