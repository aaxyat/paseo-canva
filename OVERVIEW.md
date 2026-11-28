# Canva

Attaches Canva's MCP server to Paseo agent sessions. Coding agents can search, read, edit, resize, brand-check, and export Canva designs.

## How it works

When an interactive agent session opens for a configured target provider, or when you run `/canva`, the server hook adds the Canva MCP server to the session launch configuration and an optional workflow hint.

The plugin owns sign-in. Pressing Sign in runs Canva's OAuth flow from the Paseo host, catches the redirect on a loopback port, and writes the token to `~/.paseo/plugin-auth/canva.json` with mode `0600`. The hook then injects the current access token as an `Authorization` header. Every provider you configure reuses that grant. That includes providers you add later. The token refreshes when it expires.

Setting `authMode` to `provider` restores the older behavior. The plugin injects only the server URL and each provider's own MCP client runs the OAuth flow.

## Setup

1. Open Settings -> Plugins -> Canva, or run `/canva settings`.
2. Under Authentication, press Sign in and approve the request in the tab that opens.
3. List the target providers that should receive Canva MCP automatically. The default is `antigravity,mistral-vibe`.
4. In an agent chat, run `/canva <prompt>` to attach Canva MCP and send the request. `/canva on`, `/canva off`, and `/canva settings` control a single agent.

Provider mode still offers the `http` transport and the `mcp-remote` bridge for clients that cannot run OAuth themselves:

```bash
npx -y mcp-remote https://mcp.canva.com/mcp
```

## Headless hosts

A daemon host without a browser completes sign-in the same way. Press Sign in and copy the link. Open it on any device, approve, then copy the address you land on and paste it into Paste redirect URL or code. The page will not load because nothing listens on that port. The plugin checks the state value, repeats the `redirect_uri` from the pending attempt, and exchanges the code for tokens on the host. You can paste the bare code instead of the whole URL.

## Capabilities and limits

- Adds no composer or sidebar UI. Configuration lives in Settings -> Plugins -> Canva and you invoke it with `/canva`.
- Reads the plugin settings on the Paseo host, the stored token file, and the optional `canva.enabled` agent labels and metadata.
- Sends nothing outside the configured Canva MCP endpoint when a target agent calls Canva tools.
- Sign-in belongs to one Paseo host and one Canva user. Canva requires each user to authorize their own account, so the grant does not transfer between machines.
- The plugin skips background agents, history opens, and providers that already define a server under the configured key. When it skips an attach, it logs the reason.
- Providers that cannot accept Paseo runtime MCP injection cannot take `mcpServers` overrides. Leave them out of the target provider list.
