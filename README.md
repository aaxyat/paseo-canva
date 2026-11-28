# paseo-canva

A [Paseo](https://paseo.sh/) plugin that attaches Canva's MCP server (`https://mcp.canva.com/mcp`) to agent sessions and adds a `/canva` slash command.

## Features

- Settings at `Settings > Plugins > Canva`. No composer buttons or sidebar items.
- Sign-in is handled by the plugin. One Canva OAuth grant is stored on the Paseo host and reused by every configured provider, including providers added later.
- Tokens refresh automatically, and the settings screen shows when the current access token expires.
- Headless hosts finish the same sign-in by pasting the redirect back, so no port forwarding is needed.
- `/canva` slash command:
  - `/canva <prompt>` — attaches Canva MCP for the active agent session (reloading if needed) and sends the prompt.
  - `/canva` or `/canva on` — enables Canva MCP for the current agent.
  - `/canva off` — detaches Canva MCP from the current agent.
  - `/canva settings` — opens the Canva plugin settings screen.
- Provider targeting: configure which Paseo providers receive Canva MCP automatically (default: `antigravity,mistral-vibe`).

## Install

Turn on `Enable plugins` in `Settings > Plugins`, then install from GitHub:

```bash
paseo plugin add git:aaxyat/paseo-canva

# or pin to a release
paseo plugin add git:aaxyat/paseo-canva --ref v0.2.0
```

## Authentication

Canva requires OAuth, and its docs rule out organization-level or service-account credentials, so every Paseo host signs in once.

The default mode keeps that grant in the plugin:

1. Open `Settings > Plugins > Canva` and press Sign in.
2. Approve the request in the browser tab that opens.
3. The plugin stores the result at `~/.paseo/plugin-auth/canva.json` with mode `0600` and injects the access token as an `Authorization` header for every target provider.

On a host without a browser, press Sign in, copy the sign-in link, open it on another device, then paste the address you land on into `Paste redirect URL or code` and press Finish sign-in. The redirect fails to load, which is expected; the code is what matters.

To leave OAuth to each provider instead, set `authMode` to `provider`. In that mode each provider's MCP client signs in on its own, and the `mcp-remote` transport (`npx -y mcp-remote https://mcp.canva.com/mcp`, tokens in `~/.mcp-auth/`) is available for clients that only speak stdio.

## Development

```bash
npm install
npm run typecheck
paseo plugin install /absolute/path/to/paseo-canva
paseo plugin reload canva
```
