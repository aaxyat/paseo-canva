import { type PluginSurfaceProps, useSettings } from "@getpaseo/plugin/client";
import {
  Loading,
  SettingsCard,
  SettingsInput,
  SettingsRow,
  SettingsSection,
  SettingsSelect,
  SettingsSwitch,
  useToast,
} from "@getpaseo/plugin/client/ui";
import { Text, View } from "react-native";
import { canvaSettings, canvaSettingsSchema, type CanvaSettings } from "../shared/settings";

const TRANSPORT_OPTIONS = [
  { label: "HTTP (direct MCP URL)", value: "http" },
  { label: "mcp-remote (via npx stdio bridge)", value: "mcp-remote" },
] as const;

export function CanvaSettingsScreen({ theme, layout }: PluginSurfaceProps) {
  const settings = useSettings(canvaSettings);
  const toast = useToast();

  if (settings.status === "loading") {
    return <Loading />;
  }

  if (settings.status !== "ready") {
    return (
      <View style={{ padding: layout.compact ? 16 : 24 }}>
        <Text style={{ color: theme.colors.foreground }}>
          Unable to load Canva settings: {settings.error}
        </Text>
      </View>
    );
  }

  const values = settings.values;
  const revision = settings.revision;

  async function savePatch(patch: Partial<CanvaSettings>) {
    const parsed = canvaSettingsSchema.safeParse({ ...values, ...patch });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid Canva setting");
      return;
    }
    const ok = await settings.save(parsed.data, revision);
    if (!ok && settings.saveError) {
      toast.error(settings.saveError);
    }
  }

  return (
    <View style={{ gap: 16 }}>
      <SettingsSection title="Canva MCP">
        <SettingsCard>
          <SettingsSwitch
            label="Enable automatic injection"
            hint="Attach Canva MCP when opening agents for target providers."
            value={values.enabled}
            disabled={settings.saving}
            onValueChange={(enabled) => void savePatch({ enabled })}
          />
          <SettingsSelect
            label="Transport"
            hint="Use HTTP directly, or mcp-remote if a provider only accepts stdio MCP servers."
            value={values.transport}
            options={TRANSPORT_OPTIONS}
            disabled={settings.saving}
            onValueChange={(transport) => void savePatch({ transport })}
          />
          <SettingsInput
            label="MCP URL"
            hint="Canva MCP endpoint."
            initialValue={values.serverUrl}
            placeholder="https://mcp.canva.com/mcp"
            disabled={settings.saving}
            onChangeText={(text) => {
              const trimmed = text.trim();
              if (
                trimmed !== values.serverUrl &&
                canvaSettingsSchema.shape.serverUrl.safeParse(trimmed).success
              ) {
                void savePatch({ serverUrl: trimmed });
              }
            }}
          />
          <SettingsInput
            label="Server key"
            hint="Name under mcpServers (must not collide with saved servers)."
            initialValue={values.serverName}
            placeholder="canva"
            disabled={settings.saving}
            onChangeText={(text) => {
              const trimmed = text.trim();
              if (trimmed && trimmed !== values.serverName) {
                void savePatch({ serverName: trimmed });
              }
            }}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Providers & Guidance">
        <SettingsCard>
          <SettingsInput
            label="Target providers"
            hint="Comma-separated provider IDs (e.g. claude,codex,opencode). Leave out providers that already configure Canva natively or do not support Paseo MCP injection."
            initialValue={values.targetProviders}
            placeholder="claude,codex,opencode"
            disabled={settings.saving}
            onChangeText={(text) => {
              if (text !== values.targetProviders) {
                void savePatch({ targetProviders: text });
              }
            }}
          />
          <SettingsSwitch
            label="Append Canva prompt guidance"
            hint="Instruct target agents to use Canva MCP tools for /canva or Canva requests."
            value={values.includePromptHint}
            disabled={settings.saving}
            onValueChange={(includePromptHint) => void savePatch({ includePromptHint })}
          />
          <SettingsRow
            label="Calling Canva"
            hint="Use /canva [prompt], /canva on, /canva off, or /canva settings in any agent chat (for non-Antigravity CLIs with mcp-remote, run npx -y mcp-remote https://mcp.canva.com/mcp once to sign in)."
          />
        </SettingsCard>
      </SettingsSection>
    </View>
  );
}
