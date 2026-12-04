---
app: ServiceNow
website: https://developer.servicenow.com/dev.do#!/reference
---
# ServiceNow: OAuth app setup

You register an OAuth API endpoint for external clients in your ServiceNow instance. The registration gives you a Client ID and a Client Secret for the OAuth2 flow. ServiceNow also supports basic auth with a user name and password, which needs no app. One line on that is included below.

## Before you start

- A ServiceNow developer account.
- Your instance subdomain. It is the `<subdomain>` part of `https://<subdomain>.service-now.com/`.

## Steps

1. Open your ServiceNow instance. Go to **System OAuth**, then **Application Registry**.
2. Select **New**, then **Create an OAuth API endpoint for external clients**.
3. Copy the **Client ID** that the form generates. Store it in your app.
4. Enter a **Client Secret**, or leave it blank to have ServiceNow generate one. Copy the secret into your app.
5. Copy your app's redirect URL (the callback URL of your app or of your integration platform) and add it as a **Redirect URL**.
6. Save the record.

## Scopes and settings

- **Client Secret**: your own value, or blank for a generated one.
- **Redirect URL**: your app's redirect URL, entered exactly.
- **Subdomain**: for example `dev99890` for `https://dev99890.service-now.com`.
- **Basic auth** (no app needed): a user name, a password and the subdomain.

## Common problems

None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Roles or permissions the registered app needs on the instance: not stated in the source.
- Whether a developer instance behaves differently from a production instance: not stated in the source.

## Links

- [ServiceNow developer site](https://developer.servicenow.com/dev.do#!/reference)
- [ServiceNow REST API reference](https://developer.servicenow.com/dev.do#!/reference/api/washingtondc/rest/)
- [Setting up OAuth2 for RESTMessageV2 integrations](https://www.servicenow.com/community/in-other-news/how-to-setup-oauth2-authentication-for-restmessagev2/ba-p/2271823)
