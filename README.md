# paseo-canva

A [Paseo](https://paseo.sh/) plugin that attaches Canva's MCP server (`https://mcp.canva.com/mcp`) to coding-agent sessions and adds a `/canva` slash command with settings-only UI (no composer or sidebar buttons).

## Features

- **Settings-only UI**: Configure everything under **Settings → Plugins → Canva** without cluttering the composer or sidebar.
- **`/canva` slash command**:
  - `/canva <prompt>` — attaches Canva MCP for the active agent session (reloading if needed) and sends the prompt.
  - `/canva` or `/canva on` — enables Canva MCP for the current agent.
  - `/canva off` — detaches Canva MCP from the current agent.
  - `/canva settings` — opens the Canva plugin settings screen.
- **Flexible transport**: Supports direct `http` (`https://mcp.canva.com/mcp`) or `mcp-remote` (`npx -y mcp-remote https://mcp.canva.com/mcp`) for providers requiring a stdio bridge.
- **Provider targeting**: Configure which Paseo providers receive Canva MCP automatically (default: `claude,codex,opencode`).

## Install

Make sure **Enable plugins** is turned on in Paseo (**Settings → Plugins**), then install from GitHub:

```bash
paseo plugin add git:aaxyat/paseo-canva
```

Or install a tagged release:

```bash
paseo plugin add git:aaxyat/paseo-canva --ref v0.1.0
```

## Authentication

Canva's MCP endpoint requires OAuth authentication:

- **Providers with native HTTP MCP OAuth** (such as `claude`, `codex`, `opencode`): keep **Transport** set to `http` and complete OAuth when prompted.
- **Providers using `mcp-remote`**: switch **Transport** to `mcp-remote` in **Settings → Plugins → Canva** and run once in a terminal to complete Canva OAuth in `~/.mcp-auth/`:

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
