import type { PluginServerContext } from "@getpaseo/plugin/server";
import { buildCanvaMcpServer, CANVA_PROMPT_HINT, shouldAttachCanva } from "./server/canva";
import { canvaSettings, canvaSettingsSchema } from "./shared/settings";

export default function contribute(server: PluginServerContext) {
  const settingsStore = server.registerSettings(canvaSettings);

  const removeHook = server.addHook("agent.open.before", async ({ request }) => {
    const state = await settingsStore.read();
    const settings =
      state.status === "ready" ? state.values : canvaSettingsSchema.parse({});

    if (!shouldAttachCanva(request, settings)) {
      return undefined;
    }

    if (request.mcpServers[settings.serverName]) {
      return undefined;
    }

    const nextMcpServers = {
      ...request.mcpServers,
      [settings.serverName]: buildCanvaMcpServer(settings),
    };

    const nextPrompt = settings.includePromptHint
      ? [...(request.appendSystemPrompt ?? []), CANVA_PROMPT_HINT]
      : request.appendSystemPrompt;

    console.log(
      `[canva] Attached ${settings.transport} MCP (${settings.serverName}) to ${request.provider} agent ${request.agentId}`,
    );

    return {
      ...request,
      mcpServers: nextMcpServers,
      appendSystemPrompt: nextPrompt,
    };
  });

  return () => {
    removeHook();
  };
}
