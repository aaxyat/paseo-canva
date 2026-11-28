import type { PluginSessionOpenRequest } from "@getpaseo/plugin/server";
import { matchesTargetProvider, type CanvaSettings } from "../shared/settings";

export const CANVA_METADATA_KEY = "canva.enabled";

export const CANVA_PROMPT_HINT =
  "Canva MCP is attached. Whenever the user mentions @canva or asks about Canva designs, templates, brand kits, resizing, feedback, or exports, use the Canva MCP tools and confirm with the user before making destructive changes.";

export function shouldAttachCanva(request: PluginSessionOpenRequest, settings: CanvaSettings): boolean {
  if (request.background || request.purpose === "history") {
    return false;
  }

  const metaOverride = request.metadata[CANVA_METADATA_KEY];
  const labelOverride = request.labels[CANVA_METADATA_KEY];
  const override =
    typeof metaOverride === "boolean"
      ? metaOverride
      : labelOverride === "true"
        ? true
        : labelOverride === "false"
          ? false
          : undefined;

  if (override === false) return false;
  if (override === true) return true;

  if (!settings.enabled) return false;
  return matchesTargetProvider(request.provider, settings.targetProviders);
}

export function buildCanvaMcpServer(
  settings: CanvaSettings,
  accessToken?: string,
): PluginSessionOpenRequest["mcpServers"][string] {
  if (accessToken) {
    return {
      type: "http",
      url: settings.serverUrl,
      headers: { Authorization: `Bearer ${accessToken}` },
    };
  }
  if (settings.transport === "mcp-remote") {
    return {
      type: "stdio",
      command: "npx",
      args: ["-y", "mcp-remote", settings.serverUrl],
    };
  }
  return {
    type: "http",
    url: settings.serverUrl,
  };
}
