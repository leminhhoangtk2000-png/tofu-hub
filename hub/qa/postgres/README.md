# Pilot integration test

Use Node 22 and a dedicated local user context. From hub, install the isolated PostgreSQL 16 test package with `npm ci --prefix qa/postgres`. Use a local release build without any provider configuration. Ports 3219, 3221 and 55671 must be free. On this shared Mac run the commands in order and wait for each exit code.

```sh
~/.local/share/prosio/heavy build "Codex app: Tofu release" -- npm run build
~/.local/share/prosio/heavy run "Codex app: Tofu PostgreSQL pilot" -- node qa/postgres/pilot.mjs
```

The script starts a native PostgreSQL cluster in a temporary directory on loopback. It uses the Next production server with demo mode disabled, a separate worker and synthetic identities from a local HTTP fixture. The AI provider is simulated. Discord and CRM sending are disabled. No Docker database stack is started. Test data is deleted after shutdown. A passing run checks the application's server-side pilot paths, not the OAuth browser redirect, real provider keys or a hosted deployment.
