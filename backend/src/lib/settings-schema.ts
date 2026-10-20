import { z } from "zod";

export const personalizationSettingsSchema = z.object({
  language: z.string().trim().min(1).max(40),
  tone: z.enum(["natural", "friendly", "professional", "playful", "empathetic"]),
  formality: z.enum(["casual", "balanced", "formal"]),
  messageLength: z.enum(["short", "balanced", "detailed"]),
  emojiLevel: z.enum(["none", "some", "frequent"]),
  punctuationStyle: z.enum(["minimal", "standard", "expressive"]),
  capitalizationStyle: z.enum(["standard", "lowercase", "match_contact"]),
  useSlang: z.boolean(),
  useAbbreviations: z.boolean(),
  conversationalInitiative: z.enum(["reserved", "balanced", "proactive"]),
  autoReplyEnabled: z.boolean(),
  defaultReplyMode: z.enum(["paused", "draft_only", "automatic"]),
  replyDelaySeconds: z.number().int().min(0).max(3600),
  confidenceThreshold: z.number().int().min(50).max(100),
});

export type PersonalizationSettingsInput = z.infer<typeof personalizationSettingsSchema>;
export const defaultSettings: PersonalizationSettingsInput = {
  language: "auto", tone: "natural", formality: "casual", messageLength: "balanced",
  emojiLevel: "some", punctuationStyle: "standard", capitalizationStyle: "standard",
  useSlang: true, useAbbreviations: true, conversationalInitiative: "balanced",
  autoReplyEnabled: false, defaultReplyMode: "draft_only", replyDelaySeconds: 0,
  confidenceThreshold: 80,
};
