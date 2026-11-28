import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

export const canvaSettingsSchema = z.object({
  enabled: z.boolean().default(true),
  serverName: z.string().trim().min(1).default("canva"),
  serverUrl: z.string().url().default("https://mcp.canva.com/mcp"),
  transport: z.enum(["http", "mcp-remote"]).default("http"),
  authMode: z.enum(["plugin", "provider"]).default("plugin"),
  targetProviders: z.string().default("antigravity,mistral-vibe"),
  includePromptHint: z.boolean().default(true),
});

export type CanvaSettings = z.infer<typeof canvaSettingsSchema>;

export const canvaSettings = defineSettings({
  id: "canva-settings",
  scope: "host",
  version: 1,
  schema: canvaSettingsSchema,
});

export function parseTargetProviders(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

export function matchesTargetProvider(provider: string | null | undefined, targetProvidersRaw: string): boolean {
  if (!provider) return false;
  const targets = parseTargetProviders(targetProvidersRaw);
  const normalized = provider.trim().toLowerCase();
  const base = normalized.split("/")[0] ?? normalized;
  return targets.includes(normalized) || targets.includes(base);
}
