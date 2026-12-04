---
app: Salesforce
website: https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_intro.htm
---
# Salesforce: OAuth app setup

You create an External Client App in your Salesforce org, enable OAuth, and copy its Consumer Key and Consumer Secret for OAuth2. Salesforce offers OAuth2 and JWT. This guide covers the OAuth2 app. JWT is noted below.

## Before you start

- A Salesforce account with access to the org you connect to.
- Know whether that org is **Production** or **Sandbox**.
- Access to **Setup** in that org, where **App Manager** lives.

## Steps

1. Log in to your Salesforce org.
2. From **Setup**, enter `App Manager` in the Quick Find box, then select **App Manager**.
3. Select **New External Client App**.
4. Enter the **Basic Info**, including a **Name** and a **Contact Email address**.
5. Under **API (Enable OAuth Settings)**, select **Enable OAuth**.
6. In the **Callback URL** box, enter your app's redirect URL (the callback URL of your app or of your integration platform).
7. Under **OAuth Scopes**, select **Full access (full)** and **Perform requests at any time (refresh_token, offline_access)**.
8. Under **Flow Enablement**, select **Enable Authorization Code and Credentials Flow**.
9. Under **OAuth Policies**, check **Require Secret for Web Server Flow**, **Require Secret for Refresh Token Flow**, and **Require Proof Key for Code Exchange (PKCE) Extension for Supported Authorization Flows**.
10. Select **Save**, then **Continue**.
11. Copy the **Consumer Key** (your client ID) and the **Consumer Secret** (your client secret).

## Scopes and settings

- Scopes: `full` and `refresh_token, offline_access`, as in step 7.
- Session policy: Salesforce recommends a session timeout of 15 minutes.
- Connected Apps are being retired in favor of External Client Apps. Use External Client Apps for new integrations. Existing Connected Apps keep working.
- JWT (non-OAuth): uses a private key and a self-signed certificate uploaded to the app, with the **Enable JWT Bearer Flow** flow setting. It has no refresh token, so it suits unattended jobs.

## Common problems

- Refresh token fails with `invalid_grant`: Salesforce invalidates a refresh token that is not used for 30 days. This applies from October 21, 2026 in sandboxes and from November 4, 2026 in production. Fix: authorize the app again to get a new token.
- Non-admin users cannot connect the app: the user's profile needs **Approve Connected Apps for Non-Admins** under **Administrative Permissions**. It may appear as **Approve apps connected not installed**. It is off by default.

## Not covered

- Review or approval time: not stated in the source.
- Object permissions or API scopes beyond `full`: not stated in the source.
- Full legacy Connected App steps: not covered.

## Links

- [External Client App basics](https://help.salesforce.com/s/articleView?id=sf.external_client_app_about.htm&type=5)
- [Create a private key and self-signed digital certificate](https://developer.salesforce.com/docs/atlas.en-us.sfdx_dev.meta/sfdx_dev/sfdx_dev_auth_key_and_cert.htm)
- [Configure basic connected app settings](https://help.salesforce.com/s/articleView?id=sf.connected_app_create_basics.htm&type=5)
- [Salesforce security update on refresh tokens](https://help.salesforce.com/s/articleView?id=005461287&language=en_US&type=1)
- [Salesforce refresh token FAQ](https://help.salesforce.com/s/articleView?id=005387798&language=en_US&type=1)
