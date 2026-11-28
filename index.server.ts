import type { PluginServerContext } from "@getpaseo/plugin/server";
import {
  buildCanvaMcpServer,
  CANVA_PROMPT_HINT,
  shouldAttachCanva,
} from "./server/canva";
import {
  accessToken,
  completeSignIn,
  readStatus,
  signIn,
  signOut,
} from "./server/oauth";
import {
  authCompleteRpc,
  authSignInRpc,
  authSignOutRpc,
  authStatusRpc,
} from "./shared/contracts";
import { canvaSettings, canvaSettingsSchema } from "./shared/settings";

const STORAGE_ID = "canva";

export default function contribute(server: PluginServerContext) {
  const settingsStore = server.registerSettings(canvaSettings);

  async function loadSettings() {
    const state = await settingsStore.read();
    return state.status === "ready"
      ? state.values
      : canvaSettingsSchema.parse({});
  }

  server.handle(authStatusRpc, async () => readStatus(STORAGE_ID));
  server.handle(authSignOutRpc, async () => signOut(STORAGE_ID));
  server.handle(authCompleteRpc, async ({ redirect }) =>
    completeSignIn(STORAGE_ID, (await loadSettings()).serverUrl, redirect),
  );
  server.handle(authSignInRpc, async () => {
    const settings = await loadSettings();
    return signIn(STORAGE_ID, settings.serverUrl);
  });

  const removeHook = server.addHook("agent.open.before", async ({ request }) => {
    const settings = await loadSettings();

    if (!shouldAttachCanva(request, settings)) {
      return undefined;
    }

    if (request.mcpServers[settings.serverName]) {
      return undefined;
    }

    const token =
      settings.authMode === "plugin"
        ? await accessToken(STORAGE_ID, settings.serverUrl)
        : undefined;

    if (settings.authMode === "plugin" && !token) {
      console.log(
        `[canva] Not attaching ${settings.serverUrl}: run Sign in under Settings -> Plugins -> Canva`,
      );
      return undefined;
    }

    const nextMcpServers = {
      ...request.mcpServers,
      [settings.serverName]: buildCanvaMcpServer(settings, token),
    };

    const nextPrompt = settings.includePromptHint
      ? [...(request.appendSystemPrompt ?? []), CANVA_PROMPT_HINT]
      : request.appendSystemPrompt;

    console.log(
      `[canva] Attached ${token ? "plugin-authed" : settings.transport} MCP (${settings.serverName}) to ${request.provider} agent ${request.agentId}`,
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
