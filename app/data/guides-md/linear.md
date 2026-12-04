---
app: Linear
website: https://developers.linear.app/docs/oauth/authentication
---
# Linear: OAuth app setup

You create an OAuth2 application in Linear. It gives you a client ID and client secret. You also choose an actor, which decides whether the app creates issues and comments as the signed-in user or as the app itself. Linear also offers personal API keys, a non-OAuth method covered in one line below.

## Before you start

- A Linear account.

## Steps

1. Create a new OAuth2 application in Linear. Follow Linear's OAuth2 authentication guide (linked below).
2. Choose the **Actor**:
   - **User** (Linear's default): the app creates resources as the authorizing user. Use this when each user authorizes the app.
   - **Application**: the app creates resources as itself. Use this when one user, such as an admin, authorizes the app.
3. Enter your app's redirect URL (the callback URL of your app or of your integration platform) as the **Redirect callback URL**.
4. Copy the **Client ID** and **Client Secret**.
5. If your integration uses Linear triggers, turn on the **Include Admin Scope** option.

Personal API key (no OAuth): create one under **Settings > Security & access** in your Linear account.

## Scopes and settings

- Actor: User or Application (see above).
- Include Admin Scope: must be on for Linear triggers.
- Scope list: not stated in the source.

## Common problems

- None stated in the source.

## Not covered

- Review or approval time: not stated in the source.
- The full scope list for the OAuth2 app: not stated in the source.
- The exact menu path to create the OAuth2 application: not stated in the source.

## Links

- [Linear OAuth2 authentication](https://developers.linear.app/docs/oauth/authentication)
- [Linear GraphQL API](https://developers.linear.app/docs/graphql/working-with-the-graphql-api)
- [Linear personal API keys](https://linear.app/developers/graphql#personal-api-keys)
