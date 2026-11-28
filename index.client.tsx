import { settingsRpc } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { CanvaSettingsScreen } from "./client/settings";
import { canvaSettings, canvaSettingsSchema, matchesTargetProvider } from "./shared/settings";

const CANVA_METADATA_KEY = "canva.enabled";
const canvaSettingsRpc = settingsRpc(canvaSettings.id);

export default function contribute(client: PluginClientContext) {
  const removeSettings = client.addSettingsScreen({
    id: "settings",
    title: "Canva",
    icon: "Palette",
    Component: CanvaSettingsScreen,
  });

  const removeSlash = client.addSlashCommand({
    name: "canva",
    description: "Run a Canva task or configure Canva MCP",
    argumentHint: "[prompt | on | off | settings]",
    context: "agent",
    async onSubmit({ args, agent, paseo, rpc, openSettings }) {
      const trimmed = args.trim();
      const lower = trimmed.toLowerCase();

      if (lower === "settings") {
        openSettings("settings");
        return;
      }

      const handle = paseo.agents.ref(agent.id);

      if (lower === "off") {
        await handle.setMetadata({ [CANVA_METADATA_KEY]: false });
        await handle.reload();
        return;
      }

      const state = await rpc(canvaSettingsRpc.read, {});
      const settings =
        state.status === "ready"
          ? canvaSettingsSchema.parse(state.values)
          : canvaSettingsSchema.parse({});

      const autoAttached =
        settings.enabled && matchesTargetProvider(agent.provider, settings.targetProviders);
      const currentOverride = agent.metadata[CANVA_METADATA_KEY];
      const alreadyAttached =
        currentOverride === true || (currentOverride !== false && autoAttached);

      if (lower === "on" || !trimmed) {
        if (!alreadyAttached) {
          await handle.setMetadata({ [CANVA_METADATA_KEY]: true });
          await handle.reload();
        }
        return;
      }

      if (!alreadyAttached) {
        await handle.setMetadata({ [CANVA_METADATA_KEY]: true });
        await handle.reload();
      }

      await handle.send(trimmed);
    },
  });

  return () => {
    removeSettings();
    removeSlash();
  };
}
