---
app: SurveyMonkey
website: https://developer.surveymonkey.com/apps/
---
# SurveyMonkey: OAuth app setup

Register an app in the SurveyMonkey developer dashboard. It gives you a client ID and a client secret for OAuth2. SurveyMonkey also issues an access token for API access.

## Before you start

- A SurveyMonkey account.

## Steps

1. Open the SurveyMonkey developer dashboard and select **My apps**.
2. Register a new app.
3. Open the app's **Settings** > **Settings**.
4. Replace the app's **OAuth Redirect URL** with your app's redirect URL (the callback URL of your app or of your integration platform). Select **Submit Changes**.
5. Open **Settings** > **Scopes**. Select the scopes listed below, then select **Update Scopes**.
6. Open **Settings** > **Credentials**. Copy the **Client ID** and the **Client Secret**.

## Scopes and settings

Select these scopes:

- View Surveys
- View Collectors
- View Responses
- View Response Details
- Create/Modify Webhooks
- View Webhooks

- Access token (non-OAuth): generated when you create the app. Copy it from **Settings** > **Credentials** together with the Client ID and secret.

## Common problems

- None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- Scopes beyond the six listed: not stated in the source.

## Links

- [SurveyMonkey API documentation](https://developer.surveymonkey.com/api/v3/#SurveyMonkey-Api)
- [SurveyMonkey developer dashboard](https://developer.surveymonkey.com/apps/)
