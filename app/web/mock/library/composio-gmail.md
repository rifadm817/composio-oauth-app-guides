# Gmail with Composio

Composio has a managed OAuth app for Gmail. For your own brand on the consent screen, register your own Google Cloud OAuth client.

## Scopes

- `gmail.readonly` is a restricted scope.
- `gmail.send` is a sensitive scope.

```ts
const scopes = ["https://www.googleapis.com/auth/gmail.readonly"];
```
