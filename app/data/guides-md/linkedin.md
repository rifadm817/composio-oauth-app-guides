---
app: LinkedIn
website: https://www.linkedin.com/developers/apps
---
# LinkedIn: OAuth app setup

You create a developer app on LinkedIn's developer portal, link it to a LinkedIn Company Page, enable the products you need, and use the client ID and primary client secret in OAuth2. LinkedIn offers two OAuth2 options: Community Management OAuth2 for new apps, and OAuth2 for older apps and user accounts.

## Before you start

- A LinkedIn account.
- A LinkedIn Company Page. The app form can create one for you.

## Steps

1. Sign in to LinkedIn and open https://www.linkedin.com/developers/apps/new to create a developer app.
2. Enter an **App name**.
3. For the **LinkedIn Page**, enter a Company Page, or select **Create a new LinkedIn Page**.
4. Add an **App logo**.
5. Check the box to agree to the **Legal agreement**.
6. Select **Create app**. The **Products** tab opens.
7. Request the products you need. Community Management OAuth2 needs **Share on LinkedIn** and **Sign In with LinkedIn using OpenID Connect**. Add **Advertising API** if you act as an organization, not an individual. The older OAuth2 option needs the first two.
8. When access is requested, open the **Auth** tab.
9. Copy the **Client ID**.
10. Copy the **Primary Client Secret** using the copy icon.

## Scopes and settings

- Community Management OAuth2 and OAuth2 are two separate options. Use Community Management OAuth2 for a new app. Use OAuth2 only for older apps and user accounts.
- Legacy scopes: the older OAuth2 option can request `r_liteprofile` and `r_emailaddress` instead of `profile` and `email`.
- Organization posting: requesting `w_organization_social` lets the app post as an organization. This needs LinkedIn's Community Management App Review.
- Scope reference: https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access.

## Common problems

- Posting as an organization does not work: the app must pass LinkedIn's Community Management App Review first.

## Not covered

- Review or approval time: not stated in the source, for the app or for the Community Management App Review.
- Where the redirect URL goes in the LinkedIn app form: not stated in the source.
- Lead Sync API (lead form webhooks): a separate product with its own setup and LinkedIn approval. Not covered here.

## Links

- [LinkedIn developer apps](https://www.linkedin.com/developers/apps)
- [Create a developer app](https://www.linkedin.com/developers/apps/new)
- [Associate an app with a LinkedIn Page](https://www.linkedin.com/help/linkedin/answer/a548360)
- [Community Management API overview](https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-overview?view=li-lms-2024-04)
- [Community Management App Review](https://learn.microsoft.com/en-us/linkedin/marketing/community-management-app-review)
- [Getting access to LinkedIn APIs](https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access)
