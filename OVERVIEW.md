# Canva

Attaches Canva's MCP server to Paseo agent sessions so coding agents can search, read, edit, resize, brand-check, and export Canva designs.

## How it works

When an interactive agent session opens for a configured target provider (or when enabled via `/canva`), the server hook injects the Canva MCP server into the session launch configuration along with an optional workflow hint.

Sign-in is owned by the plugin rather than by each provider. Pressing Sign in runs Canva's OAuth flow from the Paseo host, catches the redirect on a loopback port, and stores the resulting token at `~/.paseo/plugin-auth/canva.json` with mode `0600`. The hook then injects the current access token as an `Authorization` header, so every configured provider — including providers added later — reuses the same grant without signing in again. Tokens refresh on their own when they expire.

Setting `authMode` to `provider` restores the older behavior: the plugin injects only the server URL, and each provider's own MCP client performs the OAuth flow.

## Setup

1. Open Settings -> Plugins -> Canva (or run `/canva settings`).
2. Under Authentication, press Sign in and finish the Canva authorization in the browser tab that opens.
3. Choose the target providers that should receive Canva MCP automatically (default: `antigravity,mistral-vibe`).
4. In any agent chat, use `/canva <prompt>` to attach Canva MCP (if not already attached) and send your request, or `/canva on`, `/canva off`, and `/canva settings`.

Provider mode still offers the `http` and `mcp-remote` (`npx -y mcp-remote https://mcp.canva.com/mcp`) transports for clients that cannot complete OAuth on their own.

## Headless hosts

A daemon host with no browser still completes sign-in. Press Sign in, copy the link it shows, open that link on any device, approve, then copy the address you land on (it will fail to load, which is expected) and paste it into Paste redirect URL or code. The plugin verifies the state value, repeats the redirect_uri from the pending attempt, and exchanges the code for tokens on the host. Only the code value is needed if you paste that instead of the whole URL.

## Capabilities and limits

- Renders no composer or sidebar UI elements; configuration lives in Settings -> Plugins -> Canva and invocation uses `/canva`.
- Reads the plugin settings stored on the Paseo host, the stored token file, and the optional `canva.enabled` agent labels/metadata.
- Sends no data outside the configured Canva MCP endpoint when a target agent calls Canva tools.
- Sign-in is per Paseo host and per Canva user, matching Canva's rule that every user authorizes their own account; it is not shared between machines.
- Skips background agents, history opens, and providers that already define a server with the configured key. A missed attach is logged with the reason.
- Providers that do not support Paseo runtime MCP injection cannot accept `mcpServers` overrides and should be excluded from the target provider list.
