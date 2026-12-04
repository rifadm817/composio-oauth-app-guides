---
app: PagerDuty
website: https://developer.pagerduty.com/docs/dd91fbd09a1a1-register-an-app
---
# PagerDuty: OAuth app setup

You register an app in PagerDuty, turn on its OAuth 2.0 functionality, and copy its client ID and client secret. PagerDuty also offers a general access API token. That is a non-OAuth method, covered in one line below.

## Before you start

- A PagerDuty account.

## Steps

1. Open PagerDuty's guide to register an app (https://developer.pagerduty.com/docs/dd91fbd09a1a1-register-an-app) and register a new app.
2. In the **Category** dropdown, select **Infrastructure Automation**.
3. In the **Functionality** section, select **OAuth 2.0**.
4. Select **Save**.
5. Open the app details and edit the app configuration.
6. In the **OAuth 2.0** section, select **Add**.
7. Copy your app's redirect URL (the callback URL of your app or of your integration platform) into the **Redirect URL** field.
8. Copy the **Client ID** and **Client Secret** from PagerDuty.
9. In the **Set Permission Scopes** dropdown, select **Read/Write**.

API token (not OAuth): go to **Integrations > Developer Tools > API Access Keys > Create New API Key** and generate a general access REST API key.

## Scopes and settings

- Category: Infrastructure Automation.
- Functionality: OAuth 2.0.
- Permission scope: Read/Write.

## Common problems

- None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Read-only scope: the source names only Read/Write.
- The OAuth flow itself: see PagerDuty's OAuth functionality guide.

## Links

- [Register an app](https://developer.pagerduty.com/docs/dd91fbd09a1a1-register-an-app)
- [App functionality](https://developer.pagerduty.com/docs/b25fd1b8acb1b-app-functionality)
- [OAuth functionality](https://developer.pagerduty.com/docs/f59fdbd94ceab-o-auth-functionality)
- [REST API v2 overview](https://developer.pagerduty.com/docs/531092d4c6658-rest-api-v2-overview)
- [General access REST API key](https://support.pagerduty.com/docs/api-access-keys#generate-a-general-access-rest-api-key)
