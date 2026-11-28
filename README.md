# paseo-canva

A [Paseo](https://paseo.sh/) plugin that attaches Canva's MCP server (`https://mcp.canva.com/mcp`) to agent sessions and adds a `/canva` slash command.

## Features

- Settings live at `Settings > Plugins > Canva`. The plugin adds no composer buttons or sidebar items.
- The plugin owns sign-in. It stores one Canva OAuth grant on the Paseo host and reuses it for every provider you configure. That includes providers you add later.
- Tokens refresh when they expire, and the settings screen shows when the current access token expires.
- A host without a browser finishes the same sign-in by pasting the redirect back. You do not need port forwarding.
- Slash commands:
  - `/canva <prompt>` attaches Canva MCP for the active agent, then sends the prompt.
  - `/canva` and `/canva on` attach Canva MCP for the current agent.
  - `/canva off` detaches it from the current agent.
  - `/canva settings` opens the plugin settings screen.
- Automatic attachment uses the provider list in settings (default `antigravity,mistral-vibe`).

## Install

Turn on `Enable plugins` in `Settings > Plugins`, then install from GitHub:

```bash
paseo plugin add git:aaxyat/paseo-canva

# or pin to a release
paseo plugin add git:aaxyat/paseo-canva --ref v0.2.0
```

## Authentication

Canva requires OAuth for every user. Its documentation rules out organization-level and service-account credentials, so each Paseo host signs in once.

Sign in from the plugin:

1. Open `Settings > Plugins > Canva` and press Sign in.
2. Approve the request in the tab that opens.
3. The plugin writes the result to `~/.paseo/plugin-auth/canva.json` with mode `0600`, then injects the access token as an `Authorization` header for every target provider.

On a host without a browser, press Sign in and copy the sign-in link. Open that link on another device, approve, then paste the address you land on into `Paste redirect URL or code` and press Finish sign-in. The page will not load because nothing listens on that port. The code in the address is what the plugin needs.

Set `authMode` to `provider` to leave OAuth to each provider. Each provider's MCP client then signs in on its own, and the `mcp-remote` bridge covers clients that speak only stdio. The bridge keeps its token in `~/.mcp-auth/`:

```bash
npx -y mcp-remote https://mcp.canva.com/mcp
```

## Development

```bash
npm install
npm run typecheck
paseo plugin install /absolute/path/to/paseo-canva
paseo plugin reload canva
```
