# Security Policy

## Reporting a vulnerability

Please do not publish credentials, exploit details, or sensitive data in a public issue. Use GitHub's private vulnerability reporting feature when it is available for this repository.

## Credential safety

- Store Gemini, Google OAuth, and NextAuth credentials only in local environment variables or a hosting provider's encrypted secret store.
- Never commit `.env` files, databases, logs, or generated caches.
- If a credential is accidentally committed, revoke and rotate it immediately. Removing it in a later commit is not sufficient because it remains in Git history.
