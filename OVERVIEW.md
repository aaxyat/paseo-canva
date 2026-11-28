# Canva

Attaches Canva's MCP server to Paseo agent sessions so coding agents can search, read, edit, resize, brand-check, and export Canva designs.

## How it works

When an interactive agent session opens for a configured target provider (or when enabled via `/canva`), the server hook injects the Canva MCP server into the session launch configuration along with an optional workflow hint.

## Setup

1. Open Settings -> Plugins -> Canva (or run `/canva settings`) to configure options:
   - Choose `http` (direct `https://mcp.canva.com/mcp`) or `mcp-remote` (`npx -y mcp-remote https://mcp.canva.com/mcp`).
   - List the Paseo provider IDs that should receive Canva MCP automatically (default: `claude,codex,opencode`).
2. Complete Canva's OAuth flow when prompted by the connected MCP client or bridge.
3. In any agent chat, use `/canva <prompt>` to attach Canva MCP (if not already attached) and send your request, or `/canva on`, `/canva off`, and `/canva settings`.

## Capabilities and limits

- Renders no composer or sidebar UI elements; configuration lives in Settings -> Plugins -> Canva and invocation uses `/canva`.
- Reads the plugin settings stored on the Paseo host and optional `canva.enabled` agent labels/metadata.
- Sends no data outside the configured Canva MCP endpoint when a target agent calls Canva tools.
- Skips background agents, history opens, and providers that already define a server with the configured key.
- Providers that do not support Paseo runtime MCP injection cannot accept `mcpServers` overrides and should be excluded from the target provider list.
